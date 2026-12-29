import * as Effect from "effect/Effect"
import { Head, View } from "effect/ui"
import { HtmlHead } from "effect/ui/html"
import * as Entity from "../Entity.ts"
import * as Html from "../Html.ts"
import * as Route from "../Route.ts"
import * as RouteHook from "./RouteHook.ts"
import * as RouteMount from "./RouteMount.ts"

export interface Meta {
  readonly title?: string
  readonly titleTemplate?: (title: string) => string
  readonly html?: Html.Builder<"html">
  readonly head?: Html.Builder<"head">
  readonly body?: Html.Builder<"body">
}

export interface Resolved {
  readonly title: string | undefined
  readonly html: Html.Builder<"html">
  readonly head: Html.Builder<"head">
  readonly body: Html.Builder<"body">
}

type MetaRoute<N, E, R> = Route.RouteSet<N, {}, {}, [Route.Route<{}, {}, unknown, E, R>]>

/**
 * Contributes to the document read by HTML layouts with `yield* next.meta`. `html` and `body`
 * supply attributes only. A template wraps descendant titles, not its own.
 */
export function meta<Y extends Effect.Effect<unknown, unknown, unknown> = never, N = unknown>(
  input: (context: RouteMount.Given<N>) => Meta | Generator<Y, Meta, never>,
): MetaRoute<N, Effect.Error<Y>, Effect.Services<Y>>
export function meta<E = never, R = never, N = unknown>(
  input: RouteHook.Input<RouteMount.Given<N>, Meta, E, R>,
): MetaRoute<N, E, R>
export function meta<E, R, N>(
  input: RouteHook.Input<RouteMount.Given<N>, Meta, E, R>,
): MetaRoute<N, E, R> {
  const read = RouteHook.normalize(input)
  return RouteMount.fromHandler<{}, {}, unknown, E, R>((ctx, next) =>
    Effect.gen(function* () {
      const ref = yield* Route.RouteContext
      if (ref.meta) ref.meta.layers.push(yield* read(ctx as RouteMount.Given<N>))
      return yield* next
    }),
  )
}

export class Collection {
  readonly layers: Array<Meta> = []
  private resolved?: Resolved

  next(run: Effect.Effect<Entity.Entity<unknown>, unknown, unknown>) {
    // Both accessors advance the same lazy route chain, but only .html reads the body.
    return Effect.map(Effect.cached(run), (result) =>
      Object.assign(Entity.effect(result), {
        meta: Effect.map(result, () => (this.resolved ??= merge(this.layers))),
      }),
    )
  }
}

function identity(node: View.Node<never>): string | undefined {
  if (node._tag !== "Element") return
  const key = node.elementKey
  const attrs = node.attrs
  switch (node.tag.toLowerCase()) {
    case "title":
      throw new TypeError("Use Route.meta({ title }) instead of h.title() in head")
    case "meta":
      if (attrs.charset !== undefined) return "meta charset"
      if (attrs.name !== undefined || attrs.property !== undefined) {
        const field = attrs.name !== undefined ? { name: attrs.name } : { property: attrs.property }
        return HtmlHead.identity(HtmlHead.meta({ ...field, content: attrs.content, key }))
      }
      break
    case "link":
      if (attrs.rel !== undefined && attrs.href !== undefined)
        return HtmlHead.identity(HtmlHead.link({ rel: attrs.rel, href: attrs.href, key }))
  }
  return key === undefined ? undefined : `${node.tag} key:${key}`
}

function merge(layers: ReadonlyArray<Meta>): Resolved {
  const attrs: Record<"html" | "head" | "body", Record<string, string>> = {
    html: {},
    head: {},
    body: {},
  }
  const children = new Map<string | number, View.Node<never>>()
  for (const layer of layers) {
    for (const tag of ["html", "head", "body"] as const) {
      const builder = layer[tag]
      if (!builder) continue
      const node = View.toNode(builder)
      if (node._tag !== "Element" || node.tag !== tag)
        throw new TypeError(`Expected h.${tag} in Route.meta`)
      if (Object.keys(node.props).length || (tag !== "head" && node.children.length))
        throw new TypeError(`Use attributes on h.${tag} and put page content in Route.html`)
      const previous = attrs[tag]
      const current = { ...previous, ...node.attrs }
      if (previous.class && node.attrs.class !== undefined) {
        const tokens = `${previous.class} ${node.attrs.class}`.trim().split(/\s+/)
        current.class = [...new Set(tokens)].join(" ")
      }
      attrs[tag] = current
      for (const child of node.children) children.set(identity(child) ?? children.size, child)
    }
  }
  let title: string | undefined
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    const entries: Array<Head.Entry> = []
    if (layer.title !== undefined) entries.push(Head.title(layer.title))
    if (layer.titleTemplate) entries.push(Head.titleTemplate(layer.titleTemplate))
    title = Head.resolveTitle({ entries }, title)
  }
  const charset = children.get("meta charset")
  children.delete("meta charset")
  return {
    title,
    html: Html.h.html.attrs(attrs.html),
    head: Html.h.head
      .attrs(attrs.head)
      .children(charset, title !== undefined && Html.h.title(title), ...children.values()),
    body: Html.h.body.attrs(attrs.body),
  }
}
