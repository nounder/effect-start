import * as Effect from "effect/Effect"
import type * as Stream from "effect/Stream"
import * as Entity from "../Entity.ts"
import * as Route from "../Route.ts"
import * as RouteMount from "./RouteMount.ts"
import * as StreamExtra from "./StreamExtra.ts"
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
  | ((self: Route.RouteSet.Any) => Route.RouteSet.Any)

type HandlerFunction<B, A, E, R, Value = A> = (
  context: Values.Simplify<B>,
  next: Entity.Entity<A extends Stream.Stream<infer V, unknown, unknown> ? V : A, never>,
) =>
  | Effect.Effect<HandlerReturn<A, Value>, E, R>
  | Generator<Effect.Effect<unknown, E, R>, HandlerReturn<A, Value>, unknown>

export type GeneratorHandler<B, A, Y, Value = A> = (
  context: Values.Simplify<B>,
  next: Entity.Entity<A extends Stream.Stream<infer V, unknown, unknown> ? V : A, never>,
) => Generator<Y, HandlerReturn<A, Value>, never>

export type HandlerInput<B, A, E, R, Value = A> =
  | A
  | Entity.Entity<Value, unknown>
  | Effect.Effect<HandlerReturn<A, Value>, E, R>
  | HandlerFunction<B, A, E, R, Value>

function isHandlerFunction<B, A, E, R, Value>(
  handler: HandlerInput<B, A, E, R, Value>,
): handler is HandlerFunction<B, A, E, R, Value> {
  return typeof handler === "function"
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
    return ((
      context: Values.Simplify<B>,
      next: Entity.Entity<A extends Stream.Stream<infer V, unknown, unknown> ? V : A, never>,
    ) => {
      const result = handler(context, next)
      const effect = Effect.isEffect(result)
        ? result
        : Effect.gen(function* () {
            return yield* result
          })
      return Effect.flatMap(effect, normalizeToEntity)
    }) as Route.Route.Handler<B, A, E, R>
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
  if (typeof value === "function") {
    const result = (value as (self: Route.RouteSet.Any) => Route.RouteSet.Any)(Route.empty)
    const routes = Route.items(result)
    const route = routes[0]
    if (route) {
      return route.handler({}, Entity.make("")) as Effect.Effect<Entity.Entity<unknown>>
    }
  }
  if (Entity.isEntity(value)) {
    return Effect.succeed(value)
  }
  return Effect.succeed(Entity.make(value, { status: 200 }))
}

export interface BuildReturn<Value, F extends Format, Body = never> {
  <
    D,
    B,
    I extends Route.Route.Tuple,
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>) = Value,
    Y extends Effect.Effect<unknown, unknown, unknown> = never,
  >(
    handler: GeneratorHandler<
      NoInfer<D & B & Route.ExtractBindings<I> & { format: F }>,
      A,
      Y,
      Value
    >,
  ): (
    self: Route.RouteSet<D, B, I>,
  ) => Route.RouteSet<
    D,
    B,
    [
      ...I,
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
    D,
    B,
    I extends Route.Route.Tuple,
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>) = Value,
    E = never,
    R = never,
  >(
    handler: HandlerInput<
      NoInfer<D & B & Route.ExtractBindings<I> & { format: F }>,
      A,
      E,
      R,
      Value
    >,
  ): (
    self: Route.RouteSet<D, B, I>,
  ) => Route.RouteSet<
    D,
    B,
    [...I, Route.Route<{ format: F }, {}, [Body] extends [never] ? A : Body, E, R>]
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
  const { handle: handleBody, ...descriptors } = options
  return function <
    D,
    B,
    I extends Route.Route.Tuple,
    A extends (F extends "json" ? Value : Value | Stream.Stream<Value, unknown, unknown>),
    E = never,
    R = never,
  >(
    handler: HandlerInput<
      NoInfer<D & B & Route.ExtractBindings<I> & { format: F }>,
      A,
      E,
      R,
      Value
    >,
  ) {
    return (self: Route.RouteSet<D, B, I>) => {
      const contentType = formatToContentType[descriptors.format]
      const baseHandler = normalize(handler)
      const wrappedHandler: Route.Route.Handler<{ format: F }, A, E, R> = (ctx, next) =>
        baseHandler(ctx as D & B & Route.ExtractBindings<I> & { format: F }, next).pipe(
          Effect.map((entity) => {
            const body =
              handleBody && !StreamExtra.isStream(entity.body)
                ? handleBody(entity.body as unknown as Value)
                : entity.body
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
        )

      const route = RouteMount.fromHandler<{ format: F }, {}, A, E, R>(wrappedHandler, descriptors)

      return Route.set<D, B, [...I, Route.Route<{ format: F }, {}, A, E, R>]>(
        [...Route.items(self), route],
        Route.descriptor(self),
      )
    }
  } as BuildReturn<Value, F>
}

export type RenderValue = string | Uint8Array | Stream.Stream<string | Uint8Array, unknown, unknown>

type DefaultFormat<F> = F extends null | undefined ? "*" : F

type HandleDescriptor<D> = {
  format: "format" extends keyof D ? DefaultFormat<D["format"]> : "*"
}

type HandleContext<D, B, I extends Route.Route.Tuple> = Omit<D, "format"> &
  B &
  Route.ExtractBindings<I> &
  HandleDescriptor<D>

export function handle<
  D extends {},
  B,
  I extends Route.Route.Tuple,
  A extends RenderValue,
  Y extends Effect.Effect<unknown, unknown, unknown>,
>(
  handler: GeneratorHandler<NoInfer<HandleContext<D, B, I>>, A, Y>,
): (
  self: Route.RouteSet<D, B, I>,
) => Route.RouteSet<
  D,
  B,
  [...I, Route.Route<HandleDescriptor<D>, {}, A, YieldError<Y>, YieldContext<Y>>]
>
export function handle<
  D extends {},
  B,
  I extends Route.Route.Tuple,
  A extends RenderValue,
  E = never,
  R = never,
>(
  handler: HandlerInput<NoInfer<HandleContext<D, B, I>>, A, E, R>,
): (
  self: Route.RouteSet<D, B, I>,
) => Route.RouteSet<D, B, [...I, Route.Route<HandleDescriptor<D>, {}, A, E, R>]>
export function handle<
  D extends {},
  B,
  I extends Route.Route.Tuple,
  A extends RenderValue,
  E = never,
  R = never,
>(handler: HandlerInput<NoInfer<HandleContext<D, B, I>>, A, E, R>) {
  return (self: Route.RouteSet<D, B, I>) => {
    const baseHandler = normalize(handler)
    const descriptor = Route.descriptor(self)
    const route = RouteMount.fromHandler<HandleDescriptor<D>, {}, A, E, R>(
      (ctx, next) => baseHandler(ctx as HandleContext<D, B, I>, next),
      { format: (descriptor as { format?: Format })?.format ?? "*" } as HandleDescriptor<D>,
    )

    return Route.set<D, B, [...I, Route.Route<HandleDescriptor<D>, {}, A, E, R>]>(
      [...Route.items(self), route],
      descriptor,
    )
  }
}
