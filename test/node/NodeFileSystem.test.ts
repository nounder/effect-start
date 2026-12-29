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
