import * as test from "bun:test"
import * as NPath from "node:path"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as NodeFileSystem from "../../src/node/NodeFileSystem.ts"

test.describe("NodeFileSystem", () => {
  test.it("globs root-relative paths using Effect's inclusion and exclusion rules", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const root = yield* fs.makeTempDirectoryScoped()
      yield* fs.makeDirectory(NPath.join(root, "nested"))
      yield* fs.writeFileString(NPath.join(root, "nested", "source.ts"), "")
      yield* fs.writeFileString(NPath.join(root, "nested", "source.test.ts"), "")
      yield* fs.writeFileString(NPath.join(root, "source.js"), "")

      test
        .expect(yield* fs.glob(["**/*.ts", "!**/*.test.ts"], { root }))
        .toEqual(["nested/source.ts"])
    }).pipe(Effect.provide(NodeFileSystem.layer), Effect.scoped, Effect.runPromise),
  )

  test.it("removes empty directories but preserves nonempty ones without recursive", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const root = yield* fs.makeTempDirectoryScoped()
      const path = NPath.join(root, "child")
      yield* fs.writeFileString(path, "keep")

      test.expect(yield* Effect.flip(fs.remove(root))).toMatchObject({
        reason: { _tag: "DirectoryNotEmpty" },
      })
      test.expect(yield* fs.readFileString(path)).toBe("keep")
      yield* fs.remove(path)
      yield* fs.remove(root)
      test.expect(yield* fs.exists(root)).toBe(false)
    }).pipe(Effect.provide(NodeFileSystem.layer), Effect.scoped, Effect.runPromise),
  )

  test.it.skipIf(process.platform === "win32")("honors noFollow before truncating a file", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const root = yield* fs.makeTempDirectoryScoped()
      const path = NPath.join(root, "file")
      const link = NPath.join(root, "link")
      yield* fs.writeFileString(path, "keep")
      yield* fs.symlink(path, link)

      test.expect(yield* Effect.flip(fs.open(link, { flag: "w", noFollow: true }))).toMatchObject({
        reason: { _tag: "BadResource" },
      })
      test.expect(yield* fs.readFileString(path)).toBe("keep")
    }).pipe(Effect.provide(NodeFileSystem.layer), Effect.scoped, Effect.runPromise),
  )

  test.it("rejects unsafe write positions instead of silently rounding them", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const file = yield* fs.open(yield* fs.makeTempFileScoped(), { flag: "w" })
      yield* file.seek(2n ** 53n + 1n, "start")

      test.expect(yield* Effect.flip(file.write(new Uint8Array([1])))).toMatchObject({
        reason: { _tag: "BadArgument" },
      })
    }).pipe(Effect.provide(NodeFileSystem.layer), Effect.scoped, Effect.runPromise),
  )

  test.it("reads at explicit positions without moving the file cursor", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const path = yield* fs.makeTempFileScoped()
      yield* fs.writeFileString(path, "abcd")
      const file = yield* fs.open(path)
      const buffer = new Uint8Array(1)

      test.expect(yield* file.read(buffer, { position: 2n })).toBe(1)
      test.expect(new TextDecoder().decode(buffer)).toBe("c")
      const read = yield* file.readAlloc(2, { position: 2n })
      test.expect(new TextDecoder().decode(Option.getOrThrow(read))).toBe("cd")
      test.expect(yield* file.readAlloc(2, { position: 4n })).toEqual(Option.none())
      test.expect(yield* Effect.flip(file.readAlloc(1, { position: -1n }))).toMatchObject({
        reason: { _tag: "BadArgument" },
      })
      test.expect(yield* Effect.flip(file.seek(-1n, "current"))).toMatchObject({
        reason: { _tag: "BadArgument" },
      })
      test.expect(yield* file.read(buffer)).toBe(1)
      test.expect(new TextDecoder().decode(buffer)).toBe("a")
    }).pipe(Effect.provide(NodeFileSystem.layer), Effect.scoped, Effect.runPromise),
  )
})
