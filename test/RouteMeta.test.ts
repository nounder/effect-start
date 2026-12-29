import * as test from "bun:test"
import { h, type Html, Route } from "effect-start"
import * as RouteHttp from "effect-start/RouteHttp"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import * as Stream from "effect/Stream"
import * as TestHttpClient from "./internal/TestHttpClient.ts"

const layout = Route.html(function* (_, next) {
  const content = yield* next.html
  const meta = yield* next.meta
  return meta.html.children(meta.head, meta.body.children(content))
})

test.it("merges nested metadata and renders the page once", () =>
  Effect.gen(function* () {
    let renders = 0
    const routes = Route.map({
      "*": Route.use(
        Route.meta({
          title: "Tasks",
          titleTemplate: (title) => `${title} · Tasks`,
          html: { lang: "en", class: "dark" },
          head: [
            h.meta.attr("charset", "utf-8"),
            h.meta.attrs({ name: "description", content: "Default" }),
          ],
          body: { class: "app", "data-page": "root" },
        }),
        layout,
      ),
      "/projects": {
        "*": Route.use(
          Route.meta({ titleTemplate: (title) => `${title} · Projects` }),
          Route.html(function* (_, next) {
            return h.main(yield* next.html)
          }),
        ),
        "/:id": Route.get(
          Route.schemaPathParams({ id: Schema.String }),
          Route.filter((ctx) => ({ context: { project: `A & ${ctx.pathParams.id}` } })),
          Route.meta((ctx) => ({
            title: ctx.project,
            html: { lang: "pl", dir: "ltr" },
            head: [h.meta.attrs({ name: "description", content: ctx.project })],
            body: { class: "app project", "data-page": ctx.pathParams.id },
          })),
          Route.html(function* (ctx) {
            renders++
            return h.h1(ctx.project)
          }),
        ),
      },
    })
    const client = TestHttpClient.fromRouter(yield* RouteHttp.toHttpRouter(routes))
    const response = yield* client.get("http://localhost/projects/B")
    test
      .expect(yield* response.text)
      .toBe(
        '<html lang="pl" class="dark" dir="ltr"><head><meta charset="utf-8">' +
          "<title>A &amp; B · Projects · Tasks</title>" +
          '<meta name="description" content="A &amp; B"></head>' +
          '<body class="app project" data-page="B"><main><h1>A &amp; B</h1></main></body></html>',
      )
    test.expect(renders).toBe(1)
  }).pipe(Effect.runPromise),
)

test.it("can read the default document without consuming the next stream", () =>
  Effect.gen(function* () {
    const handler = RouteHttp.toWebHandler(
      Route.get(
        Route.html(function* (_, next) {
          const meta = yield* next.meta
          return meta.html.children(meta.head, meta.body)
        }),
        Route.html(Stream.die("unexpected stream read")),
      ),
    )
    const response = yield* TestHttpClient.fromHandler(handler).get("http://localhost/")
    test.expect(yield* response.text).toBe("<html><head></head><body></body></html>")
  }).pipe(Effect.runPromise),
)

test.it("keeps dynamic metadata local to each request and can read it before the body", () =>
  Effect.gen(function* () {
    let calls = 0
    const handler = RouteHttp.toWebHandler(
      Route.get(
        Route.html(function* (_, next) {
          const meta = yield* next.meta
          test.expect(yield* next.meta).toBe(meta)
          return meta.html.children(meta.head, meta.body.children(yield* next.html))
        }),
        Route.meta(function* () {
          const request = yield* Route.Request
          const lang = request.headers.get("x-lang")!
          calls++
          yield* Effect.yieldNow
          return { title: lang, titleTemplate: (t) => `${t}!`, html: { lang } }
        }),
        Route.html(Stream.make(h.p("Hello"))),
      ),
    )
    const client = TestHttpClient.fromHandler(handler)
    yield* Effect.forEach(
      ["fr", "it", "en"],
      (lang) =>
        Effect.gen(function* () {
          const response = yield* client.get("http://localhost/", { headers: { "x-lang": lang } })
          test
            .expect(yield* response.text)
            .toBe(
              `<html lang="${lang}"><head><title>${lang}</title></head><body><p>Hello</p></body></html>`,
            )
        }),
      { concurrency: "unbounded" },
    )
    test.expect(calls).toBe(3)
  }).pipe(Effect.runPromise),
)

test.it("replaces head entries in place, preserving attributes and unkeyed elements", () =>
  Effect.gen(function* () {
    const css = h.link.attrs({ rel: "stylesheet", href: "/app.css" })
    const handler = RouteHttp.toWebHandler(
      Route.get(
        layout,
        Route.meta({
          head: [
            css,
            h.link.attrs({ rel: "canonical", href: "/" }),
            h.meta.attrs({ property: "og:title", content: "Old" }),
            h.style("body{}"),
            h.script.key("app").attr("src", "/old.js"),
          ],
        }),
        Route.meta({
          head: [
            css.attr("media", "screen"),
            h.link.attrs({ rel: "canonical", href: "/page" }),
            h.meta.attrs({ property: "og:title", content: "New" }),
            h.style("p{}"),
            h.script.key("app").attr("src", "/new.js"),
          ],
        }),
        Route.html(""),
      ),
    )
    const response = yield* TestHttpClient.fromHandler(handler).get("http://localhost/")
    test
      .expect(yield* response.text)
      .toBe(
        '<html><head><link rel="stylesheet" href="/app.css" media="screen">' +
          '<link rel="canonical" href="/page"><meta property="og:title" content="New">' +
          '<style>body{}</style><script src="/new.js"></script><style>p{}</style></head><body></body></html>',
      )
  }).pipe(Effect.runPromise),
)

test.it("does not negotiate HTML or evaluate metadata for other formats", () =>
  Effect.gen(function* () {
    let calls = 0
    const meta = Route.meta(() => {
      calls++
      return { title: "Page" }
    })
    const onlyJson = TestHttpClient.fromHandler(
      RouteHttp.toWebHandler(Route.get(meta, Route.json({ ok: true }))),
    )
    const html = yield* onlyJson.get("http://localhost/", { headers: { accept: "text/html" } })
    test.expect(html.status).toBe(406)
    const mixed = TestHttpClient.fromHandler(
      RouteHttp.toWebHandler(
        Route.get(meta, Route.json({ ok: true }), Route.html(h.p("Fragment"))),
      ),
    )
    const json = yield* mixed.get("http://localhost/", { headers: { accept: "application/json" } })
    test.expect(yield* json.json).toEqual({ ok: true })
    test.expect(calls).toBe(0)
    const fragment = yield* mixed.get("http://localhost/", { headers: { accept: "text/html" } })
    test.expect(yield* fragment.text).toBe("<p>Fragment</p>")
    test.expect(calls).toBe(1)
  }).pipe(Effect.runPromise),
)

test.it("checks document attributes by tag", () => {
  test.expectTypeOf<Route.Meta["html"]>().toEqualTypeOf<Html.Attributes<"html"> | undefined>()
  test.expectTypeOf<Route.Meta["body"]>().toEqualTypeOf<Html.Attributes<"body"> | undefined>()
  Route.meta({
    html: { lang: "ar", dir: "rtl", "data-theme": "dark" },
    body: {
      class: "app",
      onpageshow: (event) => {
        test.expectTypeOf(event.currentTarget).toExtend<HTMLBodyElement>()
        test.expectTypeOf(event.persisted).toEqualTypeOf<boolean>()
      },
    },
    head: [h.link.attr("rel", "icon")],
  })
  // @ts-expect-error dir only accepts ltr, rtl or auto
  Route.meta({ html: { dir: "left" } })
  // @ts-expect-error pageshow belongs to body, not html
  Route.meta({ html: { onpageshow: () => {} } })
  // @ts-expect-error body has no href
  Route.meta({ body: { href: "/" } })
  // @ts-expect-error head takes an array
  Route.meta({ head: h.head() })
})

test.it("infers all services needed by a metadata generator", () => {
  class Locale extends Context.Service<Locale, string>()("Locale") {}
  class Name extends Context.Service<Name, string>()("Name") {}
  const routes = Route.get(
    Route.meta(function* (ctx) {
      test.expectTypeOf(ctx.method).toEqualTypeOf<"GET">()
      return { title: yield* Name, html: { lang: yield* Locale } }
    }),
    Route.html(""),
  )
  type Items = Route.RouteSet.Items<typeof routes>
  test.expectTypeOf<Items[0]>().toExtend<Route.Route<{}, {}, unknown, never, Name | Locale>>()
  // @ts-expect-error both services must be provided
  RouteHttp.toWebHandlerWith(Context.make(Name, "App"))(routes)
})
