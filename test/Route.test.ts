import * as test from "bun:test"
import { h, Html } from "effect-start"
import type * as Engine from "effect-start/datastar"
import * as Development from "effect-start/Development"
import * as Entity from "effect-start/Entity"
import * as Route from "effect-start/Route"
import * as RouteHttp from "effect-start/RouteHttp"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import type * as Layer from "effect/Layer"
import * as Schema from "effect/Schema"
import * as Stream from "effect/Stream"
import * as TestHttpClient from "./internal/TestHttpClient.ts"

test.describe("Route.html with builders", () => {
  test.it("treats a callable root as a value, not a handler", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(Route.get(Route.html(h.div)))
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<div></div>")
    }).pipe(Effect.runPromise),
  )

  test.it("wraps next.html in a document without escaping the page twice", () =>
    Effect.gen(function* () {
      const routes = Route.make(
        Route.use(
          Route.html(function* (_, next) {
            return [
              Html.unsafe("<!doctype html>"),
              h.html(
                h.head(h.meta.attr("charset", "utf-8"), h.title("A&B")),
                h.body(yield* next.html),
              ),
            ]
          }),
        ),
        Route.get(Route.html(h.main("<b>"))),
      )
      const client = TestHttpClient.fromHandler(RouteHttp.toWebHandler(routes))
      const entity = yield* client.get("http://localhost/")

      test
        .expect(yield* entity.text)
        .toBe(
          '<!doctype html><html><head><meta charset="utf-8"><title>A&amp;B</title></head>' +
            "<body><main>&lt;b&gt;</main></body></html>",
        )
    }).pipe(Effect.runPromise),
  )

  test.it("serializes streamed HTML fragments as they arrive", () =>
    Effect.gen(function* () {
      const body = Stream.make(h.li("one"), h.li("two & three"))
      const client = TestHttpClient.fromHandler(RouteHttp.toWebHandler(Route.get(Route.html(body))))
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<li>one</li><li>two &amp; three</li>")
    }).pipe(Effect.runPromise),
  )

  test.it("lets a layout read a stream of rendered fragments as trusted HTML", () =>
    Effect.gen(function* () {
      const routes = Route.make(
        Route.use(
          Route.html(function* (_, next) {
            return h.ul(yield* next.html)
          }),
        ),
        Route.get(Route.html(Stream.make(h.li("é"), h.li("<foo>")))),
      )
      const client = TestHttpClient.fromHandler(RouteHttp.toWebHandler(routes))
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<ul><li>é</li><li>&lt;foo&gt;</li></ul>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders a builder to HTML string", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(Route.get(Route.html(h.div("Hello World"))))
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(entity.status).toBe(200)
      test.expect(entity.headers["content-type"]).toBe("text/html; charset=utf-8")
      test.expect(yield* entity.text).toBe("<div>Hello World</div>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders nested builder elements", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(Route.html(h.div.class("container").children(h.h1("Title"), h.p("Paragraph")))),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test
        .expect(yield* entity.text)
        .toBe('<div class="container"><h1>Title</h1><p>Paragraph</p></div>')
    }).pipe(Effect.runPromise),
  )

  test.it("renders a builder from Effect", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(Route.html(Effect.succeed(h.span("From Effect")))),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<span>From Effect</span>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders a builder from generator function", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(
          Route.html(
            Effect.gen(function* () {
              const name = yield* Effect.succeed("World")
              return h.div("Hello ", name)
            }),
          ),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<div>Hello World</div>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders a builder from handler function", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(Route.html((_context) => Effect.succeed(h.div("Request received")))),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<div>Request received</div>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders a builder with dynamic content", () =>
    Effect.gen(function* () {
      const items = ["Apple", "Banana", "Cherry"]

      const handler = RouteHttp.toWebHandler(
        Route.get(Route.html(h.ul(items.map((item) => h.li(item))))),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(yield* entity.text).toBe("<ul><li>Apple</li><li>Banana</li><li>Cherry</li></ul>")
    }).pipe(Effect.runPromise),
  )

  test.it("handles Entity with builder body", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(Route.html(Entity.make(h.div("With Entity"), { status: 201 }))),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(entity.status).toBe(201)
      test.expect(yield* entity.text).toBe("<div>With Entity</div>")
    }).pipe(Effect.runPromise),
  )

  test.it("renders data-* attributes with object values as JSON", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(
          Route.html(
            h.div
              .attrs({
                "data-signals": {
                  draft: "",
                  pendingDraft: "",
                  username: "User123",
                },
              })
              .children("Content"),
          ),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test
        .expect(yield* entity.text)
        .toBe(
          `<div data-signals='{"draft":"","pendingDraft":"","username":"User123"}'>Content</div>`,
        )
    }).pipe(Effect.runPromise),
  )

  test.it("data-on:click function argument is typed as DataEvent", () => {
    const node = h.button.attrs({
      "data-on:click": (e) => {
        test.expectTypeOf(e).toMatchTypeOf<Engine.DataEvent>()
        test.expectTypeOf(e.window).toMatchTypeOf<Window & typeof globalThis>()
      },
    })

    test.expect(node).toBeDefined()
  })

  test.it("renders script with function child as IIFE", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(
          Route.html(
            h.script((e) => {
              void e.window.document.title
            }),
          ),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")
      const text = yield* entity.text

      test.expect(text).toContain("<script>(")
      test.expect(text).toContain("e.window.document.title")
    }).pipe(Effect.runPromise),
  )

  test.it("renders plain strings", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(Route.get(Route.html("<h1>Hello</h1>")))
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/")

      test.expect(entity.status).toBe(200)
      test.expect(entity.headers["content-type"]).toBe("text/html; charset=utf-8")
      test.expect(yield* entity.text).toBe("<h1>Hello</h1>")
    }).pipe(Effect.runPromise),
  )
})

test.describe("Route.json", () => {
  test.it("allows Entity with a different body shape", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(
        Route.get(
          Route.json(function* () {
            const request = yield* Route.Request
            if (new URL(request.url).searchParams.has("missing")) {
              return Entity.make({ error: "not found" }, { status: 404 })
            }
            return { data: [1, 2, 3] }
          }),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)

      const found = yield* client.get("http://localhost/json")

      test.expect(found.status).toBe(200)
      test.expect(yield* found.json).toEqual({ data: [1, 2, 3] })

      const missing = yield* client.get("http://localhost/json?missing")

      test.expect(missing.status).toBe(404)
      test.expect(missing.headers["content-type"]).toBe("application/json")
      test.expect(yield* missing.json).toEqual({ error: "not found" })
    }).pipe(Effect.runPromise),
  )
})

test.describe(Route.redirect, () => {
  test.it("composes with Route.get", () =>
    Effect.gen(function* () {
      const routes = Route.get(Route.redirect("/dashboard"))
      const handler = RouteHttp.toWebHandler(routes)
      const client = TestHttpClient.fromHandler(handler)

      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(302)
      test.expect(entity.headers["location"]).toBe("/dashboard")
    }).pipe(Effect.runPromise),
  )

  test.it("supports custom status", () =>
    Effect.gen(function* () {
      const routes = Route.get(Route.redirect("/new-url", { status: 301 }))
      const handler = RouteHttp.toWebHandler(routes)
      const client = TestHttpClient.fromHandler(handler)

      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(301)
      test.expect(entity.headers["location"]).toBe("/new-url")
    }).pipe(Effect.runPromise),
  )

  test.it("accepts URL object", () =>
    Effect.gen(function* () {
      const routes = Route.get(Route.redirect(new URL("https://example.com/path")))
      const handler = RouteHttp.toWebHandler(routes)
      const client = TestHttpClient.fromHandler(handler)

      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.headers["location"]).toBe("https://example.com/path")
    }).pipe(Effect.runPromise),
  )

  test.it("works as return value from render handler", () =>
    Effect.gen(function* () {
      const routes = Route.post(
        Route.handle(function* () {
          return Route.redirect("/posts/123")
        }),
      )
      const handler = RouteHttp.toWebHandler(routes)
      const client = TestHttpClient.fromHandler(handler)

      const entity = yield* client.post("http://localhost/test")

      test.expect(entity.status).toBe(302)
      test.expect(entity.headers["location"]).toBe("/posts/123")
    }).pipe(Effect.runPromise),
  )

  test.it("composes under a wildcard format layout", () =>
    Effect.gen(function* () {
      const routes = Route.make(Route.use(Route.html(h.div)), Route.get(Route.redirect("/time")))
      const handler = RouteHttp.toWebHandler(routes)
      const client = TestHttpClient.fromHandler(handler)

      const entity = yield* client.get("http://localhost/")

      test.expect(entity.status).toBe(302)
      test.expect(entity.headers["location"]).toBe("/time")
    }).pipe(Effect.runPromise),
  )
})

test.describe(Route.lazy, () => {
  test.it("loads module lazily and caches result", () =>
    Effect.gen(function* () {
      let loadCount = 0

      const lazyRoutes = Route.lazy(() => {
        loadCount++
        return Promise.resolve({
          default: Route.get(Route.text("lazy loaded")),
        })
      })

      test.expect(loadCount).toBe(0)

      const routes1 = yield* lazyRoutes

      test.expect(loadCount).toBe(1)
      test.expect(Route.items(routes1)).toHaveLength(1)

      const routes2 = yield* lazyRoutes

      test.expect(loadCount).toBe(1)
      test.expect(routes1).toBe(routes2)
    }).pipe(Effect.runPromise),
  )

  test.it("works with RouteHttp.toWebHandler", () =>
    Effect.gen(function* () {
      const lazyRoutes = Route.lazy(() =>
        Promise.resolve({
          default: Route.get(Route.text("lazy loaded")),
        }),
      )

      const routes = yield* lazyRoutes
      const handler = RouteHttp.toWebHandler(routes)

      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(200)
      test.expect(yield* entity.text).toBe("lazy loaded")
    }).pipe(Effect.runPromise),
  )

  test.it("preserves route types", () =>
    Effect.gen(function* () {
      const lazyRoutes = Route.lazy(() =>
        Promise.resolve({
          default: Route.make(
            Route.use(Route.filter({ context: { injected: true } })),
            Route.get(
              Route.json(function* (ctx) {
                return { value: ctx.injected }
              }),
            ),
          ),
        }),
      )

      const routes = yield* lazyRoutes
      const handler = RouteHttp.toWebHandler(routes)

      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/test")

      test.expect(yield* entity.json).toEqual({ value: true })
    }).pipe(Effect.runPromise),
  )
})

test.describe(Route.devOnly, () => {
  test.it("marks development route descriptors with dev=true", () => {
    const routes = Route.get(Route.devOnly(), Route.text("public"))
    const routeItems = Route.items(routes)
    const descriptors = Route.descriptor(routeItems)

    test.expect(descriptors[0]).toMatchObject({
      method: "GET",
      dev: true,
    })
  })

  test.it("provides dev context to subsequent routes", () =>
    Effect.gen(function* () {
      const context = yield* Effect.context<Development.Development>()
      const handler = RouteHttp.toWebHandlerWith(context)(
        Route.get(
          Route.devOnly(),
          Route.filter(function* (ctx) {
            return { context: { fromFilter: ctx.dev } }
          }),
          Route.text(function* (ctx) {
            test.expectTypeOf(ctx).toMatchObjectType<{
              dev: true
              fromFilter: true
            }>()

            return `${ctx.dev}:${ctx.fromFilter}`
          }),
        ),
      )

      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(200)
      test.expect(yield* entity.text).toBe("true:true")
    }).pipe(Effect.provide(Development.layerTest), Effect.runPromise),
  )

  test.it("development handler halts outside dev", () =>
    Effect.gen(function* () {
      const handler = RouteHttp.toWebHandler(Route.get(Route.devOnly(), Route.text("public")))
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(404)
    }).pipe(Effect.runPromise),
  )

  test.it("development handler falls through in dev with dev context", () =>
    Effect.gen(function* () {
      const context = yield* Effect.context<Development.Development>()
      const handler = RouteHttp.toWebHandlerWith(context)(
        Route.get(
          Route.devOnly(),
          Route.text(function* (ctx) {
            return `dev=${ctx.dev}`
          }),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.get("http://localhost/test")

      test.expect(entity.status).toBe(200)
      test.expect(yield* entity.text).toBe("dev=true")
    }).pipe(Effect.provide(Development.layerTest), Effect.runPromise),
  )

  test.it("preserves downstream error status and body", () =>
    Effect.gen(function* () {
      const context = yield* Effect.context<Development.Development>()
      const handler = RouteHttp.toWebHandlerWith(context)(
        Route.post(
          Route.devOnly(),
          Route.text(function* () {
            return Entity.make("Unknown user.", { status: 400 })
          }),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.post("http://localhost/login")

      test.expect(entity.status).toBe(400)
      test.expect(yield* entity.text).toBe("Unknown user.")
    }).pipe(Effect.provide(Development.layerTest), Effect.runPromise),
  )

  test.it("preserves downstream redirect status and headers", () =>
    Effect.gen(function* () {
      const context = yield* Effect.context<Development.Development>()
      const handler = RouteHttp.toWebHandlerWith(context)(
        Route.post(
          Route.devOnly(),
          Route.handle(function* () {
            return Entity.make("", {
              status: 303,
              headers: {
                location: "/dashboard",
                "set-cookie": "session=token; Path=/; HttpOnly; SameSite=Lax",
              },
            })
          }),
        ),
      )
      const client = TestHttpClient.fromHandler(handler)
      const entity = yield* client.post("http://localhost/login")

      test.expect(entity.status).toBe(303)
      test.expect(entity.headers.location).toBe("/dashboard")
      test
        .expect(entity.headers["set-cookie"])
        .toBe("session=token; Path=/; HttpOnly; SameSite=Lax")
      test.expect(yield* entity.text).toBe("")
    }).pipe(Effect.provide(Development.layerTest), Effect.runPromise),
  )
})

test.describe("Route generator handler must not allow returning an Effect", () => {
  test.it("returning an Effect from html generator is a type error", () => {
    Route.get(
      // @ts-expect-error - generator handlers must return renderable values
      Route.html(function* () {
        return Effect.succeed(h.div("oops"))
      }),
    )
  })

  test.it("returning an Effect from text generator is a type error", () => {
    Route.get(
      // @ts-expect-error - generator handlers must return renderable values
      Route.text(function* () {
        return Effect.succeed("oops")
      }),
    )
  })

  test.it("yielding then returning the value is ok", () => {
    Route.get(
      Route.html(function* () {
        const name = yield* Effect.succeed("World")
        return h.div("Hello ", name)
      }),
    )
  })
})

test.describe("Route.make middleware ordering", () => {
  test.it("requires middleware before method-specific routes", () => {
    const route = Route.get(Route.html("hello"))
    const middleware = Route.use(Route.handle((_ctx, next) => next))

    // @ts-expect-error - wildcard middleware must come first
    Route.make(route, middleware)
  })

  test.it("checks middleware order across composed route sets", () => {
    const route = Route.make(Route.get(Route.html("hello")), Route.post(Route.handle("ok")))
    const middleware = Route.use(Route.handle((_ctx, next) => next))

    // @ts-expect-error - wildcard middleware must come first
    Route.make(route, middleware)
  })
})

test.describe(Route.describe, () => {
  test.it("adds metadata to the handler context and to the routes that follow it", () => {
    const routes = Route.make(
      Route.use(Route.filter({ context: { answer: 42 } })),
      Route.get(
        Route.describe({ label: "ready" }),
        Route.describe({ tags: ["a", "b"] }),
        Route.filter((ctx) => {
          test.expectTypeOf(ctx.label).toEqualTypeOf<"ready">()

          return { context: { checked: true } }
        }),
        Route.json(function* (ctx) {
          test.expectTypeOf(ctx.method).toEqualTypeOf<"GET">()
          test.expectTypeOf(ctx.label).toEqualTypeOf<"ready">()
          test.expectTypeOf(ctx.answer).toEqualTypeOf<number>()
          test.expectTypeOf(ctx.checked).toEqualTypeOf<boolean>()

          return { label: ctx.label }
        }),
      ),
      Route.post(Route.text("plain")),
    )

    type Items = Route.RouteSet.Items<typeof routes>

    test.expectTypeOf<Items[2][typeof Route.RouteDescriptor]>().toEqualTypeOf<{
      method: "GET"
      label: "ready"
      tags: readonly ["a", "b"]
      format: "json"
    }>()

    test
      .expect(Route.descriptor(Route.items(routes)))
      .toEqual([
        { method: "*" },
        { method: "GET", label: "ready", tags: ["a", "b"] },
        { method: "GET", label: "ready", tags: ["a", "b"], format: "json" },
        { method: "POST", format: "text" },
      ])
  })

  test.it("lets a format-specific handler keep its own format", () => {
    const routes = Route.get(
      Route.describe({ format: "text" }),
      Route.json(function* (ctx) {
        test.expectTypeOf(ctx.format).toEqualTypeOf<"json">()

        return {}
      }),
    )

    test.expect(Route.descriptor(Route.items(routes))).toEqual([{ method: "GET", format: "json" }])
  })

  test.it("does not accept a method", () => {
    // @ts-expect-error - the method comes from Route.get and friends
    Route.describe({ method: "GET" })
  })

  test.it("applies to the sets that follow it, method lists included", () => {
    const routes = Route.make(
      Route.get(Route.text("before")),
      Route.describe({ label: "todos" }),
      Route.post(
        Route.json(function* (ctx) {
          test.expectTypeOf(ctx.label).toEqualTypeOf<"todos">()

          return { label: ctx.label }
        }),
      ),
    )

    test.expect(Route.descriptor(Route.items(routes))).toEqual([
      { method: "GET", format: "text" },
      { method: "POST", label: "todos", format: "json" },
    ])
  })

  test.it("is kept inside the method list it is placed in", () => {
    const routes = Route.make(
      Route.describe({ label: "outer" }),
      Route.get(
        Route.describe({ label: "inner", draft: true }),
        Route.text((ctx) => {
          test.expectTypeOf(ctx.label).toEqualTypeOf<"inner">()

          return Effect.succeed(ctx.label)
        }),
      ),
      Route.post(
        Route.text((ctx) => {
          test.expectTypeOf(ctx.label).toEqualTypeOf<"outer">()
          test.expectTypeOf(ctx).not.toHaveProperty("draft")

          return Effect.succeed(ctx.label)
        }),
      ),
    )

    test.expect(Route.descriptor(Route.items(routes))).toEqual([
      { method: "GET", label: "inner", draft: true, format: "text" },
      { method: "POST", label: "outer", format: "text" },
    ])
  })

  test.it("gives its format to Route.handle", () => {
    const routes = Route.get(
      Route.describe({ format: "text" }),
      Route.handle((ctx) => {
        test.expectTypeOf(ctx.format).toEqualTypeOf<"text">()

        return Effect.succeed("plain")
      }),
    )

    test.expect(Route.descriptor(Route.items(routes))).toEqual([{ method: "GET", format: "text" }])
  })
})

test.describe("Route.link", () => {
  test.it("static path", () => {
    test.expect(Route.link("/hello")).toBe("/hello")
  })

  test.it("single param", () => {
    test.expect(Route.link("/users/:id", { id: 23 })).toBe("/users/23")
  })

  test.it("multiple params", () => {
    test
      .expect(
        Route.link("/users/:userId/posts/:postId", {
          userId: "abc",
          postId: 42,
        }),
      )
      .toBe("/users/abc/posts/42")
  })

  test.it("optional param provided", () => {
    test.expect(Route.link("/users/:id?", { id: 5 })).toBe("/users/5")
  })

  test.it("optional param omitted", () => {
    test.expect(Route.link("/users/:id?")).toBe("/users")
  })

  test.it("encodes param values", () => {
    test
      .expect(Route.link("/search/:query", { query: "hello world" }))
      .toBe("/search/hello%20world")
  })

  test.it("no params arg needed for static path", () => {
    const result: string = Route.link("/about")

    test.expect(result).toBe("/about")
  })

  test.it("root path", () => {
    test.expect(Route.link("/")).toBe("/")
  })

  test.it("type: requires params for required param", () => {
    // @ts-expect-error - missing required params
    Route.link("/users/:id")
  })

  test.it("type: does not require params for static path", () => {
    Route.link("/about")
  })

  test.it("type: allows omitting params for all-optional", () => {
    Route.link("/users/:id?")
  })

  test.it("extra params become search params", () => {
    const _routes = Route.get(
      Route.schemaPathParams({
        id: Schema.String,
      }),
      Route.schemaSearchParams({
        tab: Schema.String,
        page: Schema.String,
      }),
      Route.html(""),
    )

    type R = { "/users/:id": [() => Promise<{ default: typeof _routes }>] }

    test
      .expect(Route.link<R>("/users/:id", { id: "5", tab: "posts", page: "2" }))
      .toBe("/users/5?tab=posts&page=2")
  })

  test.it("search params are encoded", () => {
    const _routes = Route.get(
      Route.schemaSearchParams({
        q: Schema.String,
      }),
      Route.html(""),
    )

    type R = { "/search": [() => Promise<{ default: typeof _routes }>] }

    test.expect(Route.link<R>("/search", { q: "hello world" })).toBe("/search?q=hello+world")
  })

  test.it("null/undefined search params are omitted", () => {
    const _routes = Route.get(
      Route.schemaPathParams({
        id: Schema.String,
      }),
      Route.schemaSearchParams({
        tab: Schema.String,
      }),
      Route.html(""),
    )

    type R = { "/users/:id": [() => Promise<{ default: typeof _routes }>] }

    test.expect(Route.link<R>("/users/:id", { id: "1", tab: undefined })).toBe("/users/1")
  })

  test.it("type: search params are optional", () => {
    const _routes = Route.get(
      Route.schemaSearchParams({
        tab: Schema.String,
      }),
      Route.html(""),
    )

    type R = { "/foo": [() => Promise<{ default: typeof _routes }>] }

    Route.link<R>("/foo")
    Route.link<R>("/foo", { tab: "bar" })
  })

  test.it("type: path params preserve schema types", () => {
    const _routes = Route.get(
      Route.schemaPathParams({
        owner: Schema.String,
        repo: Schema.String,
      }),
      Route.html(""),
    )

    type R = { "/:owner/:repo": [() => Promise<{ default: typeof _routes }>] }

    Route.link<R>("/:owner/:repo", { owner: "a", repo: "b" })

    // @ts-expect-error - owner should be string, not number
    Route.link<R>("/:owner/:repo", { owner: 123, repo: "b" })
  })

  test.it("type: search params preserve schema types", () => {
    const _routes = Route.get(
      Route.schemaPathParams({
        owner: Schema.String,
        repo: Schema.String,
      }),
      Route.schemaSearchParams({
        state: Schema.String,
      }),
      Route.html(""),
    )

    type R = {
      "/:owner/:repo/issues": [() => Promise<{ default: typeof _routes }>]
    }

    Route.link<R>("/:owner/:repo/issues", {
      owner: "a",
      repo: "b",
      state: "open",
    })

    // @ts-expect-error - state should be string, not number
    Route.link<R>("/:owner/:repo/issues", { owner: "a", repo: "b", state: 123 })
  })

  test.it("type: optional search params from schema", () => {
    const _routes = Route.get(
      Route.schemaSearchParams({
        tab: Schema.optional(Schema.String),
      }),
      Route.html(""),
    )

    type R = { "/foo": [() => Promise<{ default: typeof _routes }>] }

    Route.link<R>("/foo")
    Route.link<R>("/foo", { tab: "bar" })
    Route.link<R>("/foo", { tab: undefined })

    // @ts-expect-error - tab should be string, not number
    Route.link<R>("/foo", { tab: 123 })
  })
})

test.describe("Route.layer / Route.layerMerge type inference", () => {
  class SomeService extends Context.Service<SomeService, { x: number }>()("SomeService") {}
  class OtherService extends Context.Service<OtherService, { y: number }>()("OtherService") {}

  const flat = Route.map({
    "/x": Route.get(
      Route.html(function* () {
        yield* SomeService
        return "hi"
      }),
    ),
  })
  const _flatLayer = Route.layer(flat)
  const _flatMerge = Route.layerMerge(flat)

  test.expectTypeOf<Layer.Success<typeof _flatLayer>>().toEqualTypeOf<Route.Routes>()
  test.expectTypeOf<Layer.Error<typeof _flatLayer>>().toEqualTypeOf<never>()
  test.expectTypeOf<Layer.Services<typeof _flatLayer>>().toEqualTypeOf<SomeService>()
  test.expectTypeOf<Layer.Success<typeof _flatMerge>>().toEqualTypeOf<Route.Routes>()
  test.expectTypeOf<Layer.Error<typeof _flatMerge>>().toEqualTypeOf<never>()
  test.expectTypeOf<Layer.Services<typeof _flatMerge>>().toEqualTypeOf<SomeService>()

  const nested = Route.map({
    "/api": {
      "*": Route.use(
        Route.html(function* () {
          yield* OtherService
          return "wrap"
        }),
      ),
      "/users": Route.get(
        Route.html(function* () {
          yield* SomeService
          return "users"
        }),
      ),
    },
  })
  const _nestedLayer = Route.layer(nested)

  test
    .expectTypeOf<Layer.Services<typeof _nestedLayer>>()
    .toEqualTypeOf<SomeService | OtherService>()

  const withRequest = Route.map({
    "/x": Route.get(
      Route.html(function* () {
        yield* Route.Request
        return "hi"
      }),
    ),
  })
  const _requestLayer = Route.layer(withRequest)

  test.expectTypeOf<Layer.Services<typeof _requestLayer>>().toEqualTypeOf<never>()
})

test.it("builds links with unnamed catch-alls while preserving path separators", () => {
  test.expect(Route.link("/files/*", { "*": "one two/three" })).toBe("/files/one%20two/three")
  test.expect(Route.link("/files/*")).toBe("/files")
  test.expect(Route.link("/*")).toBe("/")
})
