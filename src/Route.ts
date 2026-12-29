/**
 * Route defines HTTP endpoints with content negotiation, type-safe middlewares, and validated
 * payloads (via schema* functions)
 *
 * @example
 *   import { Schema } from "effect"
 *   import { h, Start, Route } from "effect-start"
 *
 *   const todos = ["Learn Effect", "Build an app"]
 *   const routes = Route.map({
 *     "*": Route.use(
 *       Route.html(function* (_, next) {
 *         return h.html(h.head(h.title("Todos")), h.body(yield* next.html))
 *       }),
 *     ),
 *     "/": Route.get(Route.redirect("/todos")),
 *     "/todos": Route.make(
 *       Route.get(
 *         Route.html(function* () {
 *           return h.ul(todos.map((todo) => h.li(todo)))
 *         }),
 *       ),
 *       Route.post(
 *         Route.schemaBodyJson({ text: Schema.String }),
 *         Route.json(function* (ctx) {
 *           todos.push(ctx.body.text)
 *           return { count: todos.length }
 *         }),
 *       ),
 *     ),
 *   })
 *
 *   // later, provide routes manually or use FileRouter for file-based router.
 *   Start.pack(Route.layer(routes))
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Predicate from "effect/Predicate"
import type * as Types from "effect/Types"
import * as Development from "./Development.ts"
import * as Entity from "./Entity.ts"
import * as Html from "./Html.ts"
import * as RouteBody from "./internal/RouteBody.ts"
import * as RouteMap from "./internal/RouteMap.ts"
import type * as RouteMeta from "./internal/RouteMeta.ts"
import * as RouteMount from "./internal/RouteMount.ts"
import type * as Values from "./internal/Values.ts"

export const RouteItems: unique symbol = Symbol()
export const RouteDescriptor: unique symbol = Symbol()
export const RouteDescribes: unique symbol = Symbol()

// only for structural type matching
declare const RouteNeeds: unique symbol
declare const RouteShape: unique symbol

interface Variance<A, E, R> {
  readonly _A: Types.Covariant<A>
  readonly _E: Types.Covariant<E>
  readonly _R: Types.Covariant<R>
}

export const TypeId = "~effect-start/RouteSet" as const

/**
 * A list of routes. `Needs` is the handler context the set expects from the list it is placed in.
 * `Gives` and `Describes` are what it adds to the context of the sets that follow it.
 */
export type RouteSet<
  Needs = unknown,
  Gives = {},
  Describes = {},
  Items extends Route.Tuple = [],
> = RouteSet.Slot<Needs, readonly [Gives, Describes, Items]> &
  RouteSet.Data<Describes, Items> & {
    [TypeId]: typeof TypeId
  } & Iterable<Items[number]>

export namespace RouteSet {
  // Named so declaration files can refer to it: they cannot write out its symbol keys.
  export type Data<Describes, Items extends Route.Tuple> = {
    [RouteItems]: Items
    [RouteDescribes]: Describes
  }

  export type Shape = readonly [gives: unknown, describes: unknown, items: Route.Tuple]

  // what Route.make and the like read from a set placed in them
  export type Slot<Needs, S extends Shape> = {
    readonly [RouteNeeds]?: (context: Needs) => void
    readonly [RouteShape]: S
  }

  export type Proto = Iterable<Route<unknown, unknown, unknown, unknown, unknown>> & {
    [TypeId]: typeof TypeId
  }

  export type Any = RouteSet<never, unknown, unknown, Route.Tuple>

  export type Items<T> = T extends { [RouteItems]: infer I extends Route.Tuple } ? I : never
}

// A route is a set of itself, so it can be placed wherever a set is expected.
export interface Route<
  D = {},
  B = {},
  out A = unknown,
  out E = never,
  out R = never,
> extends RouteSet<unknown, B, {}, [Route<D, B, A, E, R>]> {
  readonly [RouteDescriptor]: D
  readonly [RouteMount.RouteTypeId]: Variance<A, E, R>
  readonly handler: Route.Handler<unknown, unknown, unknown, unknown>
}

export namespace Route {
  export type With<D> = Route<unknown, unknown, unknown, unknown, unknown> & {
    [RouteDescriptor]: D
  }

  export type Tuple = [...Array<Route<unknown, unknown, unknown, unknown, unknown>>]

  export type Handler<B, A, E, R> = (
    context: B,
    next: Entity.Entity<A, never>,
  ) => Effect.Effect<Entity.Entity<A>, E, R>

  /** Extracts only the bindings (B) from routes, excluding descriptors. */
  export type Bindings<T extends RouteSet.Any, M extends Tuple = RouteSet.Items<T>> = M extends [
    infer Head,
    ...infer Tail extends Tuple,
  ]
    ? Head extends Route<unknown, infer B, unknown, unknown, unknown>
      ? ShallowMerge<B, Bindings<T, Tail>>
      : Bindings<T, Tail>
    : {}

  /**
   * Extracts the full handler context from a RouteSet. Merges descriptors and bindings from all
   * routes, with later values taking precedence via ShallowMerge to avoid `never` from conflicting
   * literal types (e.g. `{ method: "*" } & { method: "GET" }`).
   */
  export type Context<T extends RouteSet.Any> = ExtractContext<RouteSet.Items<T>>

  type ExtractContext<M extends Tuple> = M extends [infer Head, ...infer Tail extends Tuple]
    ? Head extends Route<infer D, infer B, unknown, unknown, unknown>
      ? ShallowMerge<Omit<D, keyof B> & B, ExtractContext<Tail>>
      : ExtractContext<Tail>
    : {}
}

export const text = RouteBody.build<string, "text">({
  format: "text",
})

/**
 * Renders HTML builders or streams of fragments. Top-level strings are already HTML; use
 * `h.text(value)` for untrusted text. Layouts can embed `yield* next.html` and read the merged
 * document builders with `yield* next.meta`.
 */
export const html = RouteBody.build<Html.Element, string, "html">({
  format: "html",
  handle: (body) => (typeof body === "string" ? body : Html.text(body)),
})

export const json = RouteBody.build<Values.Json, "json">({
  format: "json",
})

export const bytes = RouteBody.build<Uint8Array, "bytes">({
  format: "bytes",
})

/**
 * Renders an arbitrary response. Prefer text/html/json/bytes since they handle content negotiation
 * and more friendly interace for each content type.
 */
export const handle = RouteBody.handle

export function redirect(
  url: string | URL,
  options?: { status?: 301 | 302 | 303 | 307 | 308 },
): Route<{ format: "*" }, {}, ""> {
  return RouteMount.fromHandler<{ format: "*" }, {}, "">(
    () =>
      Effect.succeed(
        Entity.make("", {
          status: options?.status ?? 302,
          headers: {
            location: url instanceof URL ? url.href : url,
          },
        }),
      ),
    { format: "*" },
  )
}

export { filter } from "./internal/RouteHook.ts"
export { link } from "./internal/RouteLink.ts"
export { make as map } from "./internal/RouteMap.ts"
export { type Meta, meta } from "./internal/RouteMeta.ts"
export {
  del,
  describe,
  get,
  head,
  make,
  options,
  patch,
  post,
  put,
  use,
} from "./internal/RouteMount.ts"
export {
  schemaBodyForm,
  schemaBodyJson,
  schemaBodyMultipart,
  schemaBodyUrlParams,
  schemaCookies,
  schemaError,
  schemaHeaders,
  schemaPathParams,
  schemaSearchParams,
  schemaSuccess,
} from "./internal/RouteSchema.ts"
export { ws } from "./internal/RouteSocket.ts"
export { sse } from "./internal/RouteSse.ts"

export class Routes extends Context.Service<Routes, RouteMap.RouteMap>()("effect-start/Routes") {}

export function layer<const Input extends RouteMap.RouteMapInput>(
  routes: Input,
): Layer.Layer<Routes, never, RouteMap.Context<Input>> {
  return Layer.sync(Routes, () => RouteMap.make(routes)) as Layer.Layer<
    Routes,
    never,
    RouteMap.Context<Input>
  >
}

export function layerMerge<const Input extends RouteMap.RouteMapInput>(
  routes: Input,
): Layer.Layer<Routes, never, RouteMap.Context<Input>> {
  return Layer.effect(
    Routes,
    Effect.gen(function* () {
      const existing = Option.getOrUndefined(yield* Effect.serviceOption(Routes))
      const map = RouteMap.make(routes)
      if (!existing) return map
      return RouteMap.merge(existing, map)
    }),
  ) as Layer.Layer<Routes, never, RouteMap.Context<Input>>
}

/** Continues the route chain in development and returns 404 otherwise. */
export function devOnly() {
  return RouteMount.fromHandler<{ dev: true }, { dev: true }, unknown>(
    (_context, next) =>
      Effect.flatMap(Development.option, (developmentOption) =>
        Option.isSome(developmentOption) ? next : Effect.succeed(Entity.make("", { status: 404 })),
      ),
    { dev: true },
  )
}

export function lazy<T extends RouteSet.Any>(
  load: () => Promise<{ default: T }>,
): Effect.Effect<T, never, never> {
  let cached: T | undefined
  return Effect.suspend(() => {
    if (cached !== undefined) {
      return Effect.succeed(cached)
    }
    return Effect.promise(load).pipe(
      Effect.map((mod) => {
        cached = mod.default
        return cached
      }),
    )
  })
}

const Proto: RouteSet.Proto = {
  [TypeId]: TypeId,
  *[Symbol.iterator](this: RouteSet.Any) {
    yield* items(this)
  },
}

export function isRouteSet(input: unknown): input is RouteSet.Any {
  return Predicate.hasProperty(input, TypeId)
}

export function isRoute(input: unknown): input is Route {
  return isRouteSet(input) && Predicate.hasProperty(input, "handler")
}

export function set<I extends Route.Tuple = [], D = {}, G = {}>(
  items: I = [] as unknown as I,
  describes: D = {} as D,
): RouteSet<unknown, G, D, I> {
  return Object.assign(Object.create(Proto), {
    [RouteItems]: items,
    [RouteDescribes]: describes,
  }) as RouteSet<unknown, G, D, I>
}

export const empty = set()

export function items<T extends { [RouteItems]: Route.Tuple }>(self: T): T[typeof RouteItems] {
  return self[RouteItems]
}

export function descriptor<T extends { readonly [RouteDescriptor]: unknown }>(
  self: T,
): T[typeof RouteDescriptor]
export function descriptor<E>(self: { readonly [RouteDescriptor]: unknown }): E
export function descriptor<T extends { readonly [RouteDescriptor]: unknown }>(
  self: Iterable<T>,
): Array<T[typeof RouteDescriptor]>
export function descriptor(
  self: { readonly [RouteDescriptor]: unknown } | Iterable<{ readonly [RouteDescriptor]: unknown }>,
): unknown {
  if (RouteDescriptor in self) {
    return self[RouteDescriptor]
  }
  return [...self].map((r) => r[RouteDescriptor])
}

// Shallow merge two object types.
// For overlapping keys, intersect the values.
type ShallowMerge<A, B> = Omit<A, keyof B> & {
  [K in keyof B]: K extends keyof A ? A[K] & B[K] : B[K]
}

/**
 * Phantom marker for services that are provided automatically. Routes may declare them as
 * requirements, but they are stripped from the R since they are provided by default when handling.
 */
export declare const IntrinsicService: unique symbol

export class Request extends Context.Service<Request, globalThis.Request>()(
  "effect-start/Route/Request",
) {
  declare readonly [IntrinsicService]: never
}

/** Context shared across handlers per request. */
export const RouteContext = Context.Reference("effect-start/RouteContext", {
  defaultValue: (): { context: Record<string, unknown>; meta?: RouteMeta.Collection } => ({
    context: Object.freeze({}) as Record<string, unknown>,
  }),
})
