import * as Function from "effect/Function"
import type * as Types from "effect/Types"
import * as Route from "../Route.ts"
import type * as Http from "./Http.ts"
import type * as PathPattern from "./PathPattern.ts"
import type * as RouteBody from "./RouteBody.ts"

export const RouteTypeId = "~effect-start/Route" as const

const routeVariance = {
  _A: Function.identity,
  _E: Function.identity,
  _R: Function.identity,
}

export function fromHandler<D, B, A, E = never, R = never>(
  handler: Route.Route.Handler<B & D, A, E, R>,
  descriptor?: D,
): Route.Route<D, B, A, E, R> {
  const route = Object.assign(Route.set<D, B, [Route.Route<D, B, A, E, R>]>(), {
    [RouteTypeId]: routeVariance,
    [Route.RouteDescriptor]: descriptor,
    handler,
  }) as Route.Route<D, B, A, E, R>

  Route.items(route).push(route)
  return route
}

export const use = makeMethodDescriber("*")
export const get = makeMethodDescriber("GET")
export const post = makeMethodDescriber("POST")
export const put = makeMethodDescriber("PUT")
export const del = makeMethodDescriber("DELETE")
export const patch = makeMethodDescriber("PATCH")
export const head = makeMethodDescriber("HEAD")
export const options = makeMethodDescriber("OPTIONS")

/**
 * Builds a route set from mounted routes or from a descriptor followed by route operations. Place
 * wildcard middleware before method-specific routes.
 */
export function make(): Route.RouteSet
export function make<A extends RouteTuple>(a: Stage<{}, A>): Route.RouteSet<{}, {}, A>
export function make<A extends RouteTuple, B extends RouteTuple>(
  a: Stage<{}, A>,
  b: Next<A, B>,
): Route.RouteSet<{}, {}, [...A, ...B]>
export function make<A extends RouteTuple, B extends RouteTuple, C extends RouteTuple>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
  E extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
  e: Next<[...A, ...B, ...C, ...D], E>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D, ...E]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
  E extends RouteTuple,
  F extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
  e: Next<[...A, ...B, ...C, ...D], E>,
  f: Next<[...A, ...B, ...C, ...D, ...E], F>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D, ...E, ...F]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
  E extends RouteTuple,
  F extends RouteTuple,
  G extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
  e: Next<[...A, ...B, ...C, ...D], E>,
  f: Next<[...A, ...B, ...C, ...D, ...E], F>,
  g: Next<[...A, ...B, ...C, ...D, ...E, ...F], G>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D, ...E, ...F, ...G]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
  E extends RouteTuple,
  F extends RouteTuple,
  G extends RouteTuple,
  H extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
  e: Next<[...A, ...B, ...C, ...D], E>,
  f: Next<[...A, ...B, ...C, ...D, ...E], F>,
  g: Next<[...A, ...B, ...C, ...D, ...E, ...F], G>,
  h: Next<[...A, ...B, ...C, ...D, ...E, ...F, ...G], H>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D, ...E, ...F, ...G, ...H]>
export function make<
  A extends RouteTuple,
  B extends RouteTuple,
  C extends RouteTuple,
  D extends RouteTuple,
  E extends RouteTuple,
  F extends RouteTuple,
  G extends RouteTuple,
  H extends RouteTuple,
  I extends RouteTuple,
>(
  a: Stage<{}, A>,
  b: Next<A, B>,
  c: Next<[...A, ...B], C>,
  d: Next<[...A, ...B, ...C], D>,
  e: Next<[...A, ...B, ...C, ...D], E>,
  f: Next<[...A, ...B, ...C, ...D, ...E], F>,
  g: Next<[...A, ...B, ...C, ...D, ...E, ...F], G>,
  h: Next<[...A, ...B, ...C, ...D, ...E, ...F, ...G], H>,
  i: Next<[...A, ...B, ...C, ...D, ...E, ...F, ...G, ...H], I>,
): Route.RouteSet<{}, {}, [...A, ...B, ...C, ...D, ...E, ...F, ...G, ...H, ...I]>
export function make<
  Descriptor extends {},
  A extends AnySet,
  B extends AnySet = A,
  C extends AnySet = B,
  D extends AnySet = C,
  E extends AnySet = D,
  F extends AnySet = E,
  G extends AnySet = F,
  H extends AnySet = G,
  I extends AnySet = H,
>(
  description: Route.RouteSet<Descriptor>,
  ab: (a: Route.RouteSet<NoInfer<Descriptor>>) => A,
  bc?: (b: A) => B,
  cd?: (c: B) => C,
  de?: (d: C) => D,
  ef?: (e: D) => E,
  fg?: (f: E) => F,
  gh?: (g: F) => G,
  hi?: (h: G) => H,
  ij?: (i: H) => I,
): Route.RouteSet<
  Route.RouteSet.Descriptor<I>,
  {},
  DescribeItems<Route.RouteSet.Descriptor<I>, Route.RouteSet.Items<I>>
>
export function make(...parts: Array<unknown>): AnySet {
  const description = parts[0]
  if (Route.isRouteSet(description) && typeof parts[1] === "function") {
    const result = parts.slice(1).reduce<AnySet>((self, operation) => {
      if (operation === undefined) return self
      if (typeof operation !== "function") throw new TypeError("Expected a route operation")
      return operation(self)
    }, description)
    const descriptor = Route.descriptor(result) as object
    return Route.set(describeItems(result, descriptor), descriptor)
  }

  return Route.set(
    parts.flatMap((part) => {
      if (!Route.isRouteSet(part)) throw new TypeError("Expected a route set")
      return Route.items(part)
    }),
  )
}

function makeMethodDescriber<M extends RouteMount.Method>(method: M): Describer<M> {
  function describeMethod(...fs: Array<(self: AnySet) => AnySet>): Route.RouteSet.Any {
    const result = fs.reduce<AnySet>((self, f) => f(self), Route.set([], { method }))
    return Route.set(describeItems(result, { method }))
  }
  return describeMethod as Describer<M>
}

function describeItems(routes: AnySet, descriptor: object): RouteTuple {
  return Route.items(routes).map((item) =>
    fromHandler(item.handler, { ...descriptor, ...(Route.descriptor(item) as object) }),
  )
}

export type MountedRoute = Route.Route<
  {
    method: RouteMount.Method
    path: PathPattern.PathPattern
    format?: RouteBody.Format
  },
  {},
  unknown,
  unknown,
  unknown
>

export namespace RouteMount {
  export type Method = "*" | Http.Method
}

type RouteTuple = Route.Route.Tuple

type EmptySet<M extends RouteMount.Method, B> = Route.RouteSet<{ method: M }, B, []>

// Carries the preceding middleware bindings into each method handler through contextual typing.
declare const MountBindings: unique symbol

export interface Stage<B, I extends RouteTuple> extends Route.RouteSet<{}, {}, I> {
  readonly [MountBindings]?: (bindings: B) => void
}

type Next<P extends RouteTuple, I extends RouteTuple> = Stage<
  Types.Simplify<WildcardBindings<P>>,
  I
> &
  (Extract<P[number], Route.Route.With<{ method: Http.Method }>> extends never
    ? unknown
    : Route.RouteSet<{}, {}, Array<Route.Route.With<{ method: Http.Method }>>>)

type WildcardBindingsItem<T> =
  T extends Route.Route<{ method: "*" }, infer B, unknown, unknown, unknown> ? B : {}

type UnionToIntersection<U> = (U extends unknown ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never

type WildcardBindings<I extends RouteTuple> = UnionToIntersection<
  {
    [K in keyof I]: WildcardBindingsItem<I[K]>
  }[number]
>

type DescribeItems<D, I extends RouteTuple> = {
  [K in keyof I]: I[K] extends Route.Route<infer RD, infer B, infer A, infer E, infer R>
    ? Route.Route<Types.Simplify<Omit<D, keyof RD> & RD> & {}, B, A, E, R>
    : never
}

type AnySet = Route.RouteSet<unknown, unknown, RouteTuple>

interface Describer<M extends RouteMount.Method> {
  <A extends AnySet, Bindings extends {} = {}>(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<A>>>

  <A extends AnySet, B extends AnySet, Bindings extends {} = {}>(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<B>>>

  <A extends AnySet, B extends AnySet, C extends AnySet, Bindings extends {} = {}>(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<C>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<D>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    E extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
    ef: (e: D) => E,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<E>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    E extends AnySet,
    F extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
    ef: (e: D) => E,
    fg: (f: E) => F,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<F>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    E extends AnySet,
    F extends AnySet,
    G extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
    ef: (e: D) => E,
    fg: (f: E) => F,
    gh: (g: F) => G,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<G>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    E extends AnySet,
    F extends AnySet,
    G extends AnySet,
    H extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
    ef: (e: D) => E,
    fg: (f: E) => F,
    gh: (g: F) => G,
    hi: (h: G) => H,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<H>>>

  <
    A extends AnySet,
    B extends AnySet,
    C extends AnySet,
    D extends AnySet,
    E extends AnySet,
    F extends AnySet,
    G extends AnySet,
    H extends AnySet,
    I extends AnySet,
    Bindings extends {} = {},
  >(
    ab: (a: EmptySet<M, NoInfer<Bindings>>) => A,
    bc: (b: A) => B,
    cd: (c: B) => C,
    de: (d: C) => D,
    ef: (e: D) => E,
    fg: (f: E) => F,
    gh: (g: F) => G,
    hi: (h: G) => H,
    ij: (i: H) => I,
  ): Stage<Bindings, DescribeItems<{ method: M }, Route.RouteSet.Items<I>>>
}
