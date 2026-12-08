import type * as HttpRouter from "effect/http/HttpRouter"
import * as Route from "../Route.ts"
import * as PathPattern from "./PathPattern.ts"
import * as RouteMount from "./RouteMount.ts"

type MethodRoute = Route.Route.With<{ method: string }>

const LayerKey = "*"

/**
 * Map routes to its path. Under a wildcard path ("*"), the routes are layer routes which are
 * applied to all routes underneath it, similar to how middlewares work.
 */
export type RouteMapInput = {
  [LayerKey]?: Iterable<Route.Route.With<{ method: "*" }>>
} & {
  [path: PathPattern.PathPattern]: Iterable<MethodRoute> | RouteMapInput
}

export type RouteMap = {
  [path: PathPattern.PathPattern]: Array<MethodRoute>
}

export type Provided =
  { readonly [Route.IntrinsicService]?: unknown } | HttpRouter.Provided | HttpRouter.HttpRouter

/**
 * Extracts the union of `R` requirements from every route reachable in a {@link RouteMapInput} or
 * {@link RouteMap}, including layer routes (`*`) and nested inputs. Excludes intrinsic and
 * HttpRouter services supplied by the request runtime.
 */
export type Context<T> =
  T extends Iterable<infer Item>
    ? Item extends Route.Route<unknown, unknown, unknown, unknown, infer R>
      ? Exclude<R, Provided>
      : never
    : T extends object
      ? { [K in keyof T]-?: Context<T[K]> }[keyof T]
      : never

type PrefixKeys<T, Prefix extends string> = {
  [K in keyof T as K extends string ? `${Prefix}${K}` : never]: T[K]
}

type InferItems<T> = T extends { [Route.RouteItems]: infer M extends Route.Route.Tuple }
  ? M
  : T extends Route.Route.Tuple
    ? T
    : []

type LayerItems<T extends RouteMapInput> = "*" extends keyof T ? InferItems<T["*"]> : []

type IsLeaf<T> = T extends Iterable<unknown> ? true : false

type FlattenRouteMap<T extends RouteMapInput> = string extends keyof T
  ? RouteMap
  : {
      [K in Exclude<keyof T, "*"> as IsLeaf<T[K]> extends true ? K : never]: [
        ...LayerItems<T>,
        ...InferItems<T[K]>,
      ]
    } & UnionToIntersection<FlattenNested<T, Exclude<keyof T, "*">, LayerItems<T>>>

type FlattenNested<T, K, L extends Route.Route.Tuple> = K extends keyof T
  ? IsLeaf<T[K]> extends true
    ? {}
    : T[K] extends RouteMapInput
      ? PrefixKeys<PrependLayers<FlattenRouteMap<T[K]>, L>, K & string>
      : {}
  : {}

type PrependLayers<T extends RouteMap, L extends Route.Route.Tuple> = {
  [K in keyof T]: T[K] extends Route.Route.Tuple ? [...L, ...T[K]] : never
}

type UnionToIntersection<U> = (U extends unknown ? (x: U) => void : never) extends (
  x: infer I,
) => void
  ? I
  : never

export function make<const Input extends RouteMapInput>(input: Input): FlattenRouteMap<Input> {
  const merged: RouteMap = {}
  flatten(input, "", [], merged)
  return sortRoutes(merged) as FlattenRouteMap<Input>
}

function flatten(
  map: RouteMapInput,
  prefix: string,
  parentLayers: Array<MethodRoute>,
  out: RouteMap,
): void {
  const layers = [...parentLayers, ...((map[LayerKey] ?? []) as Iterable<MethodRoute>)]

  for (const key of Object.keys(map)) {
    if (key === LayerKey) continue
    const path = key as PathPattern.PathPattern
    const entry = map[path]
    const fullPath = `${prefix}${path}` as PathPattern.PathPattern
    const validation = PathPattern.validate(fullPath)
    if (!validation.ok) throw new TypeError(validation.error)

    if (Symbol.iterator in (entry as object)) {
      out[fullPath] = [...layers, ...(entry as Iterable<MethodRoute>)]
    } else {
      flatten(entry as RouteMapInput, fullPath, layers, out)
    }
  }
}

export function* walk(map: RouteMap): Generator<RouteMount.MountedRoute> {
  for (const path of Object.keys(map) as Array<PathPattern.PathPattern>) {
    yield* flattenRoutes(path, map[path] as Array<MethodRoute>)
  }
}

/**
 * Merges two route maps. Overlapping paths concatenate their routes rather so routes under same
 * path are merged, too.
 */
export function merge(a: RouteMap, b: RouteMap): RouteMap {
  const combined: RouteMap = { ...a }
  for (const [path, items] of Object.entries(b)) {
    const key = path as PathPattern.PathPattern
    combined[key] = combined[key] ? [...combined[key], ...items] : items
  }
  return sortRoutes(combined)
}

function sortRoutes(input: RouteMap): RouteMap {
  const keys = Object.keys(input).sort(PathPattern.compare)
  const sorted: RouteMap = {}
  for (const key of keys) {
    sorted[key as PathPattern.PathPattern] = input[key as PathPattern.PathPattern]
  }
  return sorted
}

function* flattenRoutes(
  path: PathPattern.PathPattern,
  routes: Iterable<MethodRoute>,
): Generator<RouteMount.MountedRoute> {
  for (const route of routes) {
    const descriptor = {
      ...route[Route.RouteDescriptor],
      path,
    }
    yield RouteMount.fromHandler(route.handler, descriptor) as RouteMount.MountedRoute
  }
}
