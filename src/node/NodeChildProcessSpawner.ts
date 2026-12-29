import * as NodeChildProcess from "node:child_process"
import * as NOs from "node:os"
import { PassThrough } from "node:stream"
/** Ported from effect@4.0.0-rc.112. */
import type * as Arr from "effect/Array"
import * as Deferred from "effect/Deferred"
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
import * as Redacted from "effect/Redacted"
import type * as Scope from "effect/Scope"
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
  const commandStr = commands.reduce((acc, curr) => {
    const cmd = `${curr.command} ${curr.args.join(" ")}`
    return acc.length === 0 ? cmd : `${acc} | ${cmd}`
  }, "")
  return NodeFileSystem.handleErrnoException("ChildProcess", method)(error, [commandStr])
}

const unwrap = (value: string | Redacted.Redacted<string>): string =>
  Redacted.isRedacted(value) ? Redacted.value(value) : value

const signals: Partial<Record<ChildProcess.Signal, number>> = NOs.constants.signals

const validateCommand = (command: ChildProcess.StandardCommand): string | undefined => {
  if (command.options.shell && command.args.length > 0) {
    return "A shell command must not have separate arguments"
  }
  // Node's NUL check includes the offending value in the error, even if it is Redacted.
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

const taskkill = (
  childProcess: NodeChildProcess.ChildProcess,
  onExit: (error: NodeChildProcess.ExecFileException | null) => void = () => {},
) =>
  NodeChildProcess.execFile(
    "taskkill",
    ["/pid", String(childProcess.pid!), "/T", "/F"],
    { windowsHide: true },
    onExit,
  )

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
    if (
      typeof options.stdin === "string" ||
      typeof options.stdin === "number" ||
      Stream.isStream(options.stdin)
    ) {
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
    if (typeof option === "string" || typeof option === "number" || Sink.isSink(option)) {
      return { stream: option }
    }
    return { stream: option.stream }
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
  ) => {
    const stdio = [
      inputToStdioOption(stdinConfig.stream),
      outputToStdioOption(stdoutConfig.stream),
      outputToStdioOption(stderrConfig.stream),
    ]

    // Find the maximum fd number to size the array correctly
    const maxFd = additionalFds.reduce((max, v) => Math.max(max, v.fd), 2)

    // Fill gaps with "ignore"
    for (let i = 3; i <= maxFd; i++) {
      stdio[i] = "ignore"
    }

    for (const { config, fd } of additionalFds) {
      stdio[fd] = typeof config === "number" ? config : "pipe"
    }

    return stdio
  }

  const setupAdditionalFds = Effect.fnUntraced(function* (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    additionalFds: ReadonlyArray<ResolvedAdditionalFd>,
  ) {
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

    for (const { config, fd } of additionalFds) {
      if (typeof config === "number") continue
      const nodeStream = childProcess.stdio[fd]

      if (config.type !== "output") {
        let sink: Sink.Sink<void, Uint8Array, never, PlatformError.PlatformError> = Sink.drain
        if (nodeStream && "write" in nodeStream) {
          sink = NodeSink.fromWritable({
            evaluate: () => nodeStream,
            onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command),
          })
        }
        if (config.stream) {
          yield* Effect.forkScoped(Stream.run(config.stream, sink))
        }
        inputSinks.set(fd, sink)
      }

      if (config.type !== "input") {
        let stream: Stream.Stream<Uint8Array, PlatformError.PlatformError> = Stream.empty
        if (nodeStream && "read" in nodeStream) {
          const passThrough = new PassThrough()
          nodeStream.on("error", (error) => passThrough.destroy(error))
          nodeStream.pipe(passThrough)
          stream = NodeStream.fromReadable({
            evaluate: () => passThrough,
            onError: (error) => toPlatformError(`fromReadable(fd${fd})`, toError(error), command),
          })
        }
        outputStreams.set(fd, config.sink ? Stream.transduce(stream, config.sink) : stream)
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
  ) =>
    Effect.suspend(() => {
      // If the child process has a standard input stream, connect it to the
      // sink that will attached to the process handle
      let sink: Sink.Sink<void, unknown, never, PlatformError.PlatformError> = Sink.drain
      if (Predicate.isNotNull(childProcess.stdin)) {
        sink = NodeSink.fromWritable({
          evaluate: () => childProcess.stdin!,
          onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
          endOnDone: config.endOnDone,
          encoding: config.encoding,
        })
      }

      // If the user provided a `Stream`, run it into the stdin sink
      if (Stream.isStream(config.stream)) {
        return Effect.as(Effect.forkScoped(Stream.run(config.stream, sink)), sink)
      }

      return Effect.succeed(sink)
    })

  const setupChildOutputStreams = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    stdoutConfig: ChildProcess.StdoutConfig,
    stderrConfig: ChildProcess.StderrConfig,
  ): {
    stdout: Stream.Stream<Uint8Array, PlatformError.PlatformError>
    stderr: Stream.Stream<Uint8Array, PlatformError.PlatformError>
    all: Stream.Stream<Uint8Array, PlatformError.PlatformError>
  } => {
    let stdout = childProcess.stdout
      ? (() => {
          const passThrough = new PassThrough()
          childProcess.stdout!.on("error", (error) => passThrough.destroy(error))
          childProcess.stdout!.pipe(passThrough)
          return NodeStream.fromReadable({
            evaluate: () => passThrough,
            onError: (error) => toPlatformError("fromReadable(stdout)", toError(error), command),
          })
        })()
      : Stream.empty
    let stderr = childProcess.stderr
      ? (() => {
          const passThrough = new PassThrough()
          childProcess.stderr!.on("error", (error) => passThrough.destroy(error))
          childProcess.stderr!.pipe(passThrough)
          return NodeStream.fromReadable({
            evaluate: () => passThrough,
            onError: (error) => toPlatformError("fromReadable(stderr)", toError(error), command),
          })
        })()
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
  ) =>
    Effect.callback<
      readonly [NodeChildProcess.ChildProcess, ExitSignal],
      PlatformError.PlatformError
    >((resume) => {
      const deferred = Deferred.makeUnsafe<ExitCodeWithSignal>()
      let handle: NodeChildProcess.ChildProcess
      try {
        handle = NodeChildProcess.spawn(command.command, command.args.map(unwrap), spawnOptions)
      } catch (error) {
        resume(Effect.fail(toPlatformError("spawn", toError(error), command)))
        return
      }
      handle.on("error", (error) => {
        // Node copies the arguments into `spawnargs`.
        if (command.args.some(Redacted.isRedacted)) {
          Object.assign(error, {
            spawnargs: [
              command.command,
              ...command.args.map((arg) => (Redacted.isRedacted(arg) ? "<redacted>" : arg)),
            ],
          })
        }
        resume(Effect.fail(toPlatformError("spawn", error, command)))
      })
      handle.on("exit", (...args) => {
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
      return Effect.callback<void, PlatformError.PlatformError>((resume) => {
        taskkill(childProcess, (error) => {
          if (error) {
            resume(Effect.fail(toPlatformError("kill", toError(error), command)))
          } else {
            resume(Effect.void)
          }
        })
      })
    }
    return Effect.try({
      try: () => {
        globalThis.process.kill(-childProcess.pid!, signal)
      },
      catch: (error) => toPlatformError("kill", toError(error), command),
    })
  }

  const killProcessGroupOnExit = (
    childProcess: NodeChildProcess.ChildProcess,
    signal: ChildProcess.Signal,
  ): void => {
    if (globalThis.process.platform === "win32") {
      // ignore errors during best-effort cleanup
      taskkill(childProcess)
      return
    }
    try {
      globalThis.process.kill(-childProcess.pid!, signal)
    } catch {
      // ignore errors during best-effort cleanup
    }
  }

  const killProcess = (
    command: ChildProcess.StandardCommand,
    childProcess: NodeChildProcess.ChildProcess,
    signal: ChildProcess.Signal,
  ) =>
    Effect.try({
      try: () => {
        const signalNumber = signals[signal]
        if (signalNumber === undefined) throw new globalThis.Error(`Unsupported signal: ${signal}`)
        if (!childProcess.kill(signalNumber))
          throw new globalThis.Error("Failed to kill child process")
      },
      catch: (error) => toPlatformError("kill", toError(error), command),
    })

  const withTimeout =
    (
      childProcess: NodeChildProcess.ChildProcess,
      command: ChildProcess.StandardCommand,
      options: ChildProcess.KillOptions | undefined,
    ) =>
    <A, E, R>(
      kill: (
        command: ChildProcess.StandardCommand,
        childProcess: NodeChildProcess.ChildProcess,
        signal: ChildProcess.Signal,
      ) => Effect.Effect<A, E, R>,
    ) => {
      const killSignal = options?.killSignal ?? "SIGTERM"
      return Predicate.isUndefined(options?.forceKillAfter)
        ? kill(command, childProcess, killSignal)
        : Effect.timeoutOrElse(kill(command, childProcess, killSignal), {
            duration: options.forceKillAfter,
            orElse: () => kill(command, childProcess, "SIGKILL"),
          })
    }

  const getSourceStream = (
    handle: ChildProcessSpawner.ChildProcessHandle,
    from: ChildProcess.PipeFromOption | undefined,
  ): Stream.Stream<Uint8Array, PlatformError.PlatformError> => {
    const fromOption = from ?? "stdout"
    switch (fromOption) {
      case "stdout":
        return handle.stdout
      case "stderr":
        return handle.stderr
      case "all":
        return handle.all
      default: {
        // Handle fd3, fd4, etc.
        const fd = ChildProcess.parseFdName(fromOption)
        if (Predicate.isNotUndefined(fd)) {
          return handle.getOutputFd(fd)
        }
        // Fallback to stdout for invalid fd names
        return handle.stdout
      }
    }
  }

  const spawnCommand: (
    command: ChildProcess.Command,
  ) => Effect.Effect<
    ChildProcessSpawner.ChildProcessHandle,
    PlatformError.PlatformError,
    Scope.Scope
  > = Effect.fnUntraced(function* (cmd) {
    switch (cmd._tag) {
      case "StandardCommand": {
        const invalidCommand = validateCommand(cmd)
        if (invalidCommand !== undefined) {
          return yield* Effect.fail(
            PlatformError.badArgument({
              module: "ChildProcess",
              method: "spawn",
              description: invalidCommand,
            }),
          )
        }
        const stdinConfig = resolveStdinOption(cmd.options)
        const stdoutConfig = resolveOutputOption(cmd.options, "stdout")
        const stderrConfig = resolveOutputOption(cmd.options, "stderr")
        const resolvedAdditionalFds = resolveAdditionalFds(cmd.options)
        let isReferenced = true

        const cwd = yield* resolveWorkingDirectory(cmd.options)
        const env = resolveEnvironment(cmd.options)
        const stdio = buildStdioArray(
          stdinConfig,
          stdoutConfig,
          stderrConfig,
          resolvedAdditionalFds,
        )
        if (
          stdio.some(
            (fd) => typeof fd === "number" && (!Number.isInteger(fd) || fd < 0 || fd > 0x7fffffff),
          )
        ) {
          return yield* Effect.fail(
            PlatformError.badArgument({
              module: "ChildProcess",
              method: "spawn",
              description: "File descriptors must be non-negative 32-bit integers",
            }),
          )
        }

        const [childProcess, exitSignal] = yield* Effect.acquireRelease(
          spawn(cmd, buildSpawnOptions(cmd.options, { cwd, env, stdio }, process.platform)),
          Effect.fnUntraced(function* ([childProcess, exitSignal]) {
            const exited = yield* Deferred.isDone(exitSignal)
            const killWithTimeout = withTimeout(childProcess, cmd, cmd.options)
            if (exited) {
              // Process already exited, check if children need cleanup
              const [code] = yield* Deferred.await(exitSignal)
              if (code !== 0 && Predicate.isNotNull(code)) {
                // Non-zero exit code ,attempt to clean up process group
                return yield* Effect.ignore(killWithTimeout(killProcessGroup))
              }
              return yield* Effect.void
            }
            if (!isReferenced) {
              return yield* Effect.void
            }
            // Process is still running, kill it
            return yield* killWithTimeout((command, childProcess, signal) =>
              killProcessGroup(command, childProcess, signal).pipe(
                Effect.catch(() => killProcess(command, childProcess, signal)),
                Effect.andThen(Deferred.await(exitSignal)),
              ),
            ).pipe(Effect.ignore)
          }),
        )

        const pid = ChildProcessSpawner.ProcessId(childProcess.pid!)
        childProcess.on("exit", (code) => {
          if (code !== 0 && Predicate.isNotNull(code)) {
            killProcessGroupOnExit(childProcess, cmd.options.killSignal ?? "SIGTERM")
          }
        })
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
        const stdin = yield* setupChildStdin(cmd, childProcess, stdinConfig)
        const { all, stderr, stdout } = setupChildOutputStreams(
          cmd,
          childProcess,
          stdoutConfig,
          stderrConfig,
        )
        const { getInputFd, getOutputFd } = yield* setupAdditionalFds(
          cmd,
          childProcess,
          resolvedAdditionalFds,
        )
        const isRunning = Effect.map(Deferred.isDone(exitSignal), (done) => !done)
        const exitStatus = Effect.flatMap(Deferred.await(exitSignal), ([code, signal]) => {
          if (code !== null) {
            return Effect.succeed<ChildProcessSpawner.ExitStatus>({
              _tag: "Exited",
              code: ChildProcessSpawner.ExitCode(code),
            })
          }
          if (signal !== null) {
            return Effect.succeed<ChildProcessSpawner.ExitStatus>({ _tag: "Signaled", signal })
          }
          return Effect.fail(
            toPlatformError(
              "exitStatus",
              new globalThis.Error("Process exited without a status"),
              cmd,
            ),
          )
        })
        const exitCode = Effect.flatMap(exitStatus, (status) => {
          if (status._tag === "Exited") return Effect.succeed(status.code)
          const error = new globalThis.Error(
            `Process interrupted due to receipt of signal: '${status.signal}'`,
          )
          return Effect.fail(toPlatformError("exitCode", error, cmd))
        })
        const kill = (options?: ChildProcess.KillOptions | undefined) => {
          const killWithTimeout = withTimeout(childProcess, cmd, options)
          return killWithTimeout((command, childProcess, signal) =>
            killProcessGroup(command, childProcess, signal).pipe(
              Effect.catch(() => killProcess(command, childProcess, signal)),
              Effect.andThen(Deferred.await(exitSignal)),
            ),
          ).pipe(Effect.asVoid)
        }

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

        const handles = [yield* spawnCommand(root)]
        const drains: Array<Effect.Effect<void, PlatformError.PlatformError>> = []

        for (let i = 0; i < pipeline.length; i++) {
          const previous = handles[i]
          const previousOptions = commands[i].options
          const command = pipeline[i]
          const options = pipeOptions[i] ?? {}
          const stdinConfig = resolveStdinOption(command.options)

          const from = options.from ?? "stdout"
          const fromFd = ChildProcess.parseFdName(from)
          if (
            (from === "stderr" || fromFd !== undefined) &&
            Sink.isSink(resolveOutputOption(previousOptions, "stdout").stream)
          ) {
            drains.push(Stream.runDrain(previous.stdout))
          }
          if (
            from !== "stderr" &&
            from !== "all" &&
            Sink.isSink(resolveOutputOption(previousOptions, "stderr").stream)
          ) {
            drains.push(Stream.runDrain(previous.stderr))
          }
          for (const { fd, config } of resolveAdditionalFds(previousOptions)) {
            if (
              fd !== fromFd &&
              typeof config !== "number" &&
              config.type !== "input" &&
              config.sink
            ) {
              drains.push(Stream.runDrain(previous.getOutputFd(fd)))
            }
          }

          const sourceStream = getSourceStream(previous, options.from)

          // Determine where to pipe: stdin or custom fd
          const toOption = options.to ?? "stdin"

          if (toOption === "stdin") {
            // Pipe to stdin (default behavior)
            handles.push(
              yield* spawnCommand(
                ChildProcess.make(command.command, command.args, {
                  ...command.options,
                  stdin: { ...stdinConfig, stream: sourceStream },
                }),
              ),
            )
          } else {
            // Pipe to custom fd (fd3, fd4, etc.)
            const fd = ChildProcess.parseFdName(toOption)
            if (Predicate.isNotUndefined(fd)) {
              const fdName: `fd${number}` = `fd${fd}`
              const existingFds = command.options.additionalFds ?? {}
              const config = existingFds[fdName]
              handles.push(
                yield* spawnCommand(
                  ChildProcess.make(command.command, command.args, {
                    ...command.options,
                    additionalFds: {
                      ...existingFds,
                      [fdName]:
                        typeof config === "object" && config.type === "duplex"
                          ? { ...config, stream: sourceStream }
                          : { type: "input", stream: sourceStream },
                    },
                  }),
                ),
              )
            } else {
              // Invalid fd name, fall back to stdin
              handles.push(
                yield* spawnCommand(
                  ChildProcess.make(command.command, command.args, {
                    ...command.options,
                    stdin: { ...stdinConfig, stream: sourceStream },
                  }),
                ),
              )
            }
          }
        }

        const handle = handles[handles.length - 1]
        const drain =
          drains.length > 0
            ? Fiber.join(
                yield* Effect.forkScoped(
                  Effect.all(drains, { concurrency: "unbounded", discard: true }),
                ),
              )
            : Effect.void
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
          exitCode: Effect.zipWith(handle.exitCode, drain, (code) => code, { concurrent: true }),
          exitStatus: Effect.zipWith(handle.exitStatus, drain, (status) => status, {
            concurrent: true,
          }),
          isRunning: handle.isRunning,
          kill,
          stdin: handle.stdin,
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

  return ChildProcessSpawner.make(spawnCommand)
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
