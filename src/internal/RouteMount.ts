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
  descriptor: D = {} as D,
): Route.Route<D, B, A, E, R> {
  const route = Object.assign(Route.set<[Route.Route<D, B, A, E, R>], {}, B>(), {
    [RouteTypeId]: routeVariance,
    [Route.RouteDescriptor]: descriptor,
    handler,
  }) as Route.Route<D, B, A, E, R>

  Route.items(route).push(route)
  return route
}

// Combines route sets into one. Each set applies to the ones that follow it.
export const make = combinator({}, false)

// Like make, for routes that run on every method. Goes before the method routes it applies to.
export const use = combinator({ method: "*" }, false)

// A method keeps what its sets provide and describe to itself: they only run for that method.
export const get = combinator({ method: "GET" }, true)
export const post = combinator({ method: "POST" }, true)
export const put = combinator({ method: "PUT" }, true)
export const del = combinator({ method: "DELETE" }, true)
export const patch = combinator({ method: "PATCH" }, true)
export const head = combinator({ method: "HEAD" }, true)
export const options = combinator({ method: "OPTIONS" }, true)

/**
 * Adds static metadata to the routes that follow it in the same list, and to the context of their
 * handlers. The method is set by `Route.get` and friends.
 */
export function describe<const X extends object>(
  extra: X & { method?: never },
): Route.RouteSet<unknown, {}, { -readonly [K in keyof X]: X[K] }, []> {
  return Route.set([], { ...extra })
}

function combinator<const Own extends object, Sealed extends boolean>(
  own: Own,
  sealed: Sealed,
): Combinator<Types.Mutable<Own>, Sealed> {
  return ((...children: Array<Route.RouteSet.Any>) => {
    const routes: Route.Route.Tuple = []
    let described: Record<string, unknown> = {}
    for (const child of children) {
      if (!Route.isRouteSet(child)) throw new TypeError("Expected a route set")
      const scope: Record<string, unknown> = { ...own, ...described }
      for (const route of child) {
        const descriptor: Record<string, unknown> = {
          ...scope,
          ...(Route.descriptor(route) as object),
        }
        // a wildcard yields to a specific value of the enclosing scope
        for (const key in descriptor) {
          if (descriptor[key] === "*" && key in scope) descriptor[key] = scope[key]
        }
        routes.push(fromHandler(route.handler, descriptor))
      }
      described = { ...described, ...(child[Route.RouteDescribes] as object) }
    }
    return Route.set(routes, sealed ? {} : described)
  }) as Combinator<Types.Mutable<Own>, Sealed>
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

/**
 * The handler context a set is given by the list it is placed in. Nothing is given when there is no
 * surrounding list (`never`) or an untyped one (`any`).
 */
export type Given<N> = 0 extends 1 & N ? unknown : [N] extends [never] ? unknown : N

type Shape = Route.RouteSet.Shape

type Shapes = ReadonlyArray<Shape>

type Merge<A, B> = Omit<A, keyof B> & B

// a wildcard yields to a specific value of the enclosing scope
type Scoped<Outer, Own> = Omit<Outer, keyof Own> & {
  [K in keyof Own]: Own[K] extends "*" ? (K extends keyof Outer ? Outer[K] : Own[K]) : Own[K]
}

// The context of a set: what the list is given, then what each set before it provides and describes.
type Context<N, Own, Prev extends Shapes, Acc = Scoped<Given<N>, Own>> = Prev extends readonly [
  infer Head extends Shape,
  ...infer Tail extends Shapes,
]
  ? Context<N, Own, Tail, Merge<Acc, Head[1]> & Head[0]>
  : Acc

type MethodRoute = Route.Route.With<{ method: Http.Method }>

type HasMethodRoute<Prev extends Shapes> = Prev extends readonly [
  infer Head extends Shape,
  ...infer Tail extends Shapes,
]
  ? Extract<Head[2][number], MethodRoute> extends never
    ? HasMethodRoute<Tail>
    : true
  : false

// Routes that run on every method have to come before the method routes they apply to.
type InOrder<Prev extends Shapes> =
  HasMethodRoute<Prev> extends true ? { [Route.RouteItems]: Array<MethodRoute> } : unknown

// NoInfer keeps the context flowing down only: a set that needs nothing would widen it for the rest.
type Child<N, Own, Prev extends Shapes, S extends Shape> = Route.RouteSet.Slot<
  NoInfer<Context<N, Own, Prev>>,
  S
> &
  InOrder<Prev>

type Stamp<Scope, I extends Route.Route.Tuple> = {
  [K in keyof I]: I[K] extends Route.Route<infer D, infer B, infer A, infer E, infer R>
    ? Route.Route<Types.Simplify<Scoped<Scope, D>>, B, A, E, R>
    : never
}

type Items<Scope, C extends Shapes, Out extends Route.Route.Tuple = []> = C extends readonly [
  infer Head extends Shape,
  ...infer Tail extends Shapes,
]
  ? Items<Merge<Scope, Head[1]>, Tail, [...Out, ...Stamp<Scope, Head[2]>]>
  : Out

type Gives<C extends Shapes, Acc = {}> = C extends readonly [
  infer Head extends Shape,
  ...infer Tail extends Shapes,
]
  ? Gives<Tail, Acc & Head[0]>
  : Acc

type Describes<C extends Shapes, Acc = {}> = C extends readonly [
  infer Head extends Shape,
  ...infer Tail extends Shapes,
]
  ? Describes<Tail, Merge<Acc, Head[1]>>
  : Acc

type Result<N, Own, Sealed extends boolean, C extends Shapes> = Route.RouteSet<
  N,
  Sealed extends true ? {} : Types.Simplify<Gives<C>>,
  Sealed extends true ? {} : Types.Simplify<Describes<C>>,
  Items<Own, C>
>

interface Combinator<Own, Sealed extends boolean> {
  (): Result<unknown, Own, Sealed, []>

  <A extends Shape, N = unknown>(a: Child<N, Own, [], A>): Result<N, Own, Sealed, [A]>

  <A extends Shape, B extends Shape, N = unknown>(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
  ): Result<N, Own, Sealed, [A, B]>

  <A extends Shape, B extends Shape, C extends Shape, N = unknown>(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
  ): Result<N, Own, Sealed, [A, B, C]>

  <A extends Shape, B extends Shape, C extends Shape, D extends Shape, N = unknown>(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
  ): Result<N, Own, Sealed, [A, B, C, D]>

  <
    A extends Shape,
    B extends Shape,
    C extends Shape,
    D extends Shape,
    E extends Shape,
    N = unknown,
  >(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
    e: Child<N, Own, [A, B, C, D], E>,
  ): Result<N, Own, Sealed, [A, B, C, D, E]>

  <
    A extends Shape,
    B extends Shape,
    C extends Shape,
    D extends Shape,
    E extends Shape,
    F extends Shape,
    N = unknown,
  >(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
    e: Child<N, Own, [A, B, C, D], E>,
    f: Child<N, Own, [A, B, C, D, E], F>,
  ): Result<N, Own, Sealed, [A, B, C, D, E, F]>

  <
    A extends Shape,
    B extends Shape,
    C extends Shape,
    D extends Shape,
    E extends Shape,
    F extends Shape,
    G extends Shape,
    N = unknown,
  >(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
    e: Child<N, Own, [A, B, C, D], E>,
    f: Child<N, Own, [A, B, C, D, E], F>,
    g: Child<N, Own, [A, B, C, D, E, F], G>,
  ): Result<N, Own, Sealed, [A, B, C, D, E, F, G]>

  <
    A extends Shape,
    B extends Shape,
    C extends Shape,
    D extends Shape,
    E extends Shape,
    F extends Shape,
    G extends Shape,
    H extends Shape,
    N = unknown,
  >(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
    e: Child<N, Own, [A, B, C, D], E>,
    f: Child<N, Own, [A, B, C, D, E], F>,
    g: Child<N, Own, [A, B, C, D, E, F], G>,
    h: Child<N, Own, [A, B, C, D, E, F, G], H>,
  ): Result<N, Own, Sealed, [A, B, C, D, E, F, G, H]>

  <
    A extends Shape,
    B extends Shape,
    C extends Shape,
    D extends Shape,
    E extends Shape,
    F extends Shape,
    G extends Shape,
    H extends Shape,
    I extends Shape,
    N = unknown,
  >(
    a: Child<N, Own, [], A>,
    b: Child<N, Own, [A], B>,
    c: Child<N, Own, [A, B], C>,
    d: Child<N, Own, [A, B, C], D>,
    e: Child<N, Own, [A, B, C, D], E>,
    f: Child<N, Own, [A, B, C, D, E], F>,
    g: Child<N, Own, [A, B, C, D, E, F], G>,
    h: Child<N, Own, [A, B, C, D, E, F, G], H>,
    i: Child<N, Own, [A, B, C, D, E, F, G, H], I>,
  ): Result<N, Own, Sealed, [A, B, C, D, E, F, G, H, I]>
}
