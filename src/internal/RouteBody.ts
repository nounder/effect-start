import * as Effect from "effect/Effect"
import * as Stream from "effect/Stream"
import { View } from "effect/ui"
import * as Entity from "../Entity.ts"
import * as Route from "../Route.ts"
import type * as RouteMeta from "./RouteMeta.ts"
import * as RouteMount from "./RouteMount.ts"
import type * as Values from "./Values.ts"

type YieldError<T> = T extends Effect.Effect<unknown, infer E, unknown> ? E : never
type YieldContext<T> = T extends Effect.Effect<unknown, unknown, infer R> ? R : never

export type Format = "text" | "html" | "json" | "bytes" | "sse" | "*"

const formatToContentType: Record<Format, string | undefined> = {
  text: "text/plain; charset=utf-8",
  html: "text/html; charset=utf-8",
  json: "application/json",
  bytes: "application/octet-stream",
  sse: "text/event-stream",
  "*": undefined,
}

type HandlerReturn<A, Value = A> =
  | A
  | Entity.Entity<Value, unknown>
  | Entity.Entity<Stream.Stream<Value, unknown, unknown>, unknown>
  // support returing bytes from text/json/etc
  | Entity.Entity<Uint8Array, unknown>
  | Entity.Entity<Blob, unknown>
  // a route to answer with, like Route.redirect
  | Route.RouteSet.Any

type Next<B, A> = Entity.Entity<A extends Stream.Stream<infer V, unknown, unknown> ? V : A> &
  (B extends { format: "html" } ? { readonly meta: Effect.Effect<RouteMeta.Resolved> } : {})

type HandlerFunction<B, A, E, R, Value = A> = (
  context: Values.Simplify<B>,
  next: Next<B, A>,
) =>
  | Effect.Effect<HandlerReturn<A, Value>, E, R>
  | Generator<Effect.Effect<unknown, E, R>, HandlerReturn<A, Value>, unknown>

export type GeneratorHandler<B, A, Y, Value = A> = (
  context: Values.Simplify<B>,
  next: Next<B, A>,
) => Generator<Y, HandlerReturn<A, Value>, never>

export type HandlerInput<B, A, E, R, Value = A> =
  | A
  | Entity.Entity<Value, unknown>
  | Effect.Effect<HandlerReturn<A, Value>, E, R>
  | HandlerFunction<B, A, E, R, Value>

function isHandlerFunction<B, A, E, R, Value>(
  handler: HandlerInput<B, A, E, R, Value>,
): handler is HandlerFunction<B, A, E, R, Value> {
  // Effect UI container tags are callable builders, not route handlers.
  return typeof handler === "function" && !View.isElementBuilder(handler)
}

export function normalize<B, A, Y extends Effect.Effect<unknown, unknown, unknown>, Value = A>(
  handler: GeneratorHandler<B, A, Y, Value>,
): Route.Route.Handler<B, A, YieldError<Y>, YieldContext<Y>>
export function normalize<B, A, E, R, Value = A>(
  handler: HandlerInput<B, A, E, R, Value>,
): Route.Route.Handler<B, A, E, R>
export function normalize<B, A, E, R, Value = A>(
  handler: HandlerInput<B, A, E, R, Value>,
): Route.Route.Handler<B, A, E, R> {
  if (isHandlerFunction(handler)) {
    return ((context: Values.Simplify<B>, next: Next<B, A>) => {
      const result = handler(context, next)
      const effect = Effect.isEffect(result)
        ? result
        : Effect.gen(function* () {
            return yield* result
          })
      return Effect.flatMap(effect, normalizeToEntity)
    }) as unknown as Route.Route.Handler<B, A, E, R>
  }
  if (Effect.isEffect(handler)) {
    return ((_context: unknown, _next: unknown) =>
      Effect.flatMap(handler, normalizeToEntity)) as Route.Route.Handler<B, A, E, R>
  }
  if (Entity.isEntity(handler)) {
    return (_context, _next) => Effect.succeed(handler as Entity.Entity<A>)
  }
  return ((_context: unknown, _next: unknown) => normalizeToEntity(handler)) as Route.Route.Handler<
    B,
    A,
    E,
    R
  >
}

function normalizeToEntity(value: unknown): Effect.Effect<Entity.Entity<unknown>> {
  if (Route.isRouteSet(value)) {
    const route = Route.items(value)[0]
    if (route) {
      return route.handler({}, Entity.make("")) as Effect.Effect<Entity.Entity<unknown>>
    }
  }
  if (Entity.isEntity(value)) {
    return Effect.succeed(value)
  }
  return Effect.succeed(Entity.make(value, { status: 200 }))
}

type BodyContext<N, F extends Format> = Omit<RouteMount.Given<N>, "format"> & { format: F }

export interface BuildReturn<Value, F extends Format, Body = never> {
  <
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>) = Value,
    Y extends Effect.Effect<unknown, unknown, unknown> = never,
    N = unknown,
  >(
    handler: GeneratorHandler<BodyContext<N, F>, A, Y, Value>,
  ): Route.RouteSet<
    N,
    {},
    {},
    [
      Route.Route<
        { format: F },
        {},
        [Body] extends [never] ? A : Body,
        YieldError<Y>,
        YieldContext<Y>
      >,
    ]
  >

  <
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>) = Value,
    E = never,
    R = never,
    N = unknown,
  >(
    handler: HandlerInput<BodyContext<N, F>, A, E, R, Value>,
  ): Route.RouteSet<
    N,
    {},
    {},
    [Route.Route<{ format: F }, {}, [Body] extends [never] ? A : Body, E, R>]
  >
}

export function build<Value, F extends Format>(options: { format: F }): BuildReturn<Value, F>
export function build<Value, Body, F extends Format>(options: {
  format: F
  handle: (body: Value) => Body
}): BuildReturn<Value, F, Body>
export function build<Value, F extends Format>(options: {
  format: F
  handle?: (body: Value) => unknown
}): unknown {
  return function <
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>),
    E = never,
    R = never,
    N = unknown,
  >(handler: HandlerInput<BodyContext<N, F>, A, E, R, Value>) {
    const contentType = formatToContentType[options.format]
    const baseHandler = normalize(handler)
    return RouteMount.fromHandler<{ format: F }, {}, A, E, R>(
      (ctx, next) =>
        baseHandler(ctx as BodyContext<N, F>, next).pipe(
          Effect.map((entity) => {
            let body: unknown = entity.body
            if (options.handle && !(body instanceof Uint8Array || body instanceof Blob)) {
              body = Stream.isStream(body)
                ? Stream.map(body as Stream.Stream<Value, unknown, unknown>, options.handle)
                : options.handle(body as Value)
            }
            if (
              body === entity.body &&
              (entity.headers["content-type"] || contentType === undefined)
            ) {
              return entity
            }
            return Entity.make(body as A, {
              status: entity.status,
              url: entity.url,
              headers:
                entity.headers["content-type"] || contentType === undefined
                  ? entity.headers
                  : { ...entity.headers, "content-type": contentType },
            })
          }),
        ),
      { format: options.format },
    )
  } as BuildReturn<Value, F>
}

export type RenderValue = string | Uint8Array | Stream.Stream<string | Uint8Array, unknown, unknown>

// handle answers any format unless the list it is placed in describes one
type HandleContext<N> = Omit<RouteMount.Given<N>, "format"> & {
  format: RouteMount.Given<N> extends { format: infer F } ? F : "*"
}

export function handle<
  A extends RenderValue,
  Y extends Effect.Effect<unknown, unknown, unknown>,
  N = unknown,
>(
  handler: GeneratorHandler<HandleContext<N>, A, Y>,
): Route.RouteSet<N, {}, {}, [Route.Route<{ format: "*" }, {}, A, YieldError<Y>, YieldContext<Y>>]>
export function handle<A extends RenderValue, E = never, R = never, N = unknown>(
  handler: HandlerInput<HandleContext<N>, A, E, R>,
): Route.RouteSet<N, {}, {}, [Route.Route<{ format: "*" }, {}, A, E, R>]>
export function handle<A extends RenderValue, E = never, R = never, N = unknown>(
  handler: HandlerInput<HandleContext<N>, A, E, R>,
): Route.RouteSet<N, {}, {}, [Route.Route<{ format: "*" }, {}, A, E, R>]> {
  const baseHandler = normalize(handler)
  return RouteMount.fromHandler<{ format: "*" }, {}, A, E, R>(
    (ctx, next) => baseHandler(ctx as HandleContext<N>, next),
    { format: "*" },
  )
}
