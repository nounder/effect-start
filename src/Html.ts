import type * as Pipeable from "effect/Pipeable"
import { View } from "effect/ui"
import { Html as Ui } from "effect/ui/html"
import type * as HtmlAttributes from "./internal/HtmlAttributes.ts"

/** A server-renderable fragment. Strings in a tree are text, not markup. */
export type Element =
  | View.Content<never>
  | TrustedHtml
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ReadonlyArray<Element>

/** HTML attributes for a tag, including element-specific Cell and Datastar bindings. */
export type Attributes<Tag extends string> = HtmlAttributes.Dom.Tags[Tag extends "svgText"
  ? "text"
  : Tag]

type Script = (e: { window: Window & typeof globalThis; target: HTMLScriptElement }) => void
type Child<Tag> = Tag extends "script" ? Element | Script : Element
type Property = { value: string; checked: boolean; selected: boolean; open: boolean }
type VoidTag = Ui.VoidTag | (typeof empty)[number]

/** Only methods meaningful without mounting a component or running a browser host. */
export type Builder<Tag extends string> = View.BuilderRef<never> &
  Pipeable.Pipeable & {
    readonly "~Tag"?: Tag
    id(id: string): Builder<Tag>
    key(key: string): Builder<Tag>
    class(...tokens: ReadonlyArray<Ui.ClassToken>): Builder<Tag>
    style(style: Ui.Style): Builder<Tag>
    attr<K extends string>(
      name: K,
      value:
        | Ui.Attributes[K]
        | (K extends keyof Attributes<Tag> ? Attributes<Tag>[K] : number | boolean),
    ): Builder<Tag>
    attrs(attributes: Attributes<Tag>): Builder<Tag>
    attrs(attributes: Ui.Attributes): Builder<Tag>
    prop<K extends keyof Property>(name: K, value: Property[K]): Builder<Tag>
    props(properties: Partial<Property>): Builder<Tag>
    disabled(disabled: boolean): Builder<Tag>
  } & (Tag extends VoidTag
    ? {}
    : { children(...children: ReadonlyArray<Child<Tag>>): Builder<Tag> }) &
  (Tag extends "input" | "textarea" | "select" ? { value(value: string): Builder<Tag> } : {}) &
  (Tag extends "input" ? { checked(checked: boolean): Builder<Tag> } : {}) &
  (Tag extends "option" ? { selected(selected: boolean): Builder<Tag> } : {}) &
  (Tag extends "details" | "dialog" ? { open(open: boolean): Builder<Tag> } : {})

// Effect's vocabulary describes the contents of a page. A route can also own its document.
const containers = [
  "html",
  "head",
  "body",
  "title",
  "script",
  "style",
  "noscript",
  "template",
  "object",
] as const
const empty = ["area", "base", "embed", "link", "meta", "param"] as const
type Tag = keyof Ui.Tags<never> | (typeof containers)[number] | (typeof empty)[number]
type Tags = {
  readonly [K in Tag]: Builder<K> &
    (K extends VoidTag ? {} : (...children: ReadonlyArray<Child<K>>) => Builder<K>)
} & {
  readonly text: typeof View.text
  el<Tag extends string>(tag: Tag, ...children: ReadonlyArray<Child<Tag>>): Builder<Tag>
}

// Keep Effect's actual roots (including their callable shorthand). Only the type
// narrows the methods and extends the attribute and child values for server rendering.
const tags = { ...Ui.tags }
for (const name of containers) tags[name] = View.shorthand(new Ui.Element(name))
for (const name of empty) tags[name] = new Ui.VoidElement(name)

/** Effect UI builders for HTML responses. No component, hydration state or browser runtime. */
export const h: Tags = {
  ...tags,
  text: View.text,
  el(tag: string, ...children: ReadonlyArray<View.Input<never>>) {
    return new Ui.Element(tag).children(...children)
  },
} as unknown as Tags

const emptyTags = new Set<string>([...Ui.voidTags.filter((tag) => tag !== "textarea"), ...empty])

const nativeEscape = typeof Bun !== "undefined" ? Bun.escapeHTML : undefined
const esc = (value: unknown) => {
  const text = String(value)
  // Bun uses &#x27; for apostrophes; keep our existing &#39; output.
  if (nativeEscape && !text.includes("'")) return nativeEscape(text)
  return text.replace(/[&<>"']/g, (c) => `&${map[c]};`)
}
const escSQ = (str: unknown) => String(str).replace(/[&<>']/g, (s) => `&${map[s]};`)
const map: Record<string, string> = {
  "&": "amp",
  "<": "lt",
  ">": "gt",
  '"': "quot",
  "'": "#39",
}

const escapeRawText = (text: string) => text.replaceAll("</", "<\\/")

const serializeObjectProperty = (value: unknown): string | undefined => {
  if (value === undefined) return undefined
  if (typeof value === "function") return value.toString()
  if (Array.isArray(value)) {
    return `[${value.map((item) => serializeObjectProperty(item) ?? "null").join(",")}]`
  }
  if (value && typeof value === "object") {
    const props = Object.entries(value)
      .flatMap(([key, prop]) => {
        const serialized = serializeObjectProperty(prop)
        return serialized === undefined ? [] : [`${JSON.stringify(key)}:${serialized}`]
      })
      .join(",")
    return `{${props}}`
  }
  return JSON.stringify(value)
}

const urlAttribute = /^(href|src|action|formaction|xlink:href|data)$/i
const animation = /^(set|animate|animatetransform)$/
const isScriptUrl = (value: string) =>
  /^(javascript|vbscript):/i.test(value.replace(/[\x00-\x20]/g, ""))

function attribute(tag: string, name: string, value: unknown): string {
  if (value == null) return ""
  if (/[\s\0"'<>/=]/.test(name) || !name) throw new TypeError(`Invalid HTML attribute: ${name}`)
  if (typeof value === "boolean" && !name.startsWith("aria-")) return value ? ` ${name}` : ""
  if (name.startsWith("data-") && typeof value === "object") {
    return ` ${name}='${escSQ(serializeObjectProperty(value))}'`
  }
  if (name.startsWith("on") && typeof value === "function") {
    return ` ${name}="(${esc(value)}).call(this,event)"`
  }
  const text = String(value)
  if (urlAttribute.test(name) && isScriptUrl(text)) return ""
  if (animation.test(tag)) {
    if (/^(from|to|by)$/i.test(name) && isScriptUrl(text)) return ""
    if (/^values$/i.test(name) && text.split(";").some(isScriptUrl)) return ""
  }
  return ` ${name}="${esc(text)}"`
}

const isFragment: (value: unknown) => value is ReadonlyArray<Element> = Array.isArray

function rawText(child: Element | Script): string {
  if (isTrustedHtml(child)) return child.toString()
  if (typeof child === "function")
    return `(${child.toString()})({window,target:document.currentScript})`
  if (isFragment(child)) return child.map(rawText).join("")
  if (child == null || typeof child === "boolean") return ""
  if (typeof child !== "object") return String(child)
  if (child._tag === "Text") return child.text
  throw new TypeError("Expected text inside a script or style element")
}

const close = Symbol()
type Selection = { value: string; matched: boolean }
type Close = { [close]: string; selection: Selection | undefined }

/** Render the element/text subset of Effect UI synchronously, including standalone fragments. */
export function text(element: Element): string {
  const stack: Array<Element | Close> = [element]
  let result = ""
  let selection: Selection | undefined
  while (stack.length) {
    const current = stack.pop()
    if (current == null || typeof current === "boolean") continue
    if (typeof current === "string" || typeof current === "number" || typeof current === "bigint") {
      result += esc(current)
      continue
    }
    if (isTrustedHtml(current)) {
      result += current.toString()
      continue
    }
    if (isFragment(current)) {
      for (let i = current.length - 1; i >= 0; i--) stack.push(current[i])
      continue
    }
    if (close in current) {
      result += `</${current[close]}>`
      selection = current.selection
      continue
    }
    const node = View.toNode(current)
    if (node._tag === "Text") {
      result += esc(node.text)
      continue
    }
    if (node._tag !== "Element")
      throw new TypeError("Expected an HTML element or text, not a component or slot")
    if (
      node.mount ||
      node.refKey !== undefined ||
      Object.keys(node.handlers).length ||
      node.owned?.length
    ) {
      throw new TypeError("Effect UI events, refs and mounts require a mounted component")
    }
    const tag = node.tag
    if (!/^[a-zA-Z][\w.:-]*$/.test(tag)) throw new TypeError(`Invalid HTML tag: ${tag}`)
    const name = tag.toLowerCase()
    const props = node.props
    const option = name === "option" ? selection : undefined
    result += `<${tag}`
    for (const key in node.attrs) {
      if (!Object.hasOwn(node.attrs, key) || Object.hasOwn(props, key)) continue
      if (option && key === "selected") continue
      result += attribute(name, key, node.attrs[key])
    }
    for (const key in props) {
      if (!Object.hasOwn(props, key)) continue
      const value = props[key]
      if (key === "value" && (name === "textarea" || name === "select")) continue
      if (key === "selected" && option) continue
      const boolean = key === "checked" || key === "selected" || key === "open"
      if (key !== "value" && !boolean) {
        throw new TypeError(`Cannot serialize property ${key}; use .attr() instead`)
      }
      if (value === undefined) continue
      if (typeof value !== (boolean ? "boolean" : "string")) {
        throw new TypeError(`Invalid HTML property value for ${key}`)
      }
      result += attribute(name, key, value)
    }
    if (option && !option.matched) {
      const value =
        props.value ??
        node.attrs.value ??
        node.children
          .map((child) => (child._tag === "Element" ? View.textOf(child) : rawText(child)))
          .join("")
          .trim()
          .replace(/\s+/g, " ")
      if (option.value === String(value)) {
        result += " selected"
        option.matched = true
      }
    }
    result += ">"
    if (emptyTags.has(name)) continue
    if (name === "script" || name === "style") {
      result += escapeRawText(node.children.map(rawText).join("")) + `</${tag}>`
    } else if (name === "textarea" && props.value !== undefined) {
      const value = String(props.value)
      result += (value.startsWith("\n") ? "\n" : "") + esc(value) + `</${tag}>`
    } else if (node.children.length === 1 && node.children[0]?._tag === "Text") {
      result += esc(node.children[0].text) + `</${tag}>`
    } else {
      stack.push({ [close]: tag, selection })
      if (name === "select") {
        selection =
          props.value === undefined ? undefined : { value: String(props.value), matched: false }
      }
      for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i])
    }
  }
  return result
}

export class TrustedHtml {
  readonly ["~effect-start/Html/TrustedHtml"]: string
  constructor(html: string) {
    this["~effect-start/Html/TrustedHtml"] = html
  }
  toString(): string {
    return this["~effect-start/Html/TrustedHtml"]
  }
}

export const unsafe = (html: string): TrustedHtml => new TrustedHtml(html)

export const isTrustedHtml = (value: unknown): value is TrustedHtml =>
  typeof value === "object" &&
  value !== null &&
  "~effect-start/Html/TrustedHtml" in value &&
  typeof value["~effect-start/Html/TrustedHtml"] === "string"

type HtmlValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | TrustedHtml
  | Function
  | Record<string, unknown>
  | ReadonlyArray<HtmlValue>

const resolveValue = (value: HtmlValue): string => {
  if (value === null || value === undefined || value === false || value === true) return ""
  if (isTrustedHtml(value)) return value.toString()
  if (Array.isArray(value)) {
    return (value as Array<HtmlValue>).map(resolveValue).join("")
  }
  if (typeof value === "function") return value.toString()
  if (typeof value === "object") return escSQ(JSON.stringify(value))
  if (typeof value === "string") return esc(value)
  return esc(String(value))
}

export const html = Object.assign(
  (strings: TemplateStringsArray, ...values: Array<HtmlValue>): TrustedHtml => {
    let result = strings[0]
    for (let i = 0; i < values.length; i++) {
      result += resolveValue(values[i])
      result += strings[i + 1]
    }
    return unsafe(result)
  },
  {
    unsafe,
  },
)
