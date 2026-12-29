/** Ported from @effect/platform-node-shared@4.2.2. Direct spawning only. */
import * as NodeChildProcess from "node:child_process"
import { PassThrough, type Readable, type Writable } from "node:stream"
import type * as Arr from "effect/Array"
import * as Deferred from "effect/Deferred"
import * as Duration from "effect/Duration"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as PlatformError from "effect/PlatformError"
import * as Predicate from "effect/Predicate"
import * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import * as CommandLine from "effect/process/CommandLine"
import * as Redacted from "effect/Redacted"
import * as Scope from "effect/Scope"
import * as Sink from "effect/Sink"
import * as Stream from "effect/Stream"
import { buildSpawnOptions } from "./internal/nodeChildProcessSpawner.ts"
import * as NodeSink from "./internal/NodeSink.ts"
import * as NodeStream from "./internal/NodeStream.ts"
import * as NodeFileSystem from "./NodeFileSystem.ts"

const toError = (error: unknown): Error =>
  error instanceof globalThis.Error ? error : new globalThis.Error(String(error))

const toPlatformError = (
  method: string,
  error: NodeJS.ErrnoException,
  command: ChildProcess.Command,
): PlatformError.PlatformError => {
  const { commands } = flattenCommand(command)
  const format = globalThis.process.platform === "win32" ? "windows" : "posix"
  const commandStr = commands
    .map((cmd) => CommandLine.display([cmd.command, ...cmd.args], { format }))
    .join(" | ")
  return NodeFileSystem.handleErrnoException("ChildProcess", method)(error, [commandStr])
}

const unwrap = (value: string | Redacted.Redacted<string>): string =>
  Redacted.isRedacted(value) ? Redacted.value(value) : value

// Node's own NUL check throws an error that includes the value, so NUL is
// rejected here to keep Redacted values out of errors.
const findNulCharacter = (command: ChildProcess.StandardCommand): string | undefined => {
  if (command.command.includes("\0")) return "The command contains a NUL character"
  const index = command.args.findIndex((arg) => unwrap(arg).includes("\0"))
  if (index !== -1) return `Argument ${index + 1} contains a NUL character`
  for (const [name, value] of Object.entries(command.options.env ?? {})) {
    if (value !== undefined && unwrap(value).includes("\0")) {
      return `The environment variable ${name} contains a NUL character`
    }
  }
  return undefined
}

type ExitCodeWithSignal = readonly [code: number | null, signal: NodeJS.Signals | null]
type ExitSignal = Deferred.Deferred<ExitCodeWithSignal>

// Shared by the stages of a pipeline: a failed input stream or sink in any
// stage fails the pipeline, and success waits for the unforwarded output sinks.
interface Pipeline {
  readonly failure: Deferred.Deferred<never, PlatformError.PlatformError>
  readonly feeders: Array<Fiber.Fiber<unknown>>
}

const makePipeline = (): Pipeline => ({ failure: Deferred.makeUnsafe(), feeders: [] })

// Settles the pipeline's status once, so a later failure cannot change a
// reported result. A known failure is reported without waiting for the sinks.
const settlePipeline = (
  pipeline: Pipeline,
  exitStatus: Effect.Effect<ChildProcessSpawner.ExitStatus, PlatformError.PlatformError>,
): Effect.Effect<Effect.Effect<ChildProcessSpawner.ExitStatus, PlatformError.PlatformError>> =>
  Effect.cached(
    Effect.raceFirst(
      Deferred.await(pipeline.failure),
      Effect.tap(exitStatus, () => Fiber.awaitAll(pipeline.feeders)),
    ).pipe(
      Effect.flatMap((status) =>
        Deferred.isDoneUnsafe(pipeline.failure)
          ? Deferred.await(pipeline.failure)
          : Effect.succeed(status),
      ),
    ),
  )

const toExitCode = (
  status: ChildProcessSpawner.ExitStatus,
  command: ChildProcess.Command,
): Effect.Effect<ChildProcessSpawner.ExitCode, PlatformError.PlatformError> => {
  if (status._tag === "Exited") {
    return Effect.succeed(status.code)
  }
  const error = new globalThis.Error(
    `Process interrupted due to receipt of signal: '${status.signal}'`,
  )
  return Effect.fail(toPlatformError("exitCode", error, command))
}

const processGroupGraceMillis = 1_000
const processGroupPollIntervalMillis = 10

// Buffered writes can fail after the sink has been interrupted and removed its
// error listener. Keep a fallback until close, without replacing the sink
// listener that propagates errors while it is active.
const handleInputErrors = (writable: Writable): void => {
  const onError = () => {}
  writable.on("error", onError)
  writable.once("close", () => writable.off("error", onError))
}

// Buffers output so it stays readable after the child exits, until the buffer
// is destroyed. `pipe` does not forward errors or a close before EOF, which
// would leave readers waiting.
const bufferOutput = (
  readable: Readable,
  buffers: Array<PassThrough>,
  onError: (error: unknown) => PlatformError.PlatformError,
): Stream.Stream<Uint8Array, PlatformError.PlatformError> => {
  const passThrough = new PassThrough()
  buffers.push(passThrough)
  // An error raised while nobody is reading must not go uncaught. It is
  // reported to later readers through `errored`.
  passThrough.on("error", () => {})
  readable.on("error", (error) => passThrough.destroy(error))
  readable.once("close", () => {
    if (!readable.readableEnded) passThrough.destroy()
  })
  readable.pipe(passThrough)
  // Node still returns buffered chunks from a destroyed stream
  return Stream.suspend(() =>
    passThrough.errored
      ? Stream.fail(onError(passThrough.errored))
      : NodeStream.fromReadable({ evaluate: () => passThrough, onError }),
  )
}

/** Node has recorded the leader's exit, after which its PID may be reused by an unrelated process. */
const hasExited = (childProcess: NodeChildProcess.ChildProcess): boolean =>
  childProcess.exitCode !== null || childProcess.signalCode !== null

/** Only a detached POSIX child leads its own process group. */
const ownsProcessGroup = (command: ChildProcess.StandardCommand): boolean =>
  globalThis.process.platform !== "win32" && command.options.detached !== false

/**
 * The process group exists but has no member that can be signalled, such as on macOS when its
 * remaining members are zombies.
 */
const isUnsignallableProcessGroup = (error: unknown): boolean =>
  (error as NodeJS.ErrnoException | undefined)?.code === "EPERM"

/**
 * Children whose process group has been found empty. An empty group cannot be joined again, but its
 * ID can be reused by an unrelated process group, so it is never probed or signalled again.
 */
const emptyProcessGroups = new WeakSet<NodeChildProcess.ChildProcess>()

/**
 * Signals the child's process group, and returns `false` without signalling once the group has been
 * found empty. A group is only found empty after its leader has been reaped.
 */
const signalProcessGroup = (
  childProcess: NodeChildProcess.ChildProcess,
  signal: NodeJS.Signals | 0,
): boolean => {
  if (emptyProcessGroups.has(childProcess)) {
    return false
  }
  try {
    globalThis.process.kill(-childProcess.pid!, signal)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException | undefined)?.code !== "ESRCH") {
      throw error
    }
    emptyProcessGroups.add(childProcess)
    return false
  }
}

const isProcessAlive = (
  command: ChildProcess.StandardCommand,
  childProcess: NodeChildProcess.ChildProcess,
): boolean => {
  if (!hasExited(childProcess)) {
    return true
  }
  if (!ownsProcessGroup(command)) {
    return false
  }
  try {
    return signalProcessGroup(childProcess, 0)
  } catch (error) {
    return isUnsignallableProcessGroup(error)
  }
}

const taskkill = (
  childProcess: NodeChildProcess.ChildProcess,
  onExit: (error: NodeChildProcess.ExecFileException | null) => void = () => {},
) => {
  if (hasExited(childProcess)) {
    onExit(null)
    return
  }
  NodeChildProcess.execFile(
    "taskkill",
    ["/pid", String(childProcess.pid!), "/T", "/F"],
    { windowsHide: true },
    onExit,
  )
}

const spawnDirect = (
  command: string,
  args: ReadonlyArray<string>,
  options: NodeChildProcess.SpawnOptions,
  halfOpen: ReadonlyArray<number>,
) => {
  const childProcess = NodeChildProcess.spawn(command, args, options)
  for (const fd of halfOpen) {
    const stream = childProcess.stdio[fd]
    if (stream && "allowHalfOpen" in stream) stream.allowHalfOpen = true
  }
  return childProcess
}

const make = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const resolveWorkingDirectory = Effect.fnUntraced(function* (
    options: ChildProcess.CommandOptions,
  ) {
    if (Predicate.isUndefined(options.cwd)) return undefined
    // Validate that the specified directory is accessible
    yield* fs.access(options.cwd)
    return path.resolve(options.cwd)
  })

  const resolveEnvironment = (options: ChildProcess.CommandOptions) => {
    if (options.env === undefined) return undefined
    const env: Record<string, string | undefined> =
      options.extendEnv === true ? { ...globalThis.process.env } : {}
    for (const [key, value] of Object.entries(options.env)) {
      if (value === undefined) delete env[key]
      else env[key] = unwrap(value)
    }
    return env
  }

  const inputToStdioOption = (
    input: ChildProcess.CommandInput | undefined,
  ): NodeChildProcess.IOType | number | undefined => (Stream.isStream(input) ? "pipe" : input)

  const outputToStdioOption = (
    input: ChildProcess.CommandOutput | undefined,
  ): NodeChildProcess.IOType | number | undefined => (Sink.isSink(input) ? "pipe" : input)

  const resolveStdinOption = (options: ChildProcess.CommandOptions): ChildProcess.StdinConfig => {
    const defaultConfig: ChildProcess.StdinConfig = {
      stream: "pipe",
      encoding: "utf-8",
      endOnDone: true,
    }
    if (Predicate.isUndefined(options.stdin)) {
      return defaultConfig
    }
    if (typeof options.stdin !== "object" || Stream.isStream(options.stdin)) {
      return { ...defaultConfig, stream: options.stdin }
    }
    return {
      stream: options.stdin.stream,
      encoding: options.stdin.encoding ?? defaultConfig.encoding,
      endOnDone: options.stdin.endOnDone ?? defaultConfig.endOnDone,
    }
  }

  const resolveOutputOption = (
    options: ChildProcess.CommandOptions,
    streamName: "stdout" | "stderr",
  ): ChildProcess.StdoutConfig => {
    const option = options[streamName]
    if (Predicate.isUndefined(option)) {
      return { stream: "pipe" }
    }
    if (typeof option !== "object" || Sink.isSink(option)) {
      return { stream: option }
    }
    return { stream: option.stream ?? "pipe" }
  }

  interface ResolvedAdditionalFd {
    readonly fd: number
    readonly config: ChildProcess.AdditionalFdConfig
  }

  const resolveAdditionalFds = (
    options: ChildProcess.CommandOptions,
  ): ReadonlyArray<ResolvedAdditionalFd> => {
    if (Predicate.isUndefined(options.additionalFds)) {
      return []
    }
    const result: Array<ResolvedAdditionalFd> = []
    for (const [name, config] of Object.entries(options.additionalFds)) {
      const fd = ChildProcess.parseFdName(name)
      if (Predicate.isNotUndefined(fd)) {
        result.push({ fd, config })
      }
    }
    // Sort by fd number to ensure correct ordering
    return result.sort((a, b) => a.fd - b.fd)
  }

  const buildStdioArray = (
    stdinConfig: ChildProcess.StdinConfig,
    stdoutConfig: ChildProcess.StdoutConfig,
    stderrConfig: ChildProcess.StderrConfig,
    additionalFds: ReadonlyArray<ResolvedAdditionalFd>,
  ): Array<NodeChildProcess.IOType | number | undefined> => {
    const stdio: Array<NodeChildProcess.IOType | number | undefined> = [
      inputToStdioOption(stdinConfig.stream),
      outputToStdioOption(stdoutConfig.stream),
      outputToStdioOption(stderrConfig.stream),
    ]

    if (additionalFds.length === 0) {
      return stdio
    }

    // Find the maximum fd number to size the array correctly
    const maxFd = additionalFds.reduce((max, entry) => Math.max(max, entry.fd), 2)

    // Fill gaps with "ignore"
    for (let i = 3; i <= maxFd; i++) {
      stdio[i] = "ignore"
    }

    for (const { config, fd } of additionalFds) {
      stdio[fd] = typeof config === "number" ? config : "pipe"
    }

    return stdio
  }

  // Every number in stdio is a caller-supplied descriptor.
  const findInvalidFd = (
    stdio: ReadonlyArray<NodeChildProcess.IOType | number | undefined>,
  ): string | undefined => {
    const fd = stdio.findIndex((io) => typeof io === "number" && !(Number.isInteger(io) && io >= 0))
    if (fd === -1) return undefined
    return `Invalid ${["stdin", "stdout", "stderr"][fd] ?? ChildProcess.fdName(fd)} file descriptor: ${stdio[fd]}`
  }

  // Runs a user-provided input stream into its sink, recording a failure of
  // the source stream so that it can be surfaced by the process exit code
  const runInputStream = (
    stream: Stream.Stream<Uint8Array, PlatformError.PlatformError>,
    sink: Sink.Sink<void, Uint8Array, never, PlatformError.PlatformError>,
    inputFailure: Deferred.Deferred<never, PlatformError.PlatformError>,
  ) =>
    Effect.forkScoped(
      Stream.run(
        Stream.tapError(stream, (error) => Deferred.fail(inputFailure, error)),
        sink,
      ),
    )

  // Invalid fd names fall back to stdout.
  const sourceFd = (from: ChildProcess.PipeFromOption | undefined): number | "all" =>
    from === "all"
      ? "all"
      : from === "stderr"
        ? 2
        : (ChildProcess.parseFdName(from ?? "stdout") ?? 1)

  // Discard unforwarded output so a full pipe cannot block the stage.
  const isDiscarded = (forwarded: number | "all" | undefined, fd: number): boolean =>
    forwarded !== undefined && (forwarded === "all" ? fd > 2 : fd !== forwarded)

  // The pipeline handle cannot reach an unforwarded output, so its sink runs
  // once here. The rest of the output is drained so the stage cannot block.
  const feedUnforwardedSink = (
    readable: NodeJS.ReadableStream,
    stream: Stream.Stream<Uint8Array, PlatformError.PlatformError>,
    sink: Sink.Sink<unknown, Uint8Array, unknown, PlatformError.PlatformError>,
    pipeline: Pipeline,
  ) =>
    Stream.run(stream, sink).pipe(
      Effect.catchCause((cause) => Deferred.failCause(pipeline.failure, cause)),
      Effect.ensuring(Effect.sync(() => readable.unpipe().resume())),
      Effect.forkScoped,
      Effect.map((fiber) => {
        pipeline.feeders.push(fiber)
      }),
    )

  const setupAdditionalFds = Effect.fnUntraced(function* (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    additionalFds: ReadonlyArray<ResolvedAdditionalFd>,
    pipeline: Pipeline,
    forwarded: number | "all" | undefined,
    buffers: Array<PassThrough>,
  ) {
    const inputFailure = pipeline.failure
    if (additionalFds.length === 0) {
      return {
        getInputFd: () => Sink.drain,
        getOutputFd: () => Stream.empty,
      }
    }

    const inputSinks = new Map<
      number,
      Sink.Sink<void, Uint8Array, never, PlatformError.PlatformError>
    >()
    const outputStreams = new Map<number, Stream.Stream<Uint8Array, PlatformError.PlatformError>>()

    const setupInput = (
      fd: number,
      nodeStream: NodeChildProcess.ChildProcess["stdio"][number],
      stream: Stream.Stream<Uint8Array, PlatformError.PlatformError> | undefined,
    ) =>
      Effect.suspend(() => {
        let sink: Sink.Sink<void, Uint8Array, never, PlatformError.PlatformError> = Sink.drain
        if (nodeStream && "write" in nodeStream) {
          handleInputErrors(nodeStream)
          sink = NodeSink.fromWritable({
            evaluate: () => nodeStream,
            onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command),
          })
        }

        if (stream) {
          return Effect.map(runInputStream(stream, sink, inputFailure), () => {
            inputSinks.set(fd, sink)
          })
        }

        inputSinks.set(fd, sink)
        return Effect.void
      })

    const setupOutput = (
      fd: number,
      nodeStream: NodeChildProcess.ChildProcess["stdio"][number],
      sink: Sink.Sink<Uint8Array, Uint8Array, never, PlatformError.PlatformError> | undefined,
    ) => {
      const discarded = isDiscarded(forwarded, fd)
      if (discarded && !sink) {
        if (nodeStream && "read" in nodeStream) nodeStream.on("error", () => {}).resume()
        return Effect.void
      }
      let stream: Stream.Stream<Uint8Array, PlatformError.PlatformError> = Stream.empty
      if (nodeStream && "read" in nodeStream) {
        stream = bufferOutput(nodeStream, buffers, (error) =>
          toPlatformError(`fromReadable(fd${fd})`, toError(error), command),
        )
      }

      if (discarded) {
        return nodeStream && "read" in nodeStream && sink
          ? feedUnforwardedSink(nodeStream, stream, sink, pipeline)
          : Effect.void
      }
      if (sink) {
        stream = Stream.transduce(stream, sink)
      }

      outputStreams.set(fd, stream)
      return Effect.void
    }

    for (const { config, fd } of additionalFds) {
      if (typeof config === "number") {
        continue
      }
      const nodeStream = childProcess.stdio[fd]

      switch (config.type) {
        case "input": {
          yield* setupInput(fd, nodeStream, config.stream)
          break
        }
        case "output": {
          yield* setupOutput(fd, nodeStream, config.sink)
          break
        }
        case "duplex": {
          yield* setupOutput(fd, nodeStream, config.sink)
          yield* setupInput(fd, nodeStream, config.stream)
          break
        }
      }
    }

    return {
      getInputFd: (fd: number) => inputSinks.get(fd) ?? Sink.drain,
      getOutputFd: (fd: number) => outputStreams.get(fd) ?? Stream.empty,
    }
  })

  const setupChildStdin = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    config: ChildProcess.StdinConfig,
    inputFailure: Deferred.Deferred<never, PlatformError.PlatformError>,
  ) =>
    Effect.suspend(() => {
      // If the child process has a standard input stream, connect it to the
      // sink that will attached to the process handle
      let sink: Sink.Sink<void, unknown, never, PlatformError.PlatformError> = Sink.drain
      if (Predicate.isNotNull(childProcess.stdin)) {
        handleInputErrors(childProcess.stdin)
        sink = NodeSink.fromWritable({
          evaluate: () => childProcess.stdin!,
          onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
          endOnDone: config.endOnDone,
          encoding: config.encoding,
        })
      }

      // If the user provided a `Stream`, run it into the stdin sink
      if (Stream.isStream(config.stream)) {
        return Effect.as(runInputStream(config.stream, sink, inputFailure), sink)
      }

      return Effect.succeed(sink)
    })

  const setupChildOutputStreams = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    stdoutConfig: ChildProcess.StdoutConfig,
    stderrConfig: ChildProcess.StderrConfig,
    buffers: Array<PassThrough>,
  ): {
    stdout: Stream.Stream<Uint8Array, PlatformError.PlatformError>
    stderr: Stream.Stream<Uint8Array, PlatformError.PlatformError>
    all: Stream.Stream<Uint8Array, PlatformError.PlatformError>
  } => {
    let stdout = childProcess.stdout
      ? bufferOutput(childProcess.stdout, buffers, (error) =>
          toPlatformError("fromReadable(stdout)", toError(error), command),
        )
      : Stream.empty
    let stderr = childProcess.stderr
      ? bufferOutput(childProcess.stderr, buffers, (error) =>
          toPlatformError("fromReadable(stderr)", toError(error), command),
        )
      : Stream.empty

    if (Sink.isSink(stdoutConfig.stream)) {
      stdout = Stream.transduce(stdout, stdoutConfig.stream)
    }
    if (Sink.isSink(stderrConfig.stream)) {
      stderr = Stream.transduce(stderr, stderrConfig.stream)
    }

    const all = Stream.merge(stdout, stderr)

    return { stdout, stderr, all }
  }

  const spawn = (
    command: ChildProcess.StandardCommand,
    spawnOptions: NodeChildProcess.SpawnOptions,
    halfOpen: ReadonlyArray<number>,
    onExit: (childProcess: NodeChildProcess.ChildProcess, code: number | null) => void,
  ) =>
    Effect.callback<
      readonly [NodeChildProcess.ChildProcess, ExitSignal],
      PlatformError.PlatformError
    >((resume) => {
      const deferred = Deferred.makeUnsafe<ExitCodeWithSignal>()
      const onError = (error: unknown) => {
        const err = toError(error)
        // Node copies the arguments into `spawnargs`.
        if (command.args.some(Redacted.isRedacted)) {
          Object.assign(err, {
            spawnargs: [
              command.command,
              ...command.args.map((arg) => (Redacted.isRedacted(arg) ? "<redacted>" : arg)),
            ],
          })
        }
        resume(Effect.fail(toPlatformError("spawn", err, command)))
      }
      let handle: NodeChildProcess.ChildProcess
      try {
        handle = spawnDirect(command.command, command.args.map(unwrap), spawnOptions, halfOpen)
      } catch (error) {
        onError(error)
        return
      }
      handle.on("error", onError)
      handle.on("exit", (...args: ExitCodeWithSignal) => {
        // Settling the exit signal can resume its waiters synchronously
        onExit(handle, args[0])
        Deferred.doneUnsafe(deferred, Exit.succeed(args))
      })
      handle.on("spawn", () => {
        resume(Effect.succeed([handle, deferred]))
      })
      return Effect.sync(() => {
        handle.kill("SIGTERM")
      })
    })

  const killProcessGroup = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    signal: ChildProcess.Signal,
  ) => {
    if (globalThis.process.platform === "win32") {
      return Effect.callback<boolean, PlatformError.PlatformError>((resume) => {
        taskkill(childProcess, (error) => {
          if (error) {
            resume(Effect.fail(toPlatformError("kill", toError(error), command)))
          } else {
            resume(Effect.succeed(true))
          }
        })
      })
    }
    return Effect.try({
      try: () => signalProcessGroup(childProcess, signal as NodeJS.Signals),
      catch: (error) => toPlatformError("kill", toError(error), command),
    })
  }

  const killProcess = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    signal: ChildProcess.Signal,
  ) =>
    Effect.try({
      try: () => {
        // A leader whose group was found empty has been reaped, and its ID may have been reused
        if (emptyProcessGroups.has(childProcess) || !childProcess.kill(signal as NodeJS.Signals)) {
          throw new globalThis.Error("Failed to kill child process")
        }
      },
      catch: (error) => toPlatformError("kill", toError(error), command),
    })

  const awaitProcessExit = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    timeoutMillis: number,
  ): Effect.Effect<void> =>
    Effect.callback<void>((resume) => {
      const deadline = Date.now() + timeoutMillis
      let timer: NodeJS.Timeout | undefined
      const stop = () => {
        clearTimeout(timer)
        childProcess.removeListener("exit", poll)
      }
      const poll = () => {
        clearTimeout(timer)
        if (Date.now() >= deadline || !isProcessAlive(command, childProcess)) {
          stop()
          resume(Effect.void)
          return
        }
        timer = setTimeout(poll, processGroupPollIntervalMillis)
      }
      childProcess.on("exit", poll)
      poll()
      return Effect.sync(stop)
    })

  const terminateProcessGroup = Effect.fnUntraced(function* (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    exitSignal: ExitSignal,
    options: ChildProcess.KillOptions | undefined,
  ) {
    // `taskkill /T` stops the whole process tree on Windows, detached or not.
    const signalGroup = (signal: ChildProcess.Signal) =>
      globalThis.process.platform === "win32" || ownsProcessGroup(command)
        ? killProcessGroup(command, childProcess, signal).pipe(
            // Only zombies remain in the exited leader's group, so nothing is left to signal.
            Effect.catch((error) =>
              Effect.succeed(hasExited(childProcess) && isUnsignallableProcessGroup(error.cause)),
            ),
            Effect.flatMap((signalled) =>
              signalled ? Effect.void : killProcess(command, childProcess, signal),
            ),
          )
        : killProcess(command, childProcess, signal)
    yield* signalGroup(options?.killSignal ?? "SIGTERM")
    if (Predicate.isUndefined(options?.forceKillAfter)) {
      yield* Deferred.await(exitSignal)
      yield* awaitProcessExit(command, childProcess, processGroupGraceMillis)
    } else {
      yield* awaitProcessExit(command, childProcess, Duration.toMillis(options.forceKillAfter))
      if (isProcessAlive(command, childProcess)) {
        yield* signalGroup("SIGKILL")
        yield* awaitProcessExit(command, childProcess, processGroupGraceMillis)
      }
    }
    yield* Deferred.await(exitSignal)
  })

  const getSourceStream = (
    handle: ChildProcessSpawner.ChildProcessHandle,
    fd: number | "all",
  ): Stream.Stream<Uint8Array, PlatformError.PlatformError> =>
    fd === "all"
      ? handle.all
      : fd === 1
        ? handle.stdout
        : fd === 2
          ? handle.stderr
          : handle.getOutputFd(fd)

  const spawnCommand: (
    command: ChildProcess.Command,
    forwarded?: number | "all" | undefined,
    parent?: Pipeline | undefined,
  ) => Effect.Effect<
    ChildProcessSpawner.ChildProcessHandle,
    PlatformError.PlatformError,
    Scope.Scope
  > = Effect.fnUntraced(function* (cmd, forwarded, parent) {
    switch (cmd._tag) {
      case "StandardCommand": {
        if (cmd.options.shell !== undefined && cmd.options.shell !== false && cmd.args.length > 0) {
          return yield* Effect.fail(
            PlatformError.badArgument({
              module: "ChildProcess",
              method: "spawn",
              description:
                "The shell option cannot be combined with arguments; pass the whole script as the command",
            }),
          )
        }
        const stdinConfig = resolveStdinOption(cmd.options)
        const stdoutConfig = resolveOutputOption(cmd.options, "stdout")
        const stderrConfig = resolveOutputOption(cmd.options, "stderr")
        const resolvedAdditionalFds = resolveAdditionalFds(cmd.options)
        const stdio = buildStdioArray(
          stdinConfig,
          stdoutConfig,
          stderrConfig,
          resolvedAdditionalFds,
        )
        for (const [fd, config] of [
          [1, stdoutConfig],
          [2, stderrConfig],
        ] as const) {
          if (
            isDiscarded(forwarded, fd) &&
            !Sink.isSink(config.stream) &&
            (stdio[fd] === "pipe" || stdio[fd] === "overlapped")
          ) {
            stdio[fd] = "ignore"
          }
        }
        const invalidArgument = findNulCharacter(cmd) ?? findInvalidFd(stdio)
        if (invalidArgument !== undefined) {
          return yield* Effect.fail(
            PlatformError.badArgument({
              module: "ChildProcess",
              method: "spawn",
              description: invalidArgument,
            }),
          )
        }
        let isReferenced = true

        const cwd = yield* resolveWorkingDirectory(cmd.options)
        const env = resolveEnvironment(cmd.options)
        // Duplex fds stay writable after the child closes its write side
        const halfOpen = resolvedAdditionalFds.flatMap((entry) =>
          typeof entry.config === "object" && entry.config.type === "duplex" ? [entry.fd] : [],
        )

        const releaseProcess = Effect.fnUntraced(function* (
          childProcess: NodeChildProcess.ChildProcess,
          exitSignal: ExitSignal,
        ) {
          // An unref'ed child and its process group are no longer owned by the scope.
          if (!isReferenced) {
            return
          }
          if (Deferred.isDoneUnsafe(exitSignal)) {
            const [code] = yield* Deferred.await(exitSignal)
            if ((code === 0 || Predicate.isNull(code)) && !ownsProcessGroup(cmd)) {
              return
            }
          }
          yield* Effect.ignore(terminateProcessGroup(cmd, childProcess, exitSignal, cmd.options))
        })
        // The group is signalled, or else probed, as soon as the leader has
        // exited, before anything waiting for the exit can run. A group found
        // empty then is recorded before its ID is likely to have been reused.
        const onExit = (childProcess: NodeChildProcess.ChildProcess, code: number | null) => {
          if (!ownsProcessGroup(cmd)) {
            return
          }
          try {
            signalProcessGroup(
              childProcess,
              isReferenced && code !== 0 && Predicate.isNotNull(code)
                ? ((cmd.options.killSignal ?? "SIGTERM") as NodeJS.Signals)
                : 0,
            )
          } catch {
            // ignore errors during best-effort cleanup
          }
        }
        // The input feeders run in a standalone scope, so a failed spawn leaves
        // nothing behind in the caller's scope. It is closed concurrently with
        // process termination, since either may wait on the other: Bun does not
        // settle a destroyed, backpressured stdin while the child is alive, and
        // a child may wait for stdin EOF before exiting.
        const inputScope = Scope.makeUnsafe()
        const buffers: Array<PassThrough> = []
        const [childProcess, exitSignal] = yield* Effect.acquireRelease(
          spawn(
            cmd,
            buildSpawnOptions(cmd.options, { cwd, env, stdio }, process.platform),
            halfOpen,
            onExit,
          ),
          ([childProcess, exitSignal], exit) =>
            Effect.all([Scope.close(inputScope, exit), releaseProcess(childProcess, exitSignal)], {
              concurrency: "unbounded",
              discard: true,
            }).pipe(
              Effect.ensuring(
                Effect.sync(() => {
                  // Unread output keeps its stream open after the child exits.
                  if (!isReferenced) return
                  // Output that reached EOF is only held by its buffer. Destroying
                  // the buffers first gives every reader the same error.
                  const error = new globalThis.Error(
                    "The scope of the command was closed before its output was read",
                  )
                  for (const buffer of buffers) buffer.destroy(error)
                  for (const stream of childProcess.stdio) stream?.destroy()
                }),
              ),
            ),
        )

        const pid = ChildProcessSpawner.ProcessId(childProcess.pid!)
        const reref = Effect.sync(() => {
          if (!isReferenced) {
            childProcess.ref()
            isReferenced = true
          }
        })
        const unref = Effect.sync(() => {
          if (isReferenced) {
            childProcess.unref()
            isReferenced = false
          }
          return reref
        })
        const pipeline = parent ?? makePipeline()
        const inputFailure = pipeline.failure
        const stdin = yield* Scope.provide(inputScope)(
          setupChildStdin(cmd, childProcess, stdinConfig, inputFailure),
        )
        const { all, stderr, stdout } = setupChildOutputStreams(
          cmd,
          childProcess,
          isDiscarded(forwarded, 1) ? {} : stdoutConfig,
          isDiscarded(forwarded, 2) ? {} : stderrConfig,
          buffers,
        )
        for (const [fd, readable, stream, config] of [
          [1, childProcess.stdout, stdout, stdoutConfig],
          [2, childProcess.stderr, stderr, stderrConfig],
        ] as const) {
          if (readable && isDiscarded(forwarded, fd) && Sink.isSink(config.stream)) {
            yield* Scope.provide(inputScope)(
              feedUnforwardedSink(readable, stream, config.stream, pipeline),
            )
          }
        }
        const { getInputFd, getOutputFd } = yield* Scope.provide(inputScope)(
          setupAdditionalFds(
            cmd,
            childProcess,
            resolvedAdditionalFds,
            pipeline,
            forwarded,
            buffers,
          ),
        )
        const isRunning = Effect.sync(() => !Deferred.isDoneUnsafe(exitSignal))
        // A failed input stream truncates the input of the child process, so
        // its failure takes precedence over the exit status and is surfaced
        // without waiting for the child process to exit
        const exitStatus = Effect.flatMap(
          Effect.raceFirst(Deferred.await(exitSignal), Deferred.await(inputFailure)),
          ([code, signal]) => {
            if (Deferred.isDoneUnsafe(inputFailure)) {
              return Deferred.await(inputFailure)
            }
            if (Predicate.isNotNull(code)) {
              return Effect.succeed<ChildProcessSpawner.ExitStatus>({
                _tag: "Exited",
                code: ChildProcessSpawner.ExitCode(code),
              })
            }
            // If code is `null`, then `signal` must be defined. See the NodeJS
            // documentation for the `"exit"` event on a `child_process`.
            // https://nodejs.org/api/child_process.html#child_process_event_exit
            return Effect.succeed<ChildProcessSpawner.ExitStatus>({
              _tag: "Signaled",
              signal: signal!,
            })
          },
        )
        const exitCode = Effect.flatMap(exitStatus, (status) => toExitCode(status, cmd))
        const kill = (options?: ChildProcess.KillOptions | undefined) =>
          terminateProcessGroup(cmd, childProcess, exitSignal, options)

        return ChildProcessSpawner.makeHandle({
          pid,
          exitCode,
          exitStatus,
          isRunning,
          kill,
          stdin,
          stdout,
          stderr,
          all,
          getInputFd,
          getOutputFd,
          unref,
        })
      }
      case "PipedCommand": {
        const { commands, pipeOptions } = flattenCommand(cmd)
        const [root, ...pipeline] = commands

        const forwarded = pipeOptions.map((options) => sourceFd(options.from))
        const state = makePipeline()

        const handles = [yield* spawnCommand(root, forwarded[0], state)]

        for (let i = 0; i < pipeline.length; i++) {
          const command = pipeline[i]
          const options = pipeOptions[i] ?? {}
          const stdinConfig = resolveStdinOption(command.options)
          const sourceStream = getSourceStream(handles[handles.length - 1], forwarded[i])

          // Invalid fd names fall back to stdin.
          const fd = ChildProcess.parseFdName(options.to ?? "stdin")
          let stageOptions: ChildProcess.CommandOptions
          if (Predicate.isNotUndefined(fd)) {
            const fdName = ChildProcess.fdName(fd) as `fd${number}`
            const existingFds = command.options.additionalFds ?? {}
            const existingFd = existingFds[fdName]
            const fdConfig: ChildProcess.AdditionalFdConfig =
              typeof existingFd === "object" && existingFd.type === "duplex"
                ? { ...existingFd, stream: sourceStream }
                : { type: "input", stream: sourceStream }
            stageOptions = {
              ...command.options,
              additionalFds: { ...existingFds, [fdName]: fdConfig },
            }
          } else {
            stageOptions = { ...command.options, stdin: { ...stdinConfig, stream: sourceStream } }
          }
          // `forwarded[i + 1]` is undefined for the final stage, whose outputs are returned
          handles.push(
            yield* spawnCommand(
              ChildProcess.make(command.command, command.args, stageOptions),
              forwarded[i + 1],
              state,
            ),
          )
        }

        const handle = handles[handles.length - 1]
        const exitStatus = yield* settlePipeline(state, handle.exitStatus)
        const kill = (options?: ChildProcess.KillOptions | undefined) =>
          Effect.forEach([...handles].reverse(), (handle) => Effect.ignore(handle.kill(options)), {
            discard: true,
          })
        const unref = Effect.gen(function* () {
          const rerefs: Array<Effect.Effect<void, PlatformError.PlatformError>> = []
          for (const handle of handles) {
            rerefs.push(yield* handle.unref)
          }
          return Effect.forEach([...rerefs].reverse(), (reref) => reref, { discard: true })
        })

        return ChildProcessSpawner.makeHandle({
          pid: handle.pid,
          exitCode: Effect.flatMap(exitStatus, (status) =>
            toExitCode(status, commands[commands.length - 1]),
          ),
          exitStatus,
          isRunning: handle.isRunning,
          kill,
          stdin: handles[0].stdin,
          stdout: handle.stdout,
          stderr: handle.stderr,
          all: handle.all,
          getInputFd: handle.getInputFd,
          getOutputFd: handle.getOutputFd,
          unref,
        })
      }
    }
  })

  return ChildProcessSpawner.make((command) => spawnCommand(command))
})

export const layer: Layer.Layer<
  ChildProcessSpawner.ChildProcessSpawner,
  never,
  FileSystem.FileSystem | Path.Path
> = Layer.effect(ChildProcessSpawner.ChildProcessSpawner, make)

export interface FlattenedPipeline {
  readonly commands: Arr.NonEmptyReadonlyArray<ChildProcess.StandardCommand>
  readonly pipeOptions: ReadonlyArray<ChildProcess.PipeOptions>
}

export const flattenCommand = (command: ChildProcess.Command): FlattenedPipeline => {
  const commands: Array<ChildProcess.StandardCommand> = []
  const pipeOptions: Array<ChildProcess.PipeOptions> = []

  const flatten = (cmd: ChildProcess.Command): void => {
    switch (cmd._tag) {
      case "StandardCommand": {
        commands.push(cmd)
        break
      }
      case "PipedCommand": {
        // Recursively flatten left side first
        flatten(cmd.left)
        // Store the pipe options for this connection
        pipeOptions.push(cmd.options)
        // Then flatten right side
        flatten(cmd.right)
        break
      }
    }
  }

  flatten(command)

  // The commands array is guaranteed to be non-empty since we always have at
  // least one command in the input. We validate this at runtime and return a
  // properly typed tuple.
  if (commands.length === 0) {
    // This should never happen given a valid Command input
    throw new Error("flattenCommand produced empty commands array")
  }

  const [first, ...rest] = commands
  const nonEmptyCommands: Arr.NonEmptyReadonlyArray<ChildProcess.StandardCommand> = [first, ...rest]

  return { commands: nonEmptyCommands, pipeOptions }
}
