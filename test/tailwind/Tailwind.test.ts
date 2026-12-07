import * as test from "bun:test"
import * as NFs from "node:fs"
import * as NOs from "node:os"
import * as NPath from "node:path"
import * as NUrl from "node:url"
import * as Development from "effect-start/Development"
import * as Route from "effect-start/Route"
import * as RouteHttp from "effect-start/RouteHttp"
import { Tailwind } from "effect-start/tailwind"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as TestHttpClient from "../internal/TestHttpClient.ts"

const directories: Array<string> = []
const makeDirectory = (files: Record<string, string>) => {
  const directory = NFs.mkdtempSync(NPath.join(NOs.tmpdir(), "effect-start-"))
  directories.push(directory)
  for (const [path, content] of Object.entries(files)) {
    NFs.mkdirSync(NPath.dirname(NPath.join(directory, path)), { recursive: true })
    NFs.writeFileSync(NPath.join(directory, path), content)
  }
  return directory
}

test.afterAll(() => {
  for (const directory of directories) NFs.rmSync(directory, { recursive: true, force: true })
})

const makeClient = <R>(
  context: Context.Context<Tailwind.Tailwind | Route.Routes>,
  requestContext?: Context.Context<R>,
) =>
  Effect.map(RouteHttp.toHttpRouter(Context.get(context, Route.Routes)), (router) =>
    TestHttpClient.fromRouter(router, requestContext),
  )

test.describe("layer", () => {
  test.it("serves a stylesheet for class names found in sources", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "admin/page.tsx": `<div class="flex hover:p-4" />`,
        "site/page.tsx": `<div class="inline-grid" />`,
      })
      const context = yield* Layer.build(
        Tailwind.layer({ sources: [NPath.join(directory, "admin")], preflight: false }),
      )
      const tailwind = Context.get(context, Tailwind.Tailwind)
      const client = yield* makeClient(context)
      const response = yield* client.get(`http://localhost${tailwind.path}`)
      const css = yield* response.text

      test.expect(tailwind.path).toMatch(/^\/_tailwind\.css\?v=[0-9a-f]{12}$/)
      test.expect(response.status).toBe(200)
      test.expect(response.headers).toMatchObject({
        "content-type": "text/css; charset=utf-8",
        "cache-control": "public, max-age=31536000, immutable",
      })
      test.expect(css).toContain(".flex")
      test.expect(css).toContain(".hover\\:p-4")
      test.expect(css).not.toContain(".inline-grid")
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("does not mark an unversioned URL as immutable", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const context = yield* Layer.build(Tailwind.layer({ sources: [directory] }))
      const client = yield* makeClient(context)
      const response = yield* client.get("http://localhost/_tailwind.css")

      test.expect(response.headers["cache-control"]).toBe("no-cache")
      test.expect(yield* response.text).toContain(".flex")
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("accepts file URLs and a custom path", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const context = yield* Layer.build(
        Tailwind.layer({
          sources: [NUrl.pathToFileURL(NPath.join(directory, "page.tsx")).href],
          path: "/assets/app.css",
        }),
      )
      const tailwind = Context.get(context, Tailwind.Tailwind)
      const client = yield* makeClient(context)
      const response = yield* client.get(`http://localhost${tailwind.path}`)

      test.expect(tailwind.path).toStartWith("/assets/app.css?v=")
      test.expect(yield* response.text).toContain(".flex")
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("configures the engine with plugins and variables", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "page.tsx": `<div class="compact bg-brand" />`,
      })
      const context = yield* Layer.build(
        Tailwind.layer({
          sources: [directory],
          preflight: false,
          plugins: [{ utilities: { compact: { gap: "2px" } } }],
          variables: { "--color-brand": "oklch(60% 0.2 30)" },
        }),
      )
      const client = yield* makeClient(context)
      const response = yield* client.get("http://localhost/_tailwind.css")
      const css = yield* response.text

      test.expect(css).toContain(".compact")
      test.expect(css).toContain("--color-brand: oklch(60% 0.2 30)")
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("keeps routes that were provided before", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const context = yield* Layer.build(
        Tailwind.layer({ sources: [directory] }).pipe(
          Layer.provide(Route.layer({ "/": Route.get(Route.text("home")) })),
        ),
      )

      test
        .expect(Object.keys(Context.get(context, Route.Routes)).sort())
        .toEqual(["/", "/_tailwind.css"])
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("scans once outside of development", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const context = yield* Layer.build(Tailwind.layer({ sources: [directory] }))
      const tailwind = Context.get(context, Tailwind.Tailwind)
      const client = yield* makeClient(context)
      const path = tailwind.path
      NFs.writeFileSync(NPath.join(directory, "card.tsx"), `<div class="inline-grid" />`)
      const response = yield* client.get(`http://localhost${path}`)

      test.expect(yield* response.text).not.toContain(".inline-grid")
      test.expect(tailwind.path).toBe(path)
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("scans again on every request in development", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const context = yield* Layer.build(Tailwind.layer({ sources: [directory] }))
      const tailwind = Context.get(context, Tailwind.Tailwind)
      const client = yield* makeClient(context, yield* Layer.build(Development.layerTest))
      const path = tailwind.path
      NFs.writeFileSync(NPath.join(directory, "card.tsx"), `<div class="inline-grid" />`)
      const response = yield* client.get(`http://localhost${path}`)

      test.expect(response.headers["cache-control"]).toBe("no-cache")
      test.expect(yield* response.text).toContain(".inline-grid")
      test.expect(tailwind.path).not.toBe(path)
    }).pipe(Effect.scoped, Effect.runPromise),
  )

  test.it("fails when a source does not exist", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({})
      const error = yield* Effect.flip(
        Layer.build(Tailwind.layer({ sources: [NPath.join(directory, "missing")] })),
      )

      test.expect(error).toBeInstanceOf(Tailwind.TailwindError)
      test.expect(error.reason).toBe("SourceNotFound")
    }).pipe(Effect.scoped, Effect.runPromise),
  )
})
