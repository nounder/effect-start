import * as test from "bun:test"
import * as Route from "effect-start/Route"
import * as Effect from "effect/Effect"
import type * as HttpServerRequest from "effect/http/HttpServerRequest"
import * as Schema from "effect/Schema"

test.it("uses GET method", async () => {
  const route = Route.get(
    Route.text((context) =>
      Effect.gen(function* () {
        test.expectTypeOf(context).toMatchObjectType<{
          method: "GET"
          format: "text"
        }>()
        test.expect(context.method).toEqual("GET")
        test.expect(context.format).toEqual("text")

        return "Hello, World!"
      }),
    ),
  )

  test.expectTypeOf(route).toMatchTypeOf<
    Route.RouteSet<
      unknown,
      {},
      {},
      [
        Route.Route<
          {
            method: "GET"
            format: "text"
          },
          {},
          string
        >,
      ]
    >
  >()

  test.expect(Route.items(route)).toHaveLength(1)

  test.expectTypeOf<Route.Route.Context<typeof route>>().toMatchTypeOf<{
    method: "GET"
    format: "text"
  }>()
})

test.it("uses GET & POST method", async () => {
  const route = Route.make(
    Route.get(
      Route.text((r) => {
        test.expectTypeOf(r.method).toEqualTypeOf<"GET">()
        test.expectTypeOf(r.format).toEqualTypeOf<"text">()

        return Effect.succeed("get")
      }),
    ),
    Route.post(
      Route.text((r) => {
        test.expectTypeOf(r.method).toEqualTypeOf<"POST">()
        test.expectTypeOf(r.format).toEqualTypeOf<"text">()

        return Effect.succeed("post")
      }),
    ),
  )

  test.expect(Route.items(route)).toHaveLength(2)

  type Items = Route.RouteSet.Items<typeof route>

  test.expectTypeOf<Items[0]>().toExtend<
    Route.Route<
      {
        method: "GET"
        format: "text"
      },
      {},
      string
    >
  >()

  test.expectTypeOf<Items[1]>().toExtend<
    Route.Route<
      {
        method: "POST"
        format: "text"
      },
      {},
      string
    >
  >()
})

test.it("composes GET and POST with schemaBodyUrlParams", () => {
  const route = Route.make(
    Route.get(
      Route.html(function* () {
        return "<form />"
      }),
    ),
    Route.post(
      Route.schemaBodyUrlParams({
        email: Schema.String,
      }),
      Route.handle(function* (ctx) {
        test.expectTypeOf(ctx.body).toMatchObjectType<{ email: string }>()

        return Route.redirect("/done")
      }),
    ),
  )

  test.expect(Route.items(route)).toHaveLength(3)
})

test.describe("use", () => {
  test.it(`infers context`, () => {
    const routes = Route.make(
      Route.use(
        Route.filter({
          context: {
            answer: 42,
          },
        }),
      ),
      Route.use(
        Route.filter((ctx) => {
          test.expectTypeOf(ctx).toMatchObjectType<{
            answer: number
          }>()

          return {
            context: {
              doubledAnswer: ctx.answer * 2,
            },
          }
        }),
      ),
      Route.get(
        Route.filter({
          context: {
            getter: true,
          },
        }),
        Route.text(function* (ctx) {
          test.expectTypeOf(ctx).toMatchObjectType<{
            method: "GET"
            format: "text"
            answer: number
            doubledAnswer: number
            getter: boolean
          }>()

          return `The answer is ${ctx.answer}`
        }),
      ),
      Route.post(
        Route.json(function* (ctx) {
          test.expectTypeOf(ctx).not.toHaveProperty("getter")

          test.expectTypeOf(ctx).toMatchObjectType<{
            method: "POST"
            answer: number
            doubledAnswer: number
            format: "json"
          }>()

          return {
            ok: true,
            answer: ctx.answer,
          }
        }),
      ),
    )

    type Items = Route.RouteSet.Items<typeof routes>

    test.expect(Route.items(routes)).toHaveLength(5)

    // First use() - adds answer context
    test.expectTypeOf<Items[0][typeof Route.RouteDescriptor]>().toMatchObjectType<{ method: "*" }>()

    test.expectTypeOf<Route.Route.Bindings<Items[0]>>().toMatchTypeOf<{ answer: number }>()

    test.expectTypeOf<Route.Route.Context<Items[0]>>().toMatchTypeOf<{
      method: "*"
      answer: number
    }>()

    // Second use() - adds doubledAnswer context (own binding only)
    test.expectTypeOf<Items[1][typeof Route.RouteDescriptor]>().toMatchObjectType<{ method: "*" }>()

    test.expectTypeOf<Route.Route.Bindings<Items[1]>>().toMatchTypeOf<{
      doubledAnswer: number
    }>()

    test.expectTypeOf<Route.Route.Context<Items[1]>>().toMatchTypeOf<{
      method: "*"
      doubledAnswer: number
    }>()

    // GET filter route (own binding only)
    test
      .expectTypeOf<Items[2][typeof Route.RouteDescriptor]>()
      .toMatchObjectType<{ method: "GET" }>()

    test.expectTypeOf<Route.Route.Bindings<Items[2]>>().toMatchTypeOf<{
      getter: boolean
    }>()

    test.expectTypeOf<Route.Route.Context<Items[2]>>().toMatchTypeOf<{
      method: "GET"
      getter: boolean
    }>()

    // GET text route (no own bindings)
    test.expectTypeOf<Items[3][typeof Route.RouteDescriptor]>().toMatchObjectType<{
      method: "GET"
      format: "text"
    }>()

    test.expectTypeOf<Route.Route.Bindings<Items[3]>>().toMatchTypeOf<{}>()

    test.expectTypeOf<Route.Route.Context<Items[3]>>().toMatchTypeOf<{
      method: "GET"
      format: "text"
    }>()

    // POST route (no own bindings)
    test.expectTypeOf<Items[4][typeof Route.RouteDescriptor]>().toMatchObjectType<{
      method: "POST"
      format: "json"
    }>()

    test.expectTypeOf<Route.Route.Bindings<Items[4]>>().toMatchTypeOf<{}>()

    test.expectTypeOf<Route.Route.Context<Items[4]>>().toMatchTypeOf<{
      method: "POST"
      format: "json"
    }>()
  })
})

test.it("Route.make returns an iterable RouteSet", () => {
  const routes = Route.make(
    Route.use(
      Route.filter({
        context: { answer: 42 },
      }),
    ),
    Route.get(Route.text("Hello")),
  )

  test.expectTypeOf(routes).toExtend<Route.RouteSet.Any>()

  test.expectTypeOf(routes).toExtend<Route.RouteSet<unknown, unknown, unknown, Route.Route.Tuple>>()

  test.expect(routes[Route.TypeId]).toBe(Route.TypeId)

  test.expect([...routes]).toEqual(Route.items(routes))
  test.expect("pipe" in routes).toBe(false)
  test.expectTypeOf(routes).not.toHaveProperty("pipe")
})

test.describe("composition", () => {
  test.it("treats a handler as a set of one route", () => {
    const leaf = Route.text("hello")

    test.expect(Route.isRouteSet(leaf)).toBe(true)
    test.expect(Route.descriptor(Route.items(leaf))).toEqual([{ format: "text" }])
    test.expect(Route.descriptor(Route.items(Route.get(leaf, leaf)))).toEqual([
      { method: "GET", format: "text" },
      { method: "GET", format: "text" },
    ])
  })

  test.it("applies a shared set to the routes that follow it", () => {
    const todos = Route.make(
      Route.use(Route.filter({ context: { answer: 42 } })),
      Route.describe({ label: "todos" }),
    )

    const routes = Route.make(
      todos,
      Route.get(
        Route.json(function* (ctx) {
          test.expectTypeOf(ctx).toMatchObjectType<{
            method: "GET"
            format: "json"
            label: "todos"
            answer: number
          }>()

          return { answer: ctx.answer }
        }),
      ),
    )

    type Items = Route.RouteSet.Items<typeof routes>

    test.expectTypeOf<Items[0][typeof Route.RouteDescriptor]>().toEqualTypeOf<{ method: "*" }>()
    test
      .expectTypeOf<Items[1]>()
      .toExtend<Route.Route<{ method: "GET"; format: "json"; label: "todos" }>>()
    test
      .expect(Route.descriptor(Route.items(routes)))
      .toEqual([{ method: "*" }, { method: "GET", label: "todos", format: "json" }])
  })

  test.it("scopes shared middleware to the method list it is placed in", () => {
    const auth = Route.use(Route.filter({ context: { user: "ada" } }))

    const routes = Route.make(
      Route.get(
        auth,
        Route.text((ctx) => {
          test.expectTypeOf(ctx.user).toEqualTypeOf<string>()

          return Effect.succeed(ctx.user)
        }),
      ),
      Route.post(Route.text("open")),
    )

    type Items = Route.RouteSet.Items<typeof routes>

    test.expectTypeOf<Items[0][typeof Route.RouteDescriptor]>().toEqualTypeOf<{ method: "GET" }>()
    test
      .expect(Route.descriptor(Route.items(routes)))
      .toEqual([
        { method: "GET" },
        { method: "GET", format: "text" },
        { method: "POST", format: "text" },
      ])
  })

  test.it("checks the context a filter declares where it is placed", () => {
    const double = Route.filter((ctx: { answer: number }) => ({
      context: { doubled: ctx.answer * 2 },
    }))

    const routes = Route.make(
      Route.use(Route.filter({ context: { answer: 42 } })),
      Route.use(double),
      Route.get(
        Route.text((ctx) => {
          test.expectTypeOf(ctx.doubled).toEqualTypeOf<number>()

          return Effect.succeed("ok")
        }),
      ),
    )

    test.expect(Route.items(routes)).toHaveLength(3)

    // @ts-expect-error - nothing before it provides the answer
    Route.make(Route.use(double))
  })
})

test.it("schemaHeaders flattens method into route descriptor", () => {
  const routes = Route.make(
    Route.use(
      Route.schemaHeaders({
        hello: Schema.String,
      }),
    ),
    Route.get(
      Route.schemaHeaders({
        "x-custom-header": Schema.String,
      }),
      Route.html(function* (_ctx) {
        return `<h1>Hello, world!</h1>`
      }),
    ),
    Route.post(
      Route.filter({
        context: {
          postOnly: "yo",
        },
      }),
      Route.text(function* (_ctx) {
        return "hello"
      }),
    ),
  )

  type Items = Route.RouteSet.Items<typeof routes>

  test.expect(Route.items(routes)).toHaveLength(5)

  // First use() - schemaHeaders with method "*"
  test.expectTypeOf<Items[0]>().toExtend<
    Route.Route<
      { method: "*" },
      {
        headers: {
          readonly hello: string
        }
      },
      unknown,
      Schema.SchemaError,
      HttpServerRequest.HttpServerRequest
    >
  >()

  // GET schemaHeaders (own binding only)
  test.expectTypeOf<Items[1]>().toExtend<
    Route.Route<
      { method: "GET" },
      {
        headers: {
          readonly "x-custom-header": string
        }
      },
      unknown,
      Schema.SchemaError,
      HttpServerRequest.HttpServerRequest
    >
  >()

  // GET html route (no own bindings)
  test.expectTypeOf<Items[2]>().toExtend<
    Route.Route<
      {
        method: "GET"
        format: "html"
      },
      {},
      unknown
    >
  >()

  // POST filter route (own binding only)
  test.expectTypeOf<Items[3]>().toExtend<
    Route.Route<
      { method: "POST" },
      {
        postOnly: string
      },
      unknown
    >
  >()

  // POST text route (no own bindings)
  test.expectTypeOf<Items[4][typeof Route.RouteDescriptor]>().toMatchObjectType<{
    method: "POST"
    format: "text"
  }>()

  test.expectTypeOf<Route.Route.Context<Items[4]>>().toMatchTypeOf<{
    method: "POST"
    format: "text"
  }>()
})

test.it("provides request via Route.Request service", () =>
  Effect.gen(function* () {
    const request = yield* Route.Request

    test.expectTypeOf(request).toEqualTypeOf<Request>()
  }).pipe(Effect.provideService(Route.Request, new Request("http://localhost")), Effect.runPromise),
)
