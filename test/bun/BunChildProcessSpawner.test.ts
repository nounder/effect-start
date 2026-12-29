import * as test from "bun:test"
import * as NFs from "node:fs"
import { BunChildProcessSpawner, BunFileSystem, BunPath } from "effect-start/bun"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as PlatformError from "effect/PlatformError"
import * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import type * as Scope from "effect/Scope"
import * as Sink from "effect/Sink"
import * as Stream from "effect/Stream"

const layer = BunChildProcessSpawner.layer.pipe(
  Layer.provideMerge(Layer.merge(BunFileSystem.layer, BunPath.layer)),
)

const run = <A, E>(
  effect: Effect.Effect<
    A,
    E,
    ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Scope.Scope
  >,
) => effect.pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise)

const text = (stream: Stream.Stream<Uint8Array, unknown>) =>
  stream.pipe(Stream.decodeText(), Stream.mkString)

test.describe("BunChildProcessSpawner export", () => {
  test.it("provides the canonical spawner service", () =>
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

      test.expect(typeof spawner.spawn).toBe("function")
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise),
  )

  test.it("runs standard and piped commands", async () => {
    const output = await run(
      Effect.gen(function* () {
        const command = ChildProcess.make("printf", ["hello"]).pipe(
          ChildProcess.pipeTo(ChildProcess.make("tr", ["a-z", "A-Z"])),
        )
        const handle = yield* command

        test.expect(handle.pid).toBeGreaterThan(0)
        test.expect(yield* handle.exitCode).toBe(ChildProcessSpawner.ExitCode(0))
        test.expect(yield* handle.exitStatus).toEqual({
          _tag: "Exited",
          code: ChildProcessSpawner.ExitCode(0),
        })

        return yield* text(handle.stdout)
      }),
    )

    test.expect(output).toBe("HELLO")
  })

  test.it("writes to the first stage of a pipeline and reads from the last", () =>
    Effect.gen(function* () {
      const handle = yield* ChildProcess.make("cat", { stdin: "pipe" }).pipe(
        ChildProcess.pipeTo(ChildProcess.make("tr", ["a-z", "A-Z"])),
      )
      yield* Stream.run(Stream.make(new TextEncoder().encode("hello")), handle.stdin)

      test.expect(yield* text(handle.stdout)).toBe("HELLO")
      test.expect(yield* handle.exitCode).toBe(ChildProcessSpawner.ExitCode(0))
    }).pipe(run),
  )

  test.it("propagates an earlier stage's input error through both pipeline exit effects", () =>
    Effect.gen(function* () {
      const error = PlatformError.badArgument({ module: "test", method: "input" })
      const handle = yield* ChildProcess.make("cat", { stdin: Stream.fail(error) }).pipe(
        ChildProcess.pipeTo(ChildProcess.make("cat")),
      )

      test.expect(yield* Effect.flip(handle.exitStatus)).toBe(error)
      test.expect(yield* Effect.flip(handle.exitCode)).toBe(error)
    }).pipe(run),
  )

  test.it("supports stdin sinks and configured stdout sinks", async () => {
    const chunks: Array<Uint8Array> = []
    await run(
      Effect.gen(function* () {
        const handle = yield* ChildProcess.make("cat", [], {
          stdin: "pipe",
          stdout: Sink.forEach((chunk: Uint8Array) => Effect.sync(() => chunks.push(chunk))).pipe(
            Sink.map(() => new Uint8Array()),
          ),
        })
        yield* Stream.make(new TextEncoder().encode("from stdin")).pipe(Stream.run(handle.stdin))
        yield* Stream.runDrain(handle.stdout)
        yield* handle.exitCode
      }),
    )

    test.expect(new TextDecoder().decode(Buffer.concat(chunks))).toBe("from stdin")
  })

  test.it("exposes stderr, all, and additional descriptors", async () => {
    const result = await run(
      Effect.gen(function* () {
        const handle = yield* ChildProcess.make(
          "sh",
          ["-c", "printf out; printf err >&2; printf fd3 >&3"],
          {
            additionalFds: { fd3: { type: "output" } },
          },
        )
        const [all, fd3] = yield* Effect.all([text(handle.all), text(handle.getOutputFd(3))], {
          concurrency: "unbounded",
        })
        yield* handle.exitCode
        const stderrHandle = yield* ChildProcess.make("sh", ["-c", "printf err >&2"])
        const stderr = yield* text(stderrHandle.stderr)
        yield* stderrHandle.exitCode
        return { all, fd3, stderr }
      }),
    )

    test.expect(result.stderr).toContain("err")
    test.expect(result.all).toContain("out")
    test.expect(result.all).toContain("err")
    test.expect(result.fd3).toBe("fd3")
  })

  test.it("kills a detached process and supports unref/reref", async () => {
    const running = await run(
      Effect.gen(function* () {
        const handle = yield* ChildProcess.make("sleep", ["10"], {
          detached: true,
          stdin: "ignore",
        })

        test.expect(yield* handle.isRunning).toBe(true)

        const reref = yield* handle.unref
        yield* reref
        yield* handle.kill({ killSignal: "SIGKILL" })
        test.expect(yield* handle.exitStatus).toEqual({ _tag: "Signaled", signal: "SIGKILL" })
        const exit = yield* Effect.exit(handle.exitCode)
        return { exit, running: yield* handle.isRunning }
      }),
    )

    test.expect(Exit.isFailure(running.exit)).toBe(true)
    test.expect(running.running).toBe(false)
  })

  test.it("passes numeric descriptors without closing the caller's files", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const input = yield* fs.makeTempFileScoped()
      const output = yield* fs.makeTempFileScoped()
      yield* fs.writeFileString(input, "input\n")
      const stdin = yield* Effect.acquireRelease(
        Effect.sync(() => NFs.openSync(input, "r")),
        (fd) => Effect.sync(() => NFs.closeSync(fd)),
      )
      const stdout = yield* Effect.acquireRelease(
        Effect.sync(() => NFs.openSync(output, "w")),
        (fd) => Effect.sync(() => NFs.closeSync(fd)),
      )
      const handle = yield* ChildProcess.make("sh", ["-c", "cat; printf extra >&3"], {
        stdin,
        stdout: { stream: stdout },
        additionalFds: { fd3: stdout },
      })

      test.expect(yield* handle.exitStatus).toEqual({
        _tag: "Exited",
        code: ChildProcessSpawner.ExitCode(0),
      })
      test.expect(yield* text(handle.stdout)).toBe("")
      test.expect(yield* text(handle.getOutputFd(3))).toBe("")
      test.expect(NFs.fstatSync(stdin).isFile()).toBe(true)
      NFs.writeSync(stdout, "\nparent")
      test.expect(yield* fs.readFileString(output)).toBe("input\nextra\nparent")
    }).pipe(run),
  )

  test.it("reads and writes the same duplex descriptor", () =>
    Effect.gen(function* () {
      const handle = yield* ChildProcess.make(
        "sh",
        ["-c", `IFS= read -r line <&3; printf 'echo:%s' "$line" >&3`],
        { additionalFds: { fd3: { type: "duplex" } } },
      )
      yield* Stream.make(new TextEncoder().encode("ping\n")).pipe(
        Stream.concat(Stream.never),
        Stream.run(handle.getInputFd(3)),
        Effect.forkScoped,
      )

      test.expect(yield* text(handle.getOutputFd(3))).toBe("echo:ping")
      test.expect(yield* handle.exitStatus).toEqual({
        _tag: "Exited",
        code: ChildProcessSpawner.ExitCode(0),
      })
    }).pipe(run),
  )

  test.it("drains configured sinks on unforwarded pipeline outputs and reports sink failures", () =>
    Effect.gen(function* () {
      const chunks: Array<Uint8Array> = []
      const sinkError = PlatformError.badArgument({ module: "test", method: "sink" })
      const handle = yield* ChildProcess.make("sh", ["-c", "printf out; printf err >&2"], {
        stderr: Sink.fail(sinkError),
      }).pipe(ChildProcess.pipeTo(ChildProcess.make("cat")))

      test.expect(yield* Effect.flip(handle.exitStatus)).toBe(sinkError)
      test.expect(yield* Effect.flip(handle.exitCode)).toBe(sinkError)

      const completed = yield* ChildProcess.make("sh", ["-c", "printf out; printf err >&2"], {
        stderr: Sink.forEach((chunk: Uint8Array) => Effect.sync(() => chunks.push(chunk))).pipe(
          Sink.map(() => new Uint8Array()),
        ),
      }).pipe(ChildProcess.pipeTo(ChildProcess.make("cat")))

      test.expect(yield* text(completed.stdout)).toBe("out")
      test.expect(yield* completed.exitStatus).toEqual({
        _tag: "Exited",
        code: ChildProcessSpawner.ExitCode(0),
      })
      test.expect(new TextDecoder().decode(Buffer.concat(chunks))).toBe("err")
    }).pipe(run),
  )

  test.it("rejects separate shell arguments and invalid numeric descriptors", () =>
    Effect.gen(function* () {
      const shell = ChildProcess.make("printf", ["text"], { shell: true })
      const fd = ChildProcess.make("cat", { stdin: -1 })
      const unopenedFd = ChildProcess.make("cat", { stdin: 0x7fffffff })

      test.expect(yield* Effect.flip(shell)).toMatchObject({ reason: { _tag: "BadArgument" } })
      test.expect(yield* Effect.flip(fd)).toMatchObject({ reason: { _tag: "BadArgument" } })
      test.expect(yield* Effect.flip(unopenedFd)).toBeInstanceOf(PlatformError.PlatformError)
    }).pipe(run),
  )
})
