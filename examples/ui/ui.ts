import { h, type Html } from "effect-start"

type ComponentProps<K extends string> = Html.Attributes<K> & {
  children?: Html.Element
}

/**
 * Displays a card with header, content, and footer.
 *
 * @example
 *   ;```ts
 *   Card({
 *     children: [
 *       CardHeader({
 *         children: [
 *           CardTitle({ children: "Card Title" }),
 *           CardDescription({ children: "Card Description" }),
 *           CardAction({ children: "Card Action" }),
 *         ],
 *       }),
 *       CardContent({ children: h.p("Card Content") }),
 *       CardFooter({ children: h.p("Card Footer") }),
 *     ],
 *   })
 *   ```
 *
 * @example
 *   card with an image
 *
 *   ```ts
 *   Card({
 *   class: "relative mx-auto w-full max-w-sm pt-0",
 *   children: [
 *   h.div.class("absolute inset-0 z-30 aspect-video bg-black/35"),
 *   h.img.attrs({
 *   src: "https://avatar.vercel.sh/shadcn1",
 *   alt: "Event cover",
 *   class:
 *   "relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40",
 *   }),
 *   CardHeader({
 *   children: [
 *   CardAction({ children: Badge({ variant: "secondary", children: "Featured" }) }),
 *   CardTitle({ children: "Design systems meetup" }),
 *   CardDescription({
 *   children: "A practical talk on component APIs, accessibility, and shipping faster.",
 *   }),
 *   ],
 *   }),
 *   CardFooter({ children: Button({ class: "w-full", children: "View Event" }) }),
 *   ],
 *   })
 *   ```
 */
export function Card(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function CardHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Card_header",
      class: String.raw`@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=Card\_action]:grid-cols-[1fr_auto] [.border-b]:pb-6 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function CardTitle(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `leading-none font-semibold ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function CardDescription(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `text-muted-foreground text-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function CardAction(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Card_action",
      class: `col-start-2 row-span-2 row-start-1 self-start justify-self-end ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function CardContent(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Card_content",
      class: `px-6 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function CardFooter(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Card_footer",
      class: `flex items-center px-6 [.border-t]:pt-6 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * A text input component for forms and user data entry with built-in styling and accessibility
 * features.
 *
 * @example
 *   ;```ts
 *   Input({})
 *   ```
 *
 * @example
 *   input with a label and description
 *
 *   ```ts
 *   Field({
 *   children: [
 *   FieldLabel({ for: "input-field-username", children: "Username" }),
 *   Input({ id: "input-field-username", type: "text", placeholder: "Enter your username" }),
 *   FieldDescription({ children: "Choose a unique username for your account." }),
 *   ],
 *   })
 *   ```
 *
 * @example
 *   invalid input
 *
 *   ```ts
 *   Field({
 *   "data-invalid": true,
 *   children: [
 *   FieldLabel({ for: "input-invalid", children: "Invalid Input" }),
 *   Input({ id: "input-invalid", placeholder: "Error", "aria-invalid": true }),
 *   FieldDescription({ children: "This field contains validation errors." }),
 *   ],
 *   })
 *   ```
 *
 * @example
 *   input with a button group
 *
 *   ```ts
 *   Field({
 *   children: [
 *   FieldLabel({ for: "input-button-group", children: "Search" }),
 *   ButtonGroup({
 *   children: [
 *   Input({ id: "input-button-group", placeholder: "Type to search..." }),
 *   Button({ variant: "outline", children: "Search" }),
 *   ],
 *   }),
 *   ],
 *   })
 *   ```
 */
export function Input(props: Html.Attributes<"input">) {
  const rest = omit(props, ["class"])
  return h.input.attrs({
    class: `border-input selection:bg-primary selection:text-primary-foreground file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
      props.class ?? ""
    }`,
    ...rest,
  })
}

/**
 * Displays a form textarea or a component that looks like a textarea.
 *
 * @example
 *   ;```ts
 *   Textarea({})
 *   ```
 *
 * @example
 *   textarea with a label and description
 *
 *   ```ts
 *   Field({
 *   children: [
 *   FieldLabel({ for: "textarea-message", children: "Message" }),
 *   FieldDescription({ children: "Enter your message below." }),
 *   Textarea({ id: "textarea-message", placeholder: "Type your message here." }),
 *   ],
 *   })
 *   ```
 */
export function Textarea(props: Html.Attributes<"textarea">) {
  const rest = omit(props, ["class", "value"])
  const textarea = h.textarea.attrs({
    class: `border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
      props.class ?? ""
    }`,
    ...rest,
  })
  return props.value === undefined ? textarea : textarea.value(String(props.value))
}

/**
 * Renders an accessible label associated with controls. For form fields, prefer the `Field`
 * component which includes built-in label, description, and error handling.
 *
 * @example
 *   ;```ts
 *   Label({ for: "email", children: "Your email address" })
 *   ```
 *
 * @example
 *   label paired with a checkbox
 *
 *   ```ts
 *   h.div
 *   .class("flex gap-2")
 *   .children(
 *   Checkbox({ id: "terms" }),
 *   Label({ for: "terms", children: "Accept terms and conditions" }),
 *   )
 *   ```
 */
export function Label(props: ComponentProps<"label">) {
  const rest = omit(props, ["class", "children"])
  return h.label
    .attrs({
      class: `flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

/** Displays a badge or a component that looks like a badge. */
export function Badge(
  props: ComponentProps<"span"> & {
    variant?: "default" | "secondary" | "destructive" | "outline" | "ghost" | "link"
  },
) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "default"
  const base =
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3"
  const variants = {
    default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
    secondary: "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
    destructive:
      "bg-destructive text-white focus-visible:ring-destructive/20 [a&]:hover:bg-destructive/90",
    outline: "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
    ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
    link: "text-primary underline-offset-4 [a&]:hover:underline",
  }
  return h.span
    .attrs({
      "data-slot": "Badge",
      "data-variant": v,
      class: `${base} ${variants[v]} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * An image element with a fallback for representing the user.
 *
 * AvatarGroup ├── Avatar └── AvatarGroupCount
 *
 * @example
 *   ;```ts
 *   Avatar({
 *     children: [
 *       AvatarImage({ src: "https://github.com/shadcn.png" }),
 *       AvatarFallback({ children: "CN" }),
 *     ],
 *   })
 *   ```
 *
 * @example
 *   overlapping avatar group
 *
 *   ```ts
 *   AvatarGroup({
 *   children: [
 *   Avatar({
 *   children: [
 *   AvatarImage({ src: "https://github.com/shadcn.png", alt: "@shadcn" }),
 *   AvatarFallback({ children: "CN" }),
 *   ],
 *   }),
 *   Avatar({
 *   children: [
 *   AvatarImage({ src: "https://github.com/maxleiter.png", alt: "@maxleiter" }),
 *   AvatarFallback({ children: "LR" }),
 *   ],
 *   }),
 *   Avatar({
 *   children: [
 *   AvatarImage({ src: "https://github.com/evilrabbit.png", alt: "@evilrabbit" }),
 *   AvatarFallback({ children: "ER" }),
 *   ],
 *   }),
 *   ],
 *   })
 *   ```
 */
export function Avatar(props: ComponentProps<"span"> & { size?: "default" | "sm" | "lg" }) {
  const size = props.size
  const rest = omit(props, ["class", "size", "children"])
  const s = size ?? "default"
  return h.span
    .attrs({
      "data-slot": "Avatar",
      "data-size": s,
      class: `group/avatar relative flex size-8 shrink-0 rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AvatarImage(props: Html.Attributes<"img">) {
  const rest = omit(props, ["class"])
  return h.img.attrs({
    class: `aspect-square size-full shrink-0 rounded-full object-cover ${props.class ?? ""}`,
    ...rest,
  })
}

export function AvatarFallback(props: ComponentProps<"span">) {
  const rest = omit(props, ["class", "children"])
  return h.span
    .attrs({
      class: `bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs [[data-slot=Avatar]:has(img)_&]:hidden ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AvatarBadge(props: ComponentProps<"span">) {
  const rest = omit(props, ["class", "children"])
  return h.span
    .attrs({
      "data-slot": "Avatar_badge",
      class: `bg-primary text-primary-foreground ring-background absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full ring-2 select-none group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3 group-data-[size=sm]/avatar:size-2 group-data-[size=default]/avatar:[&>svg]:size-2 group-data-[size=lg]/avatar:[&>svg]:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AvatarGroup(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `group/avatar-group *:data-[slot=Avatar]:ring-background flex -space-x-2 *:data-[slot=Avatar]:ring-2 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AvatarGroupCount(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `bg-muted text-muted-foreground ring-background relative flex size-8 shrink-0 items-center justify-center rounded-full text-sm ring-2 group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

/** Displays a callout for user attention. */
export function Alert(props: ComponentProps<"div"> & { variant?: "default" | "destructive" }) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "default"
  const base =
    "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current"
  const variants = {
    default: "bg-card text-card-foreground",
    destructive: String.raw`bg-card text-destructive *:data-[slot=Alert\_description]:text-destructive/90 [&>svg]:text-current`,
  }
  return h.div
    .attrs({
      role: "alert",
      class: `${base} ${variants[v]} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function AlertTitle(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function AlertDescription(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Alert_description",
      class: `text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

/**
 * Used to display textual user input from keyboard.
 *
 * @example
 *   ;```ts
 *   Kbd({ children: "Ctrl" })
 *   ```
 *
 * @example
 *   grouped keyboard shortcuts
 *
 *   ```ts
 *   KbdGroup({
 *   children: [Kbd({ children: "Ctrl + B" }), Kbd({ children: "Ctrl + K" })],
 *   })
 *   ```
 */
export function Kbd(props: ComponentProps<"kbd">) {
  const rest = omit(props, ["class", "children"])
  return h.kbd
    .attrs({
      class: `bg-muted text-muted-foreground pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm px-1 font-sans text-xs font-medium select-none [&_svg:not([class*='size-'])]:size-3 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function KbdGroup(props: ComponentProps<"kbd">) {
  const rest = omit(props, ["class", "children"])
  return h.kbd
    .attrs({
      class: `inline-flex items-center gap-1 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * Displays a hierarchy of links with separators between items. Items without a URL render as text;
 * mark the current resource with `current`.
 *
 * @example
 *   ;```ts
 *   Breadcrumb({
 *     items: [
 *       { label: "Home", url: "/" },
 *       { label: "Components", url: "/components" },
 *       { label: "Breadcrumb", current: true },
 *     ],
 *   })
 *   ```
 */
export function Breadcrumb(
  props: Html.Attributes<"nav"> & {
    items: ReadonlyArray<{
      label: Html.Element
      url?: string
      current?: boolean
    }>
  },
) {
  const rest = omit(props, ["items"])
  return h.nav.attrs({ "aria-label": "breadcrumb", ...rest }).children(
    h.ol
      .class("text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm wrap-break-word")
      .children(
        props.items.map((item, index) =>
          h.li.class("inline-flex items-center gap-1.5").children(
            index > 0
              ? Svg({
                  "data-slot": "Breadcrumb_separator",
                  "aria-hidden": "true",
                  class: "size-3.5 shrink-0",
                  children: h.path.attrs({ d: "m9 18 6-6-6-6" }),
                })
              : null,
            item.url !== undefined
              ? h.a
                  .attrs({
                    href: item.url,
                    "aria-current": item.current ? "page" : undefined,
                    class: `hover:text-foreground inline-flex min-h-11 items-center transition-colors md:min-h-0 ${item.current ? "text-foreground" : ""}`,
                  })
                  .children(item.label)
              : h.span
                  .attrs({
                    "aria-current": item.current ? "page" : undefined,
                    class: item.current ? "text-foreground" : undefined,
                  })
                  .children(item.label),
          ),
        ),
      ),
  )
}

type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
type ButtonSize = "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"

const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer"

const buttonVariants: Record<ButtonVariant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20",
  outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  link: "text-primary underline-offset-4 hover:underline",
}

const buttonSizes: Record<ButtonSize, string> = {
  default: "min-h-11 min-w-11 px-4 py-2 md:h-9 md:min-h-0 md:min-w-0 has-[>svg]:px-3",
  xs: "min-h-11 min-w-11 gap-1 rounded-md px-3 text-xs md:h-6 md:min-h-0 md:min-w-0 md:px-2 has-[>svg]:px-2 md:has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
  sm: "min-h-11 min-w-11 gap-1.5 rounded-md px-3 md:h-8 md:min-h-0 md:min-w-0 has-[>svg]:px-2.5",
  lg: "min-h-11 min-w-11 rounded-md px-6 md:h-10 md:min-h-0 md:min-w-0 has-[>svg]:px-4",
  icon: "size-11 md:size-9",
  "icon-xs": "size-11 rounded-md md:size-6 [&_svg:not([class*='size-'])]:size-3",
  "icon-sm": "size-11 md:size-8",
  "icon-lg": "size-11 md:size-10",
}

export function buttonClassName(opts: {
  variant?: ButtonVariant
  size?: ButtonSize
  class?: string
}) {
  const v = opts.variant ?? "default"
  const s = opts.size ?? "default"
  return `${buttonBase} ${buttonVariants[v]} ${buttonSizes[s]} ${opts.class ?? ""}`
}

/**
 * Displays a button or a component that looks like a button.
 *
 * @example
 *   ;```ts
 *   Button({ variant: "outline", children: "Button" })
 *   ```
 */
export function Button(
  props: ComponentProps<"button"> & {
    variant?: ButtonVariant
    size?: ButtonSize
  },
) {
  const variant = props.variant
  const size = props.size
  const type = props.type
  const rest = omit(props, ["class", "variant", "size", "type", "children"])
  return h.button
    .attrs({
      type: type ?? "button",
      "data-variant": variant ?? "default",
      "data-size": size ?? "default",
      class: buttonClassName({ variant, size, class: props.class }),
      ...rest,
    })
    .children(props.children)
}

/**
 * Renders pagination links in the supplied order. Items without a URL render as text; disabled
 * items never render a link. The caller supplies page ranges, ellipses, or cursor URLs.
 *
 * @example
 *   ;```ts
 *   Pagination({
 *     items: [
 *       { label: "Previous", url: "?page=1" },
 *       { label: 1, url: "?page=1" },
 *       { label: 2, url: "?page=2", current: true },
 *       { label: "…" },
 *       { label: 10, url: "?page=10" },
 *       { label: "Next", url: "?page=3" },
 *     ],
 *   })
 *   ```
 *
 * @example
 *   cursor navigation
 *
 *   ```ts
 *   Pagination({
 *   items: [
 *   { label: "Previous", disabled: true },
 *   { label: "Next", url: "?after=cursor" },
 *   ],
 *   })
 *   ```
 */
export function Pagination(
  props: Html.Attributes<"nav"> & {
    items: ReadonlyArray<{
      label: Html.Element
      url?: string
      current?: boolean
      disabled?: boolean
    }>
  },
) {
  const rest = omit(props, ["class", "items"])
  return h.nav
    .attrs({
      "aria-label": "Pagination",
      "data-slot": "Pagination",
      class: `mx-auto flex w-full justify-center ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      h.ul.class("flex flex-wrap items-center justify-center gap-1").children(
        props.items.map((item) => {
          const attributes = {
            "aria-current": item.current ? ("page" as const) : undefined,
            "aria-disabled": item.disabled ? ("true" as const) : undefined,
            "data-active": item.current ? "true" : undefined,
            class:
              item.url !== undefined || item.current || item.disabled
                ? buttonClassName({
                    variant: item.current ? "outline" : "ghost",
                    class:
                      "min-w-9 px-2.5 aria-disabled:pointer-events-none aria-disabled:opacity-50",
                  })
                : "inline-flex h-9 min-w-9 items-center justify-center px-2.5 text-sm",
          }
          return h.li(
            item.url !== undefined && !item.disabled
              ? h.a.attrs({ href: item.url, ...attributes }).children(item.label)
              : h.span.attrs(attributes).children(item.label),
          )
        }),
      ),
    )
}

/**
 * A responsive table component.
 *
 * @example
 *   ;```ts
 *   Table({
 *     children: [
 *       TableCaption({ children: "A list of your recent invoices." }),
 *       TableHeader({
 *         children: TableRow({
 *           children: [
 *             TableHead({ class: "w-[100px]", children: "Invoice" }),
 *             TableHead({ children: "Status" }),
 *             TableHead({ class: "text-right", children: "Amount" }),
 *           ],
 *         }),
 *       }),
 *       TableBody({
 *         children: TableRow({
 *           children: [
 *             TableCell({ class: "font-medium", children: "INV001" }),
 *             TableCell({ children: "Paid" }),
 *             TableCell({ class: "text-right", children: "$250.00" }),
 *           ],
 *         }),
 *       }),
 *     ],
 *   })
 *   ```
 *
 * @example
 *   table with a footer total row
 *
 *   ```ts
 *   Table({
 *   children: [
 *   TableHeader({ children: "..." }),
 *   TableBody({ children: "..." }),
 *   TableFooter({
 *   children: TableRow({
 *   children: [
 *   TableCell({ colspan: 3, children: "Total" }),
 *   TableCell({ class: "text-right", children: "$2,500.00" }),
 *   ],
 *   }),
 *   }),
 *   ],
 *   })
 *   ```
 */
export function Table(props: ComponentProps<"table">) {
  const rest = omit(props, ["class", "children"])
  return h.div.class("relative w-full overflow-x-auto").children(
    h.table
      .attrs({
        class: `w-full caption-bottom text-sm ${props.class ?? ""}`,
        ...rest,
      })
      .children(props.children),
  )
}

export function TableHeader(props: ComponentProps<"thead">) {
  const rest = omit(props, ["class", "children"])
  return h.thead
    .attrs({ class: `[&_tr]:border-b ${props.class ?? ""}`, ...rest })
    .children(props.children)
}

export function TableBody(props: ComponentProps<"tbody">) {
  const rest = omit(props, ["class", "children"])
  return h.tbody
    .attrs({
      class: `[&_tr:last-child]:border-0 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function TableFooter(props: ComponentProps<"tfoot">) {
  const rest = omit(props, ["class", "children"])
  return h.tfoot
    .attrs({
      class: `bg-muted/50 border-t font-medium [&>tr]:last:border-b-0 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function TableRow(props: ComponentProps<"tr">) {
  const rest = omit(props, ["class", "children"])
  return h.tr
    .attrs({
      class: `hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function TableHead(props: ComponentProps<"th">) {
  const rest = omit(props, ["class", "children"])
  return h.th
    .attrs({
      class: `text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function TableCell(props: ComponentProps<"td">) {
  const rest = omit(props, ["class", "children"])
  return h.td
    .attrs({
      class: `p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function TableCaption(props: ComponentProps<"caption">) {
  const rest = omit(props, ["class", "children"])
  return h.caption
    .attrs({
      class: `text-muted-foreground mt-4 text-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/** Use the Empty component to display an empty state. */
export function Empty(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function EmptyHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex max-w-sm flex-col items-center gap-2 text-center ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function EmptyMedia(props: ComponentProps<"div"> & { variant?: "default" | "icon" }) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "default"
  const variants = {
    default: "bg-transparent",
    icon: "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-6",
  }
  return h.div
    .attrs({
      "data-variant": v,
      class: `mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0 ${
        variants[v]
      } ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function EmptyTitle(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Empty_title",
      class: `text-lg font-medium tracking-tight ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function EmptyDescription(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Empty_description",
      class: `text-muted-foreground [&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function EmptyContent(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * A versatile component for displaying content with media, title, description, and actions. Use
 * `Item` for non-form content; use `Field` for form inputs.
 *
 * @example
 *   ;```ts
 *   Item({
 *     children: [
 *       ItemMedia({ variant: "icon", children: Icon({ name: "folder" }) }),
 *       ItemContent({
 *         children: [ItemTitle({ children: "Title" }), ItemDescription({ children: "Description" })],
 *       }),
 *       ItemActions({ children: Button({ children: "Action" }) }),
 *     ],
 *   })
 *   ```
 */
export function Item(
  props: ComponentProps<"div"> & {
    variant?: "default" | "outline" | "muted"
    size?: "default" | "sm"
  },
) {
  const variant = props.variant
  const size = props.size
  const rest = omit(props, ["class", "variant", "size", "children"])
  const v = variant ?? "default"
  const s = size ?? "default"
  const base =
    "group/item flex flex-wrap items-center rounded-md border border-transparent text-sm transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-accent/50"
  const variants = {
    default: "bg-transparent",
    outline: "border-border",
    muted: "bg-muted/50",
  }
  const sizes = {
    default: "gap-4 p-4",
    sm: "gap-2.5 px-4 py-3",
  }
  return h.div
    .attrs({
      "data-slot": "Item",
      "data-variant": v,
      "data-size": s,
      class: `${base} ${variants[v]} ${sizes[s]} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemMedia(
  props: ComponentProps<"div"> & { variant?: "default" | "icon" | "image" },
) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "default"
  const variants = {
    default: "bg-transparent",
    icon: "size-8 rounded-sm border bg-muted [&_svg:not([class*='size-'])]:size-4",
    image: "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
  }
  return h.div
    .attrs({
      "data-variant": v,
      class: String.raw`flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=Item\_description]]/item:translate-y-0.5 group-has-[[data-slot=Item\_description]]/item:self-start [&_svg]:pointer-events-none ${
        variants[v]
      } ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemContent(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Item_content",
      class: String.raw`flex flex-1 flex-col gap-1 [&+[data-slot=Item\_content]]:flex-none ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemTitle(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex w-fit items-center gap-2 text-sm leading-snug font-medium ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemDescription(props: ComponentProps<"p">) {
  const rest = omit(props, ["class", "children"])
  return h.p
    .attrs({
      "data-slot": "Item_description",
      class: `text-muted-foreground [&>a:hover]:text-primary line-clamp-2 text-sm leading-normal font-normal text-balance [&>a]:underline [&>a]:underline-offset-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function ItemActions(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex items-center gap-2 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex basis-full items-center justify-between gap-2 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemFooter(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex basis-full items-center justify-between gap-2 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemGroup(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      role: "list",
      class: `group/item-group flex flex-col ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ItemSeparator(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-orientation": "horizontal",
      role: "none",
      class: `bg-border my-0 h-px w-full shrink-0 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * Combine labels, controls, and help text to compose accessible form fields and grouped inputs.
 *
 * @example
 *   ;```ts
 *   FieldSet({
 *     children: [
 *       FieldLegend({ children: "Profile" }),
 *       FieldDescription({ children: "This appears on invoices and emails." }),
 *       FieldGroup({
 *         children: [
 *           Field({
 *             children: [
 *               FieldLabel({ for: "name", children: "Full name" }),
 *               Input({ id: "name", placeholder: "Evil Rabbit" }),
 *             ],
 *           }),
 *           Field({
 *             children: [
 *               FieldLabel({ for: "username", children: "Username" }),
 *               Input({ id: "username", "aria-invalid": true }),
 *               FieldError({ children: "Choose another username." }),
 *             ],
 *           }),
 *           Field({
 *             orientation: "horizontal",
 *             children: [
 *               Switch({ id: "newsletter" }),
 *               FieldLabel({ for: "newsletter", children: "Subscribe to the newsletter" }),
 *             ],
 *           }),
 *         ],
 *       }),
 *     ],
 *   })
 *   ```
 */
export function FieldSet(props: ComponentProps<"fieldset">) {
  const rest = omit(props, ["class", "children"])
  return h.fieldset
    .attrs({
      class: `flex flex-col gap-6 has-[>[data-slot=RadioGroup]]:gap-3 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function FieldLegend(props: ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "legend"
  return h.legend
    .attrs({
      "data-variant": v,
      class: `mb-3 font-medium ${v === "legend" ? "text-base" : "text-sm"} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function FieldGroup(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Field_group",
      class: String.raw`group/field-group @container/field-group flex w-full flex-col gap-7 [&>[data-slot=Field\_group]]:gap-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function Field(
  props: ComponentProps<"div"> & {
    orientation?: "vertical" | "horizontal" | "responsive"
  },
) {
  const orientation = props.orientation
  const rest = omit(props, ["class", "orientation", "children"])
  const o = orientation ?? "vertical"
  const variants = {
    vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
    horizontal: String.raw`flex-row items-center [&>[data-slot=Field\_label]]:flex-auto has-[>[data-slot=Field\_content]]:items-start has-[>[data-slot=Field\_content]]:[&>[role=checkbox],[role=radio]]:mt-px`,
    responsive: String.raw`flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto @md/field-group:[&>[data-slot=Field\_label]]:flex-auto @md/field-group:has-[>[data-slot=Field\_content]]:items-start @md/field-group:has-[>[data-slot=Field\_content]]:[&>[role=checkbox],[role=radio]]:mt-px`,
  }
  return h.div
    .attrs({
      role: "group",
      "data-slot": "Field",
      "data-orientation": o,
      class: `group/field data-[invalid=true]:text-destructive flex w-full gap-3 ${variants[o]} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function FieldContent(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Field_content",
      class: `group/field-content flex flex-1 flex-col gap-1.5 leading-snug ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function FieldLabel(props: ComponentProps<"label">) {
  const rest = omit(props, ["class", "children"])
  return h.label
    .attrs({
      "data-slot": "Field_label",
      class: `group/field-label peer/field-label has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 flex w-fit items-center gap-2 text-sm leading-none leading-snug font-medium select-none group-data-[disabled=true]/field:opacity-50 has-[>[data-slot=Field]]:w-full has-[>[data-slot=Field]]:flex-col has-[>[data-slot=Field]]:rounded-md has-[>[data-slot=Field]]:border [&>*]:data-[slot=Field]:p-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function FieldTitle(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "Field_label",
      class: `flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function FieldDescription(props: ComponentProps<"p">) {
  const rest = omit(props, ["class", "children"])
  return h.p
    .attrs({
      class: `text-muted-foreground [&>a:hover]:text-primary text-sm leading-normal font-normal group-has-[[data-orientation=horizontal]]/field:text-balance last:mt-0 nth-last-2:-mt-1 [&>a]:underline [&>a]:underline-offset-4 [[data-variant=legend]+&]:-mt-1.5 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function FieldSeparator(props: ComponentProps<"div">) {
  const children = props.children
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-content": children ? "true" : "false",
      class: `relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2 ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      h.div.attrs({
        role: "none",
        class: "bg-border absolute inset-0 top-1/2 h-px w-full shrink-0",
      }),
      children
        ? h.span
            .class("bg-background text-muted-foreground relative mx-auto block w-fit px-2")
            .children(children)
        : null,
    )
}

export function FieldError(props: ComponentProps<"div">) {
  const children = props.children
  const rest = omit(props, ["class", "children"])
  if (!children) return null
  return h.div
    .attrs({
      role: "alert",
      class: `text-destructive text-sm font-normal ${props.class ?? ""}`,
      ...rest,
    })
    .children(children)
}

/**
 * A container that groups related buttons together with consistent styling. Use `ButtonGroup` for
 * action buttons; use `ToggleGroup` for state toggles.
 *
 * @example
 *   ;```ts
 *   ButtonGroup({
 *     children: [Button({ children: "Button 1" }), Button({ children: "Button 2" })],
 *   })
 *   ```
 *
 * @example
 *   labeled button group
 *
 *   ```ts
 *   ButtonGroup({
 *   "aria-label": "Button group",
 *   children: [Button({ children: "Button 1" }), Button({ children: "Button 2" })],
 *   })
 *   ```
 */
export function ButtonGroup(
  props: ComponentProps<"div"> & {
    orientation?: "horizontal" | "vertical"
  },
) {
  const orientation = props.orientation
  const rest = omit(props, ["class", "orientation", "children"])
  const o = orientation ?? "horizontal"
  const base =
    "flex w-fit items-stretch has-[>[data-slot=ButtonGroup]]:gap-2 [&>*]:focus-visible:relative [&>*]:focus-visible:z-10 [&>input]:flex-1"
  const variants = {
    horizontal:
      "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
    vertical:
      "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
  }
  return h.div
    .attrs({
      role: "group",
      "data-slot": "ButtonGroup",
      "data-orientation": o,
      class: `${base} ${variants[o]} ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function ButtonGroupText(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `bg-muted flex items-center gap-2 rounded-md border px-4 text-sm font-medium shadow-xs [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function ButtonGroupSeparator(
  props: ComponentProps<"div"> & {
    orientation?: "horizontal" | "vertical"
  },
) {
  const orientation = props.orientation ?? "vertical"
  const rest = omit(props, ["class", "orientation", "children"])
  return h.div
    .attrs({
      "data-orientation": orientation,
      role: "none",
      class: `bg-input relative m-0! shrink-0 self-stretch ${orientation === "horizontal" ? "h-px w-full" : "h-auto w-px"} ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

/**
 * An indicator that can be used to show a loading state.
 *
 * @example
 *   ;```ts
 *   Spinner({})
 *   ```
 *
 * @example
 *   spinner inside a button
 *   Place before the label with `data-icon="inline-start"` (or after with
 *   `inline-end`) for proper spacing.
 *
 *   ```ts
 *   Button({
 *   disabled: true,
 *   children: [Spinner({ "data-icon": "inline-start" }), "Saving..."],
 *   })
 *   ```
 */
export function Spinner(props: ComponentProps<"svg">) {
  const rest = omit(props, ["class"])
  return Svg({
    class: `size-4 animate-spin ${props.class ?? ""}`,
    ...rest,
    children: h.path.attrs({ d: "M21 12a9 9 0 1 1-6.219-8.56" }),
  })
}

/**
 * Add addons, buttons, and helper content to inputs.
 *
 * For proper focus management, `InputGroupAddon` should always be placed after
 * `InputGroupInput`/`InputGroupTextarea` in the DOM. Use the `align` prop to visually position the
 * addon.
 *
 * @example
 *   ;```ts
 *   InputGroup({
 *     children: [
 *       InputGroupInput({ placeholder: "Search..." }),
 *       InputGroupAddon({ children: Icon({ name: "search" }) }),
 *     ],
 *   })
 *   ```
 */
export function InputGroup(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "InputGroup",
      role: "group",
      class: String.raw`group/input-group border-input has-[[data-slot=InputGroup\_control]:focus-visible]:border-ring has-[[data-slot=InputGroup\_control]:focus-visible]:ring-ring/40 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 relative flex h-9 w-full min-w-0 items-center rounded-md border shadow-xs transition-[color,box-shadow] outline-none has-[[data-slot=InputGroup\_control]:focus-visible]:ring-2 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-2 has-[>[data-align=inline-start]]:[&>input]:pl-2 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function InputGroupAddon(
  props: ComponentProps<"div"> & {
    align?: "inline-start" | "inline-end" | "block-start" | "block-end"
  },
) {
  const align = props.align
  const rest = omit(props, ["class", "align", "children"])
  const a = align ?? "inline-start"
  const aligns = {
    "inline-start": "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
    "inline-end": "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
    "block-start":
      "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3",
    "block-end":
      "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3",
  }
  return h.div
    .attrs({
      role: "group",
      "data-align": a,
      class: `text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 ${
        aligns[a]
      } ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function InputGroupButton(
  props: ComponentProps<"button"> & {
    variant?: ButtonVariant
    size?: "xs" | "sm" | "icon-xs" | "icon-sm"
  },
) {
  const variant = props.variant
  const size = props.size
  const type = props.type
  const rest = omit(props, ["class", "variant", "size", "type", "children"])
  const v = variant ?? "ghost"
  const s = size ?? "xs"
  const sizes = {
    xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
    sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
    "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
    "icon-sm": "size-8 p-0 has-[>svg]:p-0",
  }
  return h.button
    .attrs({
      type: type ?? "button",
      "data-size": s,
      "data-variant": v,
      class: `${buttonBase} ${buttonVariants[v]} flex items-center gap-2 text-sm shadow-none ${sizes[s]} ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function InputGroupText(props: ComponentProps<"span">) {
  const rest = omit(props, ["class", "children"])
  return h.span
    .attrs({
      class: `text-muted-foreground flex items-center gap-2 text-sm [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function InputGroupInput(props: Html.Attributes<"input">) {
  const rest = omit(props, ["class"])
  return h.input.attrs({
    "data-slot": "InputGroup_control",
    class: `selection:bg-primary selection:text-primary-foreground file:text-foreground placeholder:text-muted-foreground h-9 w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 py-1 text-base shadow-none outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
      props.class ?? ""
    }`,
    ...rest,
  })
}

export function InputGroupTextarea(props: Html.Attributes<"textarea">) {
  const rest = omit(props, ["class", "value"])
  const textarea = h.textarea.attrs({
    "data-slot": "InputGroup_control",
    class: `placeholder:text-muted-foreground flex field-sizing-content min-h-16 w-full flex-1 resize-none rounded-none border-0 bg-transparent px-3 py-3 text-base shadow-none outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
      props.class ?? ""
    }`,
    ...rest,
  })
  return props.value === undefined ? textarea : textarea.value(String(props.value))
}

/**
 * A control that allows the user to toggle between checked and not checked.
 *
 * @example
 *   ;```ts
 *   Checkbox({})
 *   ```
 *
 * @example
 *   invalid checkbox
 *   Set `aria-invalid` on the checkbox and `data-invalid` on the field wrapper
 *   to show the invalid styles.
 *
 *   ```ts
 *   Field({
 *   "data-invalid": true,
 *   children: [Checkbox({ "aria-invalid": true }), FieldLabel({ children: "Accept terms" })],
 *   })
 *   ```
 */
export function Checkbox(props: Html.Attributes<"input">) {
  const rest = omit(props, ["class", "type"])
  return h.input.attrs({
    type: "checkbox",
    class: `peer border-input accent-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 ${
      props.class ?? ""
    }`,
    ...rest,
  })
}

/**
 * A control that allows the user to toggle between checked and not checked.
 *
 * @example
 *   ;```ts
 *   Switch({})
 *   ```
 *
 * @example
 *   horizontal field with label
 *
 *   ```ts
 *   Field({
 *   orientation: "horizontal",
 *   children: [
 *   Switch({ id: "newsletter" }),
 *   FieldLabel({ for: "newsletter", children: "Subscribe to the newsletter" }),
 *   ],
 *   })
 *   ```
 */
export function Switch(
  props: Omit<Html.Attributes<"input">, "size"> & { size?: "default" | "sm" },
) {
  const size = props.size
  const rest = omit(props, ["class", "size", "type"])
  const s = size ?? "default"
  return h.label
    .attrs({
      "data-size": s,
      class: `inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-all outline-none ${
        s === "default" ? "h-[1.15rem] w-8" : "h-3.5 w-6"
      } bg-input has-[:checked]:bg-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ${
        props.class ?? ""
      }`,
    })
    .children(
      h.input.attrs({ type: "checkbox", class: "peer sr-only", ...rest }),
      h.span.class(
        `bg-background pointer-events-none block translate-x-0 rounded-full ring-0 transition-transform ${
          s === "default"
            ? "size-4 peer-checked:translate-x-[calc(100%-2px)]"
            : "size-3 peer-checked:translate-x-[calc(100%-2px)]"
        }`,
      ),
    )
}

/**
 * A set of checkable buttons — known as radio buttons — where no more than one of the buttons can
 * be checked at a time.
 */
export function RadioGroup(props: ComponentProps<"div"> & { name?: string }) {
  const name = props.name
  const children = props.children
  const rest = omit(props, ["class", "name", "children"])
  return h.div
    .attrs({
      role: "radiogroup",
      "data-slot": "RadioGroup",
      "data-radio-group-name": name,
      class: `grid gap-3 ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      children,
      name
        ? h.script(() => {
            const d = window.document
            const script = d.currentScript
            const root = script && script.parentElement
            if (!root) return
            const groupName = root.getAttribute("data-radio-group-name")
            if (!groupName) return
            root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(function (el) {
              if (!el.name) el.name = groupName
            })
          })
        : null,
    )
}

export function RadioGroupItem(props: Html.Attributes<"input">) {
  const rest = omit(props, ["class", "type"])
  return h.input.attrs({
    type: "radio",
    class: `border-input text-primary accent-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aspect-square size-4 shrink-0 rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 ${
      props.class ?? ""
    }`,
    ...rest,
  })
}

/**
 * A native range input with horizontal or vertical orientation.
 *
 * @example
 *   ;```ts
 *   Slider({ value: 33, min: 0, max: 100, step: 1, "aria-label": "Volume" })
 *   Slider({ orientation: "vertical", value: 50, "aria-label": "Level" })
 *   Slider({ list: "stops", "aria-label": "Amount" })
 *   h.datalist
 *     .id("stops")
 *     .children(
 *       h.option.attrs({ value: "0" }),
 *       h.option.attrs({ value: "50" }),
 *       h.option.attrs({ value: "100" }),
 *     )
 *   ```
 */
export function Slider(
  props: Html.Attributes<"input"> & { orientation?: "horizontal" | "vertical" },
) {
  const orientation = props.orientation ?? "horizontal"
  const rest = omit(props, ["class", "type", "orientation"])
  return h.input.attrs({
    type: "range",
    "data-orientation": orientation,
    "aria-orientation": orientation,
    class: `accent-primary relative flex touch-none items-center select-none disabled:opacity-50 ${
      orientation === "vertical" ? "h-40 w-4 [direction:rtl] [writing-mode:vertical-lr]" : "w-full"
    } ${props.class ?? ""}`,
    ...rest,
  })
}

/**
 * Displays an indicator showing the completion progress of a task, typically displayed as a
 * progress bar.
 *
 * @example
 *   ;```ts
 *   Progress({ value: 33 })
 *   ```
 */
export function Progress(props: ComponentProps<"div"> & { value?: number }) {
  const value = props.value
  const rest = omit(props, ["class", "value", "children"])
  const v = value ?? 0
  return h.div
    .attrs({
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": v,
      class: `bg-primary/20 relative h-2 w-full overflow-hidden rounded-full ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      h.div.attrs({
        "data-slot": "Progress_indicator",
        class: "bg-primary h-full w-full flex-1 transition-all",
        style: `transform: translateX(-${100 - v}%)`,
      }),
    )
}

/**
 * A styled native HTML select element with consistent design system integration.
 *
 * @example
 *   ;```ts
 *   NativeSelect({
 *     children: [
 *       h.option.attrs({ value: "" }).children("Select a fruit"),
 *       h.option.attrs({ value: "apple" }).children("Apple"),
 *       h.option.attrs({ value: "banana" }).children("Banana"),
 *     ],
 *   })
 *   ```
 *
 * @example
 *   grouped options
 *
 *   ```ts
 *   NativeSelect({
 *   children: [
 *   h.optgroup
 *   .attrs({ label: "Fruit" })
 *   .children(
 *   h.option.attrs({ value: "apple" }).children("Apple"),
 *   h.option.attrs({ value: "banana" }).children("Banana"),
 *   ),
 *   h.optgroup
 *   .attrs({ label: "Vegetable" })
 *   .children(h.option.attrs({ value: "carrot" }).children("Carrot")),
 *   ],
 *   })
 *   ```
 */
export function NativeSelect(
  props: Omit<ComponentProps<"select">, "size"> & { size?: "default" | "sm" },
) {
  const size = props.size
  const rest = omit(props, ["class", "size", "children"])
  const s = size ?? "default"
  return h.div
    .class("group/native-select relative w-fit has-[select:disabled]:opacity-50")
    .children(
      h.select
        .attrs({
          "data-size": s,
          class: `border-input selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground h-9 w-full min-w-0 appearance-none rounded-md border bg-transparent px-3 py-2 pr-9 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed [&_optgroup]:bg-[Canvas] [&_optgroup]:text-[CanvasText] [&_option]:bg-[Canvas] [&_option]:text-[CanvasText] ${
            s === "sm" ? "h-8 py-1" : ""
          } focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 focus-visible:ring-[3px] ${
            props.class ?? ""
          }`,
          ...rest,
        })
        .children(props.children),
      Svg({
        class:
          "text-muted-foreground pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 opacity-50 select-none",
        children: h.path.attrs({ d: "m6 9 6 6 6-6" }),
      }),
    )
}

/** A vertically stacked set of interactive headings that each reveal a section of content. */
export function Accordion(props: ComponentProps<"div">) {
  return h.div.attrs(omit(props, ["children"])).children(props.children)
}

export function AccordionItem(props: ComponentProps<"details">) {
  const rest = omit(props, ["class", "children"])
  return h.details
    .attrs({
      class: `group/accordion-item border-b last:border-b-0 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function AccordionTrigger(props: ComponentProps<"summary">) {
  const children = props.children
  const rest = omit(props, ["class", "children"])
  return h.summary
    .attrs({
      class: `focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 cursor-pointer list-none items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] [&::-webkit-details-marker]:hidden group-open/accordion-item:[&>svg]:rotate-180 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      children,
      Svg({
        class:
          "text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200",
        children: h.path.attrs({ d: "m6 9 6 6 6-6" }),
      }),
    )
}

export function AccordionContent(props: ComponentProps<"div">) {
  const children = props.children
  const rest = omit(props, ["class", "children"])
  return h.div
    .class("overflow-hidden text-sm")
    .children(h.div.attrs({ class: `pt-0 pb-4 ${props.class ?? ""}`, ...rest }).children(children))
}

/** Autocomplete input with a list of suggestions. */
export function Combobox(
  props: Html.Attributes<"input"> & {
    options?: ReadonlyArray<string>
    listId?: string
  },
) {
  const options = props.options
  const listId = props.listId
  const list = props.list
  const rest = omit(props, ["class", "options", "listId", "list"])
  const id = listId ?? `combobox-list-${Math.random().toString(36).slice(2, 9)}`
  return [
    Input({ list: list ?? id, class: props.class, ...rest }),
    options
      ? h.datalist.id(id).children(options.map((opt) => h.option.attrs({ value: opt })))
      : null,
  ]
}

/**
 * Navigates server-rendered commands without filtering or fetching results. Keep the root and input
 * mounted, and give items stable, document-unique IDs. Selection follows an ID across updates,
 * falling back to the previous position.
 *
 * @example
 *   ;```ts
 *   Command({
 *     id: "actions",
 *     children: [
 *       CommandInput({ "aria-label": "Search actions" }),
 *       CommandList({
 *         id: "action-results",
 *         children: CommandItem({ id: "action-settings", href: "/settings", children: "Settings" }),
 *       }),
 *     ],
 *   })
 *   ```
 */
export function Command(props: ComponentProps<"div"> & { id: string }) {
  return h.div
    .attrs({
      ...omit(props, ["class", "children"]),
      "data-slot": "Command",
      class: `bg-popover text-popover-foreground flex w-full flex-col overflow-hidden rounded-lg ${props.class ?? ""}`,
    })
    .children(
      props.children,
      h.script(() => {
        const root = document.currentScript?.parentElement
        if (!root || root.dataset.effectStartCommand) return
        root.dataset.effectStartCommand = "true"

        let activeId: string | undefined
        let activeIndex = 0
        const owned = (selector: string) =>
          Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
            (element) => element.closest("[data-slot=Command]") === root,
          )
        const attribute = (element: Element, name: string, value: string | undefined) => {
          if (value === undefined) {
            if (element.hasAttribute(name)) element.removeAttribute(name)
          } else if (element.getAttribute(name) !== value) element.setAttribute(name, value)
        }
        const reconcile = (next?: HTMLElement, scroll = false) => {
          const input = owned("[data-slot=Command_input]")[0]
          const list = owned("[data-slot=Command_list]")[0]
          const items = owned("[data-slot=Command_item]")
          const available = items.filter((item) => {
            const unavailable = item.closest("[hidden], [inert], [aria-disabled=true]")
            return (
              list?.contains(item) &&
              item.id &&
              !item.matches(":disabled") &&
              (!unavailable || !root.contains(unavailable))
            )
          })
          const active =
            (next && available.includes(next)
              ? next
              : available.find((item) => item.id === activeId)) ??
            available[Math.min(activeIndex, available.length - 1)]
          activeId = active?.id
          activeIndex = active ? available.indexOf(active) : 0
          for (const item of items) attribute(item, "aria-selected", String(item === active))
          if (input) {
            attribute(input, "aria-controls", list?.id || undefined)
            attribute(input, "aria-expanded", String(!!list && !list.hidden))
            attribute(input, "aria-activedescendant", activeId)
          }
          if (scroll) active?.scrollIntoView({ block: "nearest" })
          return { input, available, active }
        }

        root.addEventListener("keydown", (event) => {
          const state = reconcile()
          if (event.target !== state.input || event.isComposing || event.keyCode === 229) return
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            const index = Math.max(
              0,
              Math.min(
                state.available.length - 1,
                activeIndex + (event.key === "ArrowDown" ? 1 : -1),
              ),
            )
            reconcile(state.available[index], true)
          } else if (event.key === "Enter") {
            event.preventDefault()
            state.active?.click()
          }
        })
        root.addEventListener("pointermove", (event) => {
          if (event.pointerType === "touch" || (!event.movementX && !event.movementY)) return
          const item =
            event.target instanceof window.Element
              ? event.target.closest<HTMLElement>("[data-slot=Command_item]")
              : null
          if (item && item.closest("[data-slot=Command]") === root) reconcile(item)
        })
        root.addEventListener("pointerdown", (event) => {
          if (event.button !== 0 || event.pointerType !== "mouse") return
          const item =
            event.target instanceof window.Element
              ? event.target.closest("[data-slot=Command_item]")
              : null
          if (item && item.closest("[data-slot=Command]") === root) event.preventDefault()
        })
        root.addEventListener(
          "click",
          (event) => {
            const item =
              event.target instanceof window.Element
                ? event.target.closest<HTMLElement>("[data-slot=Command_item]")
                : null
            if (!item || item.closest("[data-slot=Command]") !== root) return
            const state = reconcile()
            if (!state.available.includes(item)) {
              event.preventDefault()
              event.stopImmediatePropagation()
              return
            }
            reconcile(item)
            state.input?.focus({ preventScroll: true })
          },
          true,
        )

        const observer = new window.MutationObserver(() => reconcile())
        observer.observe(root, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: [
            "id",
            "hidden",
            "inert",
            "disabled",
            "aria-disabled",
            "aria-selected",
            "aria-activedescendant",
            "aria-controls",
            "aria-expanded",
            "data-slot",
          ],
        })
        reconcile()
      }),
    )
}

export function CommandInput(props: Html.Attributes<"input"> & { "aria-label": string }) {
  return h.div.class("flex items-center gap-2 border-b px-3").children(
    Icon({ name: "search", class: "size-4 shrink-0 opacity-50" }),
    h.input.attrs({
      type: "text",
      autocomplete: "off",
      spellcheck: false,
      ...omit(props, ["class"]),
      "data-slot": "Command_input",
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": "true",
      class: `placeholder:text-muted-foreground h-11 w-full bg-transparent py-3 text-sm outline-none disabled:opacity-50 ${
        props.class ?? ""
      }`,
    }),
  )
}

export function CommandList(props: ComponentProps<"div"> & { id: string }) {
  return h.div
    .attrs({
      "aria-label": "Commands",
      ...omit(props, ["class", "children"]),
      "data-slot": "Command_list",
      role: "listbox",
      class: `max-h-80 overflow-x-hidden overflow-y-auto py-1 ${props.class ?? ""}`,
    })
    .children(props.children)
}

export function CommandItem(
  props:
    | (ComponentProps<"button"> & { href?: never; id: string })
    | (ComponentProps<"a"> & { href: string; id: string; disabled?: boolean }),
) {
  const attributes = {
    "data-slot": "Command_item",
    role: "option" as const,
    tabindex: -1,
    "aria-selected": "false" as const,
    "aria-disabled": props.disabled ? ("true" as const) : props["aria-disabled"],
    class: `relative flex min-h-10 w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 ${
      props.class ?? ""
    }`,
  }
  return props.href !== undefined
    ? h.a
        .attrs({ ...omit(props, ["class", "disabled", "children"]), ...attributes })
        .children(props.children)
    : h.button
        .attrs({
          type: "button",
          ...omit(props, ["href", "class", "disabled", "children"]),
          ...attributes,
          disabled: props.disabled,
        })
        .children(props.children)
}

/**
 * A modal dialog overlaying the page, rendering content underneath inert.
 *
 * @example
 *   ;```ts
 *   DialogTrigger({ for: "confirm-delete", children: "Open" })
 *   Dialog({
 *     id: "confirm-delete",
 *     children: [
 *       DialogHeader({
 *         children: [
 *           DialogTitle({ children: "Are you absolutely sure?" }),
 *           DialogDescription({
 *             children:
 *               "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
 *           }),
 *         ],
 *       }),
 *       DialogClose({}),
 *     ],
 *   })
 *   ```
 */
export function Dialog(props: ComponentProps<"dialog"> & { id: string }) {
  return h.dialog
    .attrs({
      id: props.id,
      ...omit(props, ["id", "children", "class"]),
      closedby: "any",
      onclick: "if (event.target === this) this.close()",
      class:
        "fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none place-items-center bg-transparent p-4 open:grid",
    })
    .children(
      h.div
        .class(
          `border-border bg-background text-foreground relative grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-lg border p-6 shadow-lg outline-none sm:max-w-lg ${
            props.class ?? ""
          }`,
        )
        .children(props.children),
    )
}

export function DialogTrigger(
  props: ComponentProps<"button"> & {
    for: string
    variant?: ButtonVariant
    size?: ButtonSize
  },
) {
  const forId = props.for
  const onclick = props.onclick
  const type = props.type
  const variant = props.variant
  const size = props.size
  const children = props.children
  const rest = omit(props, ["class", "for", "onclick", "type", "variant", "size", "children"])
  const onClick =
    onclick ??
    "if (!('commandForElement' in this)) document.getElementById(this.getAttribute('commandfor')).showModal()"
  return h.button
    .attrs({
      type: type ?? "button",
      commandfor: forId,
      command: "show-modal",
      class: buttonClassName({ variant, size, class: props.class }),
      onclick: onClick,
      ...rest,
    })
    .children(children)
}

export function DialogClose(props: ComponentProps<"button"> & { for?: string }) {
  const forId = props.for
  const onclick = props.onclick
  const type = props.type
  const children =
    Array.isArray(props.children) && props.children.length === 0 ? undefined : props.children
  const rest = omit(props, ["class", "for", "onclick", "type", "children"])
  const onClick =
    onclick ??
    (forId
      ? "if (!('commandForElement' in this)) document.getElementById(this.getAttribute('commandfor')).close()"
      : "this.closest('dialog').close()")
  return h.button
    .attrs({
      type: type ?? "button",
      "data-slot": "Dialog_close",
      commandfor: forId,
      command: forId ? "close" : undefined,
      class: `ring-offset-background focus:ring-ring absolute top-4 right-4 inline-flex size-6 cursor-pointer items-center justify-center rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      onclick: onClick,
      ...rest,
    })
    .children(
      children ?? [
        Svg({
          children: [h.path.attrs({ d: "M18 6 6 18" }), h.path.attrs({ d: "m6 6 12 12" })],
        }),
        h.span.class("sr-only").children("Close"),
      ],
    )
}

export function DialogHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex flex-col gap-2 text-center sm:text-left ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DialogFooter(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DialogTitle(props: ComponentProps<"h2">) {
  const rest = omit(props, ["class", "children"])
  return h.h2
    .attrs({
      class: `text-lg leading-none font-semibold ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DialogDescription(props: ComponentProps<"p">) {
  const rest = omit(props, ["class", "children"])
  return h.p
    .attrs({
      class: `text-muted-foreground text-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * A modal dialog that interrupts the user with important content and expects a response.
 *
 * @example
 *   ;```ts
 *   DialogTrigger({ for: "confirm", variant: "destructive", children: "Delete account" })
 *   AlertDialog({
 *     id: "confirm",
 *     children: [
 *       AlertDialogHeader({
 *         children: [
 *           AlertDialogTitle({ children: "Are you absolutely sure?" }),
 *           AlertDialogDescription({
 *             children:
 *               "This action cannot be undone. This will permanently delete your account from our servers.",
 *           }),
 *         ],
 *       }),
 *       AlertDialogFooter({
 *         children: [
 *           Button({
 *             variant: "outline",
 *             onclick: "this.closest('dialog').close()",
 *             children: "Cancel",
 *           }),
 *           AlertDialogAction({ variant: "destructive", children: "Continue" }),
 *         ],
 *       }),
 *     ],
 *   })
 *   ```
 */
export function AlertDialog(
  props: ComponentProps<"dialog"> & {
    id: string
    children?: Html.Element
    class?: string
    size?: "default" | "sm"
  },
) {
  const s = props.size ?? "default"
  return h.dialog
    .attrs({
      id: props.id,
      role: "alertdialog",
      ...omit(props, ["id", "children", "class", "size"]),
      "data-size": s,
      class: `group/alert-dialog-content bg-background fixed top-1/2 left-1/2 z-50 m-0 w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border p-6 shadow-lg outline-none open:grid data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg ${
        props.class ?? ""
      }`,
    })
    .children(props.children)
}

// AlertDialog uses DialogTrigger and DialogClose directly.

export function AlertDialogAction(
  props: ComponentProps<"button"> & {
    for?: string
    variant?: ButtonVariant
    size?: ButtonSize
  },
) {
  const forId = props.for
  const onclick = props.onclick
  const type = props.type
  const variant = props.variant
  const size = props.size
  const children = props.children
  const rest = omit(props, ["class", "for", "onclick", "type", "variant", "size", "children"])
  const onClick =
    onclick ??
    (forId
      ? "if (!('commandForElement' in this)) document.getElementById(this.getAttribute('commandfor')).close()"
      : "this.closest('dialog').close()")
  return h.button
    .attrs({
      type: type ?? "button",
      commandfor: forId,
      command: forId ? "close" : undefined,
      class: buttonClassName({ variant, size, class: props.class }),
      onclick: onClick,
      ...rest,
    })
    .children(children)
}

export function AlertDialogHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: String.raw`grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=AlertDialog\_media]:grid-rows-[auto_auto_1fr] has-data-[slot=AlertDialog\_media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AlertDialogFooter(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function AlertDialogTitle(props: ComponentProps<"h2">) {
  const rest = omit(props, ["class", "children"])
  return h.h2
    .attrs({
      class: `text-lg font-semibold ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function AlertDialogDescription(props: ComponentProps<"p">) {
  const rest = omit(props, ["class", "children"])
  return h.p
    .attrs({
      class: `text-muted-foreground text-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function AlertDialogMedia(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      "data-slot": "AlertDialog_media",
      class: `bg-muted mb-2 inline-flex size-16 items-center justify-center rounded-md sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-8 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

/**
 * A modal panel that slides in from one edge of the screen.
 *
 * @example
 *   ;```ts
 *   DialogTrigger({ for: "nav", variant: "outline", children: "Open" })
 *   Sheet({
 *     id: "nav",
 *     side: "right",
 *     children: [
 *       SheetHeader({
 *         children: [
 *           SheetTitle({ children: "Are you absolutely sure?" }),
 *           SheetDescription({ children: "This action cannot be undone." }),
 *         ],
 *       }),
 *       SheetFooter({
 *         children: Button({
 *           variant: "outline",
 *           onclick: "this.closest('dialog').close()",
 *           children: "Close",
 *         }),
 *       }),
 *     ],
 *   })
 *   ```
 */
export function Sheet(
  props: ComponentProps<"dialog"> & {
    id: string
    side?: "top" | "right" | "bottom" | "left"
    children?: Html.Element
    class?: string
  },
) {
  const side = props.side ?? "right"
  const borders = {
    right: "border-l",
    left: "border-r",
    top: "border-b",
    bottom: "border-t",
  }
  return h.dialog
    .attrs({
      id: props.id,
      "data-slot": "Sheet",
      ...omit(props, ["id", "children", "class", "side"]),
      "data-side": side,
      closedby: "any",
      class: `bg-background z-50 flex-col gap-4 p-0 shadow-lg outline-none open:flex ${borders[side]} ${
        props.class ?? ""
      }`,
    })
    .children(
      props.children,
      DialogClose({ for: props.id }),
      h.script(() => {
        const sheet = document.currentScript?.parentElement as HTMLDialogElement | null
        if (!sheet) return
        let outside = false
        const isOutside = (event: MouseEvent) => {
          const bounds = sheet.getBoundingClientRect()
          return (
            event.target === sheet &&
            (event.clientX < bounds.left ||
              event.clientX > bounds.right ||
              event.clientY < bounds.top ||
              event.clientY > bounds.bottom)
          )
        }
        sheet.addEventListener("pointerdown", (event) => {
          outside =
            event.button === 0 && !event.ctrlKey && !event.defaultPrevented && isOutside(event)
        })
        sheet.addEventListener("pointercancel", () => {
          outside = false
        })
        sheet.addEventListener("click", (event) => {
          const dismiss = outside && !event.defaultPrevented && isOutside(event)
          outside = false
          if (dismiss) sheet.close()
        })
        sheet.addEventListener("close", () => {
          outside = false
        })
      }),
    )
}

export function SheetHeader(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `flex flex-col gap-1.5 p-4 pr-12 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function SheetFooter(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      class: `mt-auto flex flex-col gap-2 p-4 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function SheetTitle(props: ComponentProps<"h2">) {
  const rest = omit(props, ["class", "children"])
  return h.h2
    .attrs({
      class: `text-foreground font-semibold ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function SheetDescription(props: ComponentProps<"p">) {
  const rest = omit(props, ["class", "children"])
  return h.p
    .attrs({
      class: `text-muted-foreground text-sm ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

/**
 * A modal panel that slides up from the bottom of the screen with a drag handle. Reuses Sheet's
 * header/footer/title/description components.
 *
 * @example
 *   ;```ts
 *   DialogTrigger({ for: "dr-1", children: "Open" })
 *   Drawer({
 *     id: "dr-1",
 *     children: [
 *       SheetHeader({
 *         children: [
 *           SheetTitle({ children: "Are you absolutely sure?" }),
 *           SheetDescription({ children: "This action cannot be undone." }),
 *         ],
 *       }),
 *       SheetFooter({
 *         children: [
 *           Button({ children: "Submit" }),
 *           Button({
 *             variant: "outline",
 *             onclick: "this.closest('dialog').close()",
 *             children: "Cancel",
 *           }),
 *         ],
 *       }),
 *     ],
 *   })
 *   ```
 */
export function Drawer(props: ComponentProps<"dialog"> & { id: string }) {
  return h.dialog
    .attrs({
      id: props.id,
      "data-slot": "Drawer",
      ...omit(props, ["id", "children", "class"]),
      closedby: "any",
      class: `group/drawer-content bg-background z-50 flex-col rounded-t-lg border-t p-0 outline-none open:flex ${
        props.class ?? ""
      }`,
    })
    .children(
      h.button
        .attrs({
          type: "button",
          "data-slot": "Drawer_handle",
          "aria-label": "Close drawer",
          class:
            "mx-auto flex h-10 w-32 shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none select-none active:cursor-grabbing",
        })
        .children(h.span.class("bg-muted h-2 w-[100px] rounded-full")),
      props.children,
      h.script(() => {
        const drawer = document.currentScript?.parentElement as HTMLDialogElement | null
        const handle = drawer?.querySelector<HTMLButtonElement>("[data-slot=Drawer_handle]")
        if (!drawer || !handle) return
        let pointer: number | undefined
        let start = 0
        let distance = 0
        let dragged = false
        let transform = ""
        let priority = ""
        const reset = () => {
          pointer = undefined
          drawer.style.setProperty("transform", transform, priority)
        }
        handle.addEventListener("pointerdown", (event) => {
          if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return
          event.preventDefault()
          pointer = event.pointerId
          start = event.clientY
          distance = 0
          dragged = false
          transform = drawer.style.getPropertyValue("transform")
          priority = drawer.style.getPropertyPriority("transform")
          handle.setPointerCapture(event.pointerId)
        })
        handle.addEventListener("pointermove", (event) => {
          if (event.pointerId !== pointer) return
          distance = Math.max(0, event.clientY - start)
          dragged ||= Math.abs(event.clientY - start) > 4
          drawer.style.transform = `translateY(${distance}px)`
        })
        handle.addEventListener("pointerup", (event) => {
          if (event.pointerId !== pointer) return
          const dismiss = distance >= 80
          reset()
          handle.releasePointerCapture(event.pointerId)
          if (dismiss) drawer.close()
        })
        handle.addEventListener("pointercancel", (event) => {
          if (event.pointerId === pointer) reset()
        })
        handle.addEventListener("lostpointercapture", () => {
          if (pointer !== undefined) reset()
        })
        handle.addEventListener("click", (event) => {
          if (dragged && event.detail !== 0) event.preventDefault()
          else drawer.close()
        })
        drawer.addEventListener("close", () => {
          if (pointer !== undefined) reset()
        })
      }),
    )
}

type PopoverSide = "top" | "right" | "bottom" | "left"
type PopoverAlign = "start" | "center" | "end"

const popoverSideArea: Record<PopoverSide, Record<PopoverAlign, string>> = {
  bottom: { start: "bottom span-right", center: "bottom", end: "bottom span-left" },
  top: { start: "top span-right", center: "top", end: "top span-left" },
  right: { start: "right span-bottom", center: "right", end: "right span-top" },
  left: { start: "left span-bottom", center: "left", end: "left span-top" },
}

const popoverGap: Record<PopoverSide, string> = {
  top: "margin-bottom: 4px",
  right: "margin-left: 4px",
  bottom: "margin-top: 4px",
  left: "margin-right: 4px",
}

/**
 * Displays rich content in a portal, anchored to a trigger button.
 *
 * The trigger must declare `anchor-name: --<id>` (matching the Popover's `id`) using
 * `PopoverTrigger({ for: id })` or by setting `style` and `popovertarget` on a `Button`.
 *
 * @example
 *   ;```ts
 *   PopoverTrigger({ for: "pop", children: "Open" })
 *   Popover({
 *     id: "pop",
 *     children: h.div
 *       .class("flex flex-col gap-1 text-sm")
 *       .children(
 *         h.h3.class("font-medium").children("Title"),
 *         h.p.class("text-muted-foreground").children("Description."),
 *       ),
 *   })
 *   ```
 */
export function PopoverTrigger(
  props: ComponentProps<"button"> & {
    for: string
    variant?: ButtonVariant
    size?: ButtonSize
  },
) {
  const forId = props.for
  const type = props.type
  const variant = props.variant
  const size = props.size
  const style = props.style
  const children = props.children
  const rest = omit(props, ["class", "for", "type", "variant", "size", "style", "children"])
  const anchorStyle = `anchor-name: --${forId};`
  return h.button
    .attrs({
      type: type ?? "button",
      popovertarget: forId,
      class: buttonClassName({ variant, size, class: props.class }),
      style: style ? `${anchorStyle} ${style}` : anchorStyle,
      ...rest,
    })
    .children(children)
}

export function Popover(props: {
  id: string
  side?: PopoverSide
  align?: PopoverAlign
  children?: Html.Element
  class?: string
}) {
  const side = props.side ?? "bottom"
  const align = props.align ?? "center"
  return h.div
    .attrs({
      id: props.id,
      popover: "auto",
      class: `bg-popover text-popover-foreground z-50 w-72 rounded-md border p-4 shadow-md outline-hidden ${
        props.class ?? ""
      }`,
      style: `position-anchor: --${props.id}; position-area: ${popoverSideArea[side][align]}; ${popoverGap[side]};`,
    })
    .children(props.children)
}

/**
 * Displays a menu of actions, anchored to a trigger button.
 *
 * The trigger must declare `anchor-name: --<id>` (matching the DropdownMenu's `id`) using
 * `PopoverTrigger({ for: id })` or by setting `style` and `popovertarget` on a `Button`.
 *
 * @example
 *   ;```ts
 *   PopoverTrigger({ for: "menu", children: "Open" })
 *   DropdownMenu({
 *     id: "menu",
 *     children: [
 *       DropdownMenuLabel({ children: "My Account" }),
 *       DropdownMenuItem({ children: "Profile" }),
 *       DropdownMenuSeparator({}),
 *       DropdownMenuItem({ children: "Log out" }),
 *     ],
 *   })
 *   ```
 */
export function DropdownMenu(props: {
  id: string
  side?: PopoverSide
  align?: PopoverAlign
  labelledBy?: string
  children?: Html.Element
  class?: string
}) {
  const side = props.side ?? "bottom"
  const align = props.align ?? "start"
  return h.div
    .attrs({
      id: props.id,
      popover: "auto",
      role: "menu",
      "aria-labelledby": props.labelledBy,
      tabindex: -1,
      class: `bg-popover text-popover-foreground z-50 min-w-[8rem] overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md outline-none ${
        props.class ?? ""
      }`,
      style: `position-anchor: --${props.id}; position-area: ${popoverSideArea[side][align]}; ${
        popoverGap[side]
      }; min-width: anchor-size(width);`,
    })
    .children(props.children, h.script(menuScript))
}

export function DropdownMenuGroup(props: ComponentProps<"div">) {
  return h.div.attrs({ role: "group", ...omit(props, ["children"]) }).children(props.children)
}

export function DropdownMenuItem(
  props: ComponentProps<"button"> & {
    inset?: boolean
    variant?: "default" | "destructive"
  },
) {
  const inset = props.inset
  const variant = props.variant
  const type = props.type
  const rest = omit(props, ["class", "inset", "variant", "type", "children"])
  const v = variant ?? "default"
  return h.button
    .attrs({
      type: type ?? "button",
      role: "menuitem",
      tabindex: -1,
      "data-slot": "DropdownMenu_item",
      "data-inset": inset ? "true" : undefined,
      "data-variant": v,
      class: `focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:hover:bg-destructive/10 [&_svg:not([class*='text-'])]:text-muted-foreground relative flex min-h-11 w-full cursor-default items-center gap-2 rounded-sm px-3 py-1.5 text-sm whitespace-nowrap outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[inset=true]:pl-8 md:min-h-0 md:px-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function DropdownMenuCheckboxItem(props: ComponentProps<"button"> & { checked?: boolean }) {
  const rest = omit(props, ["class", "checked", "type", "children"])
  return h.button
    .attrs({
      type: props.type ?? "button",
      role: "menuitemcheckbox",
      tabindex: -1,
      "data-slot": "DropdownMenu_checkboxItem",
      "data-state": props.checked ? "checked" : "unchecked",
      "aria-checked": props.checked ? "true" : "false",
      onclick:
        "const checked = this.getAttribute('aria-checked') !== 'true'; this.setAttribute('aria-checked', String(checked)); this.dataset.state = checked ? 'checked' : 'unchecked'",
      class: `focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none disabled:pointer-events-none disabled:opacity-50 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      h.span
        .class(
          "pointer-events-none absolute left-2 flex size-3.5 items-center justify-center [[data-state=unchecked]_&]:invisible",
        )
        .children(Svg({ class: "size-4", children: h.path.attrs({ d: "M20 6 9 17l-5-5" }) })),
      props.children,
    )
}

export function DropdownMenuRadioGroup(props: ComponentProps<"div">) {
  return h.div
    .attrs({
      "data-slot": "DropdownMenu_radioGroup",
      role: "group",
      ...omit(props, ["children"]),
    })
    .children(props.children)
}

export function DropdownMenuRadioItem(props: ComponentProps<"button"> & { checked?: boolean }) {
  const rest = omit(props, ["class", "checked", "type", "children"])
  return h.button
    .attrs({
      type: props.type ?? "button",
      role: "menuitemradio",
      tabindex: -1,
      "data-slot": "DropdownMenu_radioItem",
      "data-state": props.checked ? "checked" : "unchecked",
      "aria-checked": props.checked ? "true" : "false",
      onclick:
        "for (const item of this.closest('[data-slot=DropdownMenu_radioGroup]').querySelectorAll('[role=menuitemradio]')) { const checked = item === this; item.setAttribute('aria-checked', String(checked)); item.dataset.state = checked ? 'checked' : 'unchecked' }",
      class: `focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none disabled:pointer-events-none disabled:opacity-50 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      h.span
        .class(
          "pointer-events-none absolute left-2 flex size-3.5 items-center justify-center [[data-state=unchecked]_&]:invisible",
        )
        .children(
          Svg({
            class: "size-2 fill-current",
            children: h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
          }),
        ),
      props.children,
    )
}

export function DropdownMenuLabel(props: ComponentProps<"div"> & { inset?: boolean }) {
  const inset = props.inset
  const rest = omit(props, ["class", "inset", "children"])
  return h.div
    .attrs({
      "data-inset": inset ? "true" : undefined,
      class: `px-2 py-1.5 text-sm font-medium data-[inset=true]:pl-8 ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DropdownMenuSeparator(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      role: "separator",
      class: `bg-border -mx-1 my-1 h-px ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DropdownMenuShortcut(props: ComponentProps<"span">) {
  const rest = omit(props, ["class", "children"])
  return h.span
    .attrs({
      class: `text-muted-foreground ml-auto text-xs tracking-widest ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function DropdownMenuSub(props: ComponentProps<"div">) {
  return h.div.attrs(omit(props, ["children"])).children(props.children)
}

export function DropdownMenuSubTrigger(
  props: ComponentProps<"button"> & { for: string; inset?: boolean },
) {
  const forId = props.for
  const inset = props.inset
  const type = props.type
  const children = props.children
  const rest = omit(props, ["class", "for", "inset", "type", "children"])
  return h.button
    .attrs({
      type: type ?? "button",
      popovertarget: forId,
      role: "menuitem",
      "aria-haspopup": "menu",
      "aria-controls": forId,
      "aria-expanded": "false",
      tabindex: -1,
      "data-slot": "DropdownMenu_subTrigger",
      style: `anchor-name: --${forId};`,
      "data-inset": inset ? "true" : undefined,
      class: `focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset=true]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      children,
      Svg({ class: "ml-auto size-4", children: h.path.attrs({ d: "m9 18 6-6-6-6" }) }),
    )
}

export function DropdownMenuSubContent(props: {
  id: string
  for: string
  children?: Html.Element
  class?: string
}) {
  return h.div
    .attrs({
      id: props.id,
      popover: "auto",
      role: "menu",
      tabindex: -1,
      class: `bg-popover text-popover-foreground z-50 min-w-[8rem] overflow-hidden rounded-md border p-1 shadow-lg outline-none ${
        props.class ?? ""
      }`,
      style: `position-anchor: --${props.for}; position-area: right span-bottom; ${popoverGap.right};`,
    })
    .children(props.children, h.script(menuScript))
}

/** Displays a menu of actions triggered by a right click. */
export function ContextMenu(props: { children?: Html.Element }) {
  return [props.children]
}

export function ContextMenuTrigger(props: ComponentProps<"div"> & { for: string }) {
  const forId = props.for
  const children = props.children
  const rest = omit(props, ["class", "for", "children"])
  return h.div.attrs({ "data-context-menu-target": forId, class: props.class, ...rest }).children(
    children,
    h.script(() => {
      const d = window.document
      const script = d.currentScript
      const trigger = script && script.parentElement
      if (!trigger) return
      const targetId = trigger.getAttribute("data-context-menu-target")
      if (!targetId) return
      trigger.addEventListener("contextmenu", function (e: MouseEvent) {
        const menu = d.getElementById(targetId)
        if (!menu) return
        e.preventDefault()
        const bounds = trigger.getBoundingClientRect()
        menu.style.position = "fixed"
        menu.style.positionAnchor = "auto"
        menu.style.setProperty("position-area", "none")
        menu.style.left = (e.clientX || bounds.left) + "px"
        menu.style.top = (e.clientY || bounds.bottom) + "px"
        menu.style.margin = "0"
        const open = () =>
          setTimeout(() => {
            if (menu.isConnected) menu.showPopover()
          }, 0)
        // macOS dispatches contextmenu before release; pointerup would light-dismiss a menu opened here.
        if (e.buttons) d.addEventListener("pointerup", open, { once: true })
        else open()
      })
    }),
  )
}

// ContextMenu items reuse DropdownMenuItem, DropdownMenuCheckboxItem, etc.
// directly — the popover content shape is identical.

/**
 * A visually persistent menu common in desktop applications that provides quick access to a
 * consistent set of commands.
 */
export function Menubar(props: ComponentProps<"div">) {
  const rest = omit(props, ["class", "children"])
  return h.div
    .attrs({
      role: "menubar",
      class: `bg-background flex h-9 items-center gap-1 rounded-md border p-1 shadow-xs ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function MenubarMenu(props: ComponentProps<"div">) {
  return h.div.attrs({ class: "relative", ...omit(props, ["children"]) }).children(props.children)
}

export function MenubarTrigger(props: ComponentProps<"button"> & { for: string }) {
  const forId = props.for
  const type = props.type
  const children = props.children
  const rest = omit(props, ["class", "for", "type", "children"])
  return h.button
    .attrs({
      type: type ?? "button",
      id: `${forId}-trigger`,
      popovertarget: forId,
      style: `anchor-name: --${forId};`,
      class: `focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground flex items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden select-none ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(children)
}

// Menubar items reuse DropdownMenuItem, DropdownMenuCheckboxItem, etc.
// directly — the popover content shape is identical.

/**
 * Rich preview shown on hover/focus of a trigger element. Trigger is resolved once on mount:
 * swapping the trigger after load won't rewire, and removing the card while the trigger remains
 * leaks listeners (no-op on hover).
 *
 * @example
 *   ;```ts
 *   h.a.attrs({ id: "hc1-link", href: "/v" }).children("Vercel")
 *   HoverCard({ for: "hc1-link", id: "hc1", children: "The React framework, by @vercel." })
 *   ```
 */
export function HoverCard(props: {
  id: string
  for: string
  side?: PopoverSide
  align?: PopoverAlign
  children?: Html.Element
  class?: string
}) {
  const side = props.side ?? "bottom"
  const align = props.align ?? "center"
  return h.div
    .attrs({
      id: props.id,
      popover: "manual",
      "data-trigger": props.for,
      class: `bg-popover text-popover-foreground z-50 w-64 rounded-md border p-4 shadow-md outline-hidden ${
        props.class ?? ""
      }`,
      style: `position-area: ${popoverSideArea[side][align]}; ${popoverGap[side]};`,
    })
    .children(
      props.children,
      h.script(() => {
        const d = window.document
        const script = d.currentScript
        const card = script && script.parentElement
        if (!card) return
        const triggerId = card.getAttribute("data-trigger")
        if (!triggerId) return
        const trigger = d.getElementById(triggerId)
        if (!trigger) return
        // popover="manual" has no implicit invoker anchor — wire it up via named anchor.
        const anchorName = `--${triggerId}`
        trigger.style.setProperty("anchor-name", anchorName)
        card.style.setProperty("position-anchor", anchorName)
        let openTimer: ReturnType<typeof setTimeout> | null = null
        let closeTimer: ReturnType<typeof setTimeout> | null = null
        const open = function () {
          if (closeTimer) {
            clearTimeout(closeTimer)
            closeTimer = null
          }
          openTimer = setTimeout(function () {
            if (!card.isConnected) return
            if (!card.matches(":popover-open")) card.showPopover()
          }, 200)
        }
        const close = function () {
          if (openTimer) {
            clearTimeout(openTimer)
            openTimer = null
          }
          closeTimer = setTimeout(function () {
            if (!card.isConnected) return
            if (card.matches(":popover-open")) card.hidePopover()
          }, 150)
        }
        trigger.addEventListener("mouseenter", open)
        trigger.addEventListener("mouseleave", close)
        trigger.addEventListener("focus", open)
        trigger.addEventListener("blur", close)
        card.addEventListener("mouseenter", function () {
          if (closeTimer) {
            clearTimeout(closeTimer)
            closeTimer = null
          }
        })
        card.addEventListener("mouseleave", close)
      }),
    )
}

/**
 * A small label shown when the user hovers or focuses the trigger element. Trigger is resolved once
 * on mount: swapping the trigger after load won't rewire, and removing the tooltip while the
 * trigger remains leaks listeners (no-op on hover).
 *
 * @example
 *   ;```ts
 *   Button({ id: "t1-btn", children: "Hover me" })
 *   Tooltip({ for: "t1-btn", id: "t1", children: "Add to library" })
 *   ```
 */
export function Tooltip(props: {
  id: string
  for: string
  side?: PopoverSide
  align?: PopoverAlign
  children?: Html.Element
  class?: string
}) {
  const side = props.side ?? "top"
  const align = props.align ?? "center"
  return h.div
    .attrs({
      id: props.id,
      popover: "manual",
      "data-trigger": props.for,
      class: `bg-foreground text-background z-50 w-fit rounded-md px-3 py-1.5 text-xs text-balance outline-none ${
        props.class ?? ""
      }`,
      style: `position-area: ${popoverSideArea[side][align]}; ${popoverGap[side]};`,
    })
    .children(
      props.children,
      h.script(() => {
        const d = window.document
        const script = d.currentScript
        const tip = script && script.parentElement
        if (!tip) return
        const triggerId = tip.getAttribute("data-trigger")
        if (!triggerId) return
        const trigger = d.getElementById(triggerId)
        if (!trigger) return
        const anchorName = `--${triggerId}`
        trigger.style.setProperty("anchor-name", anchorName)
        tip.style.setProperty("position-anchor", anchorName)
        let openTimer: ReturnType<typeof setTimeout> | null = null
        const open = function () {
          openTimer = setTimeout(function () {
            if (!tip.isConnected) return
            if (!tip.matches(":popover-open")) tip.showPopover()
          }, 100)
        }
        const close = function () {
          if (openTimer) {
            clearTimeout(openTimer)
            openTimer = null
          }
          if (!tip.isConnected) return
          if (tip.matches(":popover-open")) tip.hidePopover()
        }
        trigger.addEventListener("mouseenter", open)
        trigger.addEventListener("mouseleave", close)
        trigger.addEventListener("focus", open)
        trigger.addEventListener("blur", close)
        window.addEventListener("scroll", close, true)
        window.addEventListener("wheel", close, { passive: true })
        window.addEventListener("resize", close)
      }),
    )
}

/** A set of layered sections of content — known as tab panels — that are displayed one at a time. */
export function Tabs(
  props: ComponentProps<"div"> & {
    name: string
    orientation?: "horizontal" | "vertical"
  },
) {
  const orientation = props.orientation
  const rest = omit(props, ["class", "name", "orientation", "children"])
  const o = orientation ?? "horizontal"
  return h.div
    .attrs({
      "data-slot": "Tabs",
      "data-orientation": o,
      class: `group/tabs flex gap-2 data-[orientation=horizontal]:flex-col ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function TabsList(props: ComponentProps<"div"> & { variant?: "default" | "line" }) {
  const variant = props.variant
  const rest = omit(props, ["class", "variant", "children"])
  const v = variant ?? "default"
  const variants = {
    default: "bg-muted",
    line: "gap-1 bg-transparent",
  }
  return h.div
    .attrs({
      "data-variant": v,
      role: "tablist",
      class: `group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center rounded-lg p-[3px] group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none ${
        variants[v]
      } ${props.class ?? ""}`,
      ...rest,
    })
    .children(props.children)
}

export function TabsTrigger(
  props: ComponentProps<"label"> & {
    name: string
    value: string
    checked?: boolean
  },
) {
  const name = props.name
  const value = props.value
  const checked = props.checked
  const children = props.children
  const rest = omit(props, ["class", "name", "value", "checked", "children"])
  return h.label
    .attrs({
      class: `text-foreground/60 hover:text-foreground has-[:checked]:bg-background has-[:checked]:text-foreground has-[:focus-visible]:border-ring has-[:focus-visible]:ring-ring/50 after:bg-foreground relative inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start group-data-[variant=line]/tabs-list:bg-transparent after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=default]/tabs-list:has-[:checked]:shadow-sm group-data-[variant=line]/tabs-list:has-[:checked]:bg-transparent group-data-[variant=line]/tabs-list:has-[:checked]:shadow-none group-data-[variant=line]/tabs-list:has-[:checked]:after:opacity-100 has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50 has-[:focus-visible]:ring-[3px] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      h.input.attrs({
        type: "radio",
        class: "peer sr-only",
        name,
        value,
        checked,
        "data-tabs-name": name,
        "data-tabs-value": value,
      }),
      children,
    )
}

export function TabsContent(props: ComponentProps<"div"> & { name: string; value: string }) {
  const name = props.name
  const value = props.value
  const rest = omit(props, ["class", "name", "value", "children"])
  return h.div
    .attrs({
      "data-slot": "Tabs_content",
      "data-tabs-name": name,
      "data-tabs-value": value,
      hidden: true,
      class: `flex-1 outline-none ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      props.children,
      h.script(() => {
        const d = window.document
        const script = d.currentScript
        const panel = script && script.parentElement
        if (!panel) return
        const groupName = panel.getAttribute("data-tabs-name")
        const groupValue = panel.getAttribute("data-tabs-value")
        if (!groupName || !groupValue) return
        const sync = function () {
          const trigger = d.querySelector<HTMLInputElement>(
            `input[type=radio][data-tabs-name="${groupName}"]:checked`,
          )
          const active = trigger ? trigger.value : null
          if (active === null) {
            panel.hidden = false
          } else {
            panel.hidden = active !== groupValue
          }
        }
        d.querySelectorAll(`input[type=radio][data-tabs-name="${groupName}"]`).forEach(function (
          el: Element,
        ) {
          el.addEventListener("change", sync)
        })
        sync()
      }),
    )
}

type ToggleVariant = "default" | "outline"
type ToggleSize = "default" | "sm" | "lg"

const toggleBase =
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none cursor-pointer hover:bg-muted hover:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50 has-[:checked]:bg-accent has-[:checked]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

const toggleVariants: Record<ToggleVariant, string> = {
  default: "bg-transparent",
  outline:
    "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
}

const toggleSizes: Record<ToggleSize, string> = {
  default: "h-9 min-w-9 px-2",
  sm: "h-8 min-w-8 px-1.5",
  lg: "h-10 min-w-10 px-2.5",
}

/**
 * A two-state button that can be either on or off.
 *
 * @example
 *   ;```ts
 *   Toggle({ children: "Toggle" })
 *   ```
 */
export function Toggle(
  props: Omit<Html.Attributes<"input">, "size"> & {
    variant?: ToggleVariant
    size?: ToggleSize
    children?: Html.Element
  },
) {
  const variant = props.variant
  const size = props.size
  const children = props.children
  const rest = omit(props, ["class", "variant", "size", "type", "children"])
  const v = variant ?? "default"
  const s = size ?? "default"
  return h.label
    .attrs({
      "data-slot": "Toggle",
      "data-variant": v,
      "data-size": s,
      class: `${toggleBase} ${toggleVariants[v]} ${toggleSizes[s]} ${props.class ?? ""}`,
    })
    .children(h.input.attrs({ type: "checkbox", class: "peer sr-only", ...rest }), children)
}

/** A set of two-state buttons that can be toggled on or off. */
export function ToggleGroup(
  props: ComponentProps<"div"> & {
    variant?: ToggleVariant
    size?: ToggleSize
    spacing?: number
  },
) {
  const variant = props.variant
  const size = props.size
  const spacing = props.spacing
  const style = props.style
  const rest = omit(props, ["class", "variant", "size", "spacing", "style", "children"])
  const v = variant ?? "default"
  const s = size ?? "default"
  const sp = spacing ?? 0
  const mergedStyle = `--gap: ${sp};${style ? ` ${style}` : ""}`
  return h.div
    .attrs({
      role: "group",
      "data-slot": "ToggleGroup",
      "data-variant": v,
      "data-size": s,
      "data-spacing": sp,
      style: mergedStyle,
      class: `group/toggle-group flex w-fit items-center gap-(--gap) rounded-md data-[spacing=0]:data-[variant=outline]:shadow-xs ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(props.children)
}

export function ToggleGroupItem(
  props: Omit<Html.Attributes<"input">, "size"> & {
    variant?: ToggleVariant
    size?: ToggleSize
    children?: Html.Element
  },
) {
  const variant = props.variant
  const size = props.size
  const type = props.type
  const children = props.children
  const rest = omit(props, ["class", "variant", "size", "type", "children"])
  const v = variant ?? "default"
  const s = size ?? "default"
  const t = type ?? "checkbox"
  return h.label
    .attrs({
      "data-variant": v,
      "data-size": s,
      class: `${toggleBase} ${toggleVariants[v]} ${
        toggleSizes[s]
      } w-auto min-w-0 shrink-0 px-3 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:shadow-none group-data-[spacing=0]/toggle-group:first:rounded-l-md group-data-[spacing=0]/toggle-group:last:rounded-r-md focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:data-[variant=outline]:border-l-0 group-data-[spacing=0]/toggle-group:data-[variant=outline]:first:border-l ${
        props.class ?? ""
      }`,
    })
    .children(h.input.attrs({ type: t, class: "peer sr-only", ...rest }), children)
}

// No Form*. Compose forms with Field/FieldGroup/FieldLabel/FieldDescription/FieldError
// and native form validation.

// No Select*. Use NativeSelect with native option and optgroup elements.

/**
 * An opinionated toast component to display a transient message to the user.
 *
 * @example
 *   ;```ts
 *   Toast({ title: "Event has been created." })
 *   ```
 *
 * @example
 *   destructive toast with description
 *
 *   ```ts
 *   Toast({
 *   variant: "error",
 *   title: "Something went wrong",
 *   description: "Please try again.",
 *   position: "top-right",
 *   })
 *   ```
 */
export function Toast(props: {
  title?: string
  description?: string
  variant?: "default" | "success" | "info" | "warning" | "error"
  duration?: number
  position?:
    "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"
  class?: string
  children?: Html.Element
}) {
  const variant = props.variant ?? "default"
  const duration = props.duration ?? 4000
  const position = props.position ?? "bottom-right"
  const iconColor = {
    default: "text-foreground",
    success: "text-emerald-600",
    info: "text-sky-600",
    warning: "text-amber-600",
    error: "text-destructive",
  }[variant]
  const iconPath = {
    default: h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    success: [
      h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
      h.path.attrs({ d: "m9 12 2 2 4-4" }),
    ],
    info: [
      h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
      h.path.attrs({ d: "M12 16v-4" }),
      h.path.attrs({ d: "M12 8h.01" }),
    ],
    warning: [
      h.path.attrs({
        d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z",
      }),
      h.path.attrs({ d: "M12 9v4" }),
      h.path.attrs({ d: "M12 17h.01" }),
    ],
    error: [
      h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
      h.path.attrs({ d: "m15 9-6 6" }),
      h.path.attrs({ d: "m9 9 6 6" }),
    ],
  }[variant]
  return h.li
    .attrs({
      "data-slot": "Toast",
      role: "status",
      "aria-live": "polite",
      "data-variant": variant,
      "data-duration": duration,
      "data-position": position,
      class: `bg-popover text-popover-foreground pointer-events-auto flex w-full items-center gap-1.5 rounded-[10px] border p-4 text-[13px] font-medium shadow-[0_4px_12px_rgba(0,0,0,0.1)] ${
        props.class ?? ""
      }`,
      style: "opacity:0;transform:translateY(-100%);transition:opacity 400ms,transform 400ms;",
    })
    .children(
      Svg({ class: `mr-1 size-4 shrink-0 ${iconColor}`, children: iconPath }),
      h.div
        .class("flex flex-1 flex-col gap-1")
        .children(
          props.title ? h.div.class("leading-[1.5]").children(props.title) : null,
          props.description
            ? h.div
                .class("text-muted-foreground text-[13px] leading-[1.5] font-normal")
                .children(props.description)
            : null,
          props.children,
        ),
      h.script(() => {
        const doc = window.document
        const script = doc.currentScript
        const toast = script && (script.parentElement as HTMLElement | null)
        if (!toast) return
        const pos = toast.getAttribute("data-position") || "bottom-right"
        const positionClasses: Record<string, string> = {
          "top-left": "top-6 left-6 items-start",
          "top-center": "top-6 left-1/2 -translate-x-1/2 items-center",
          "top-right": "top-6 right-6 items-end",
          "bottom-left": "bottom-6 left-6 items-start",
          "bottom-center": "bottom-6 left-1/2 -translate-x-1/2 items-center",
          "bottom-right": "bottom-6 right-6 items-end",
        }
        let toaster = doc.querySelector<HTMLElement>(`[data-slot=Toaster][data-position="${pos}"]`)
        if (!toaster) {
          toaster = doc.createElement("ol")
          toaster.setAttribute("data-slot", "Toaster")
          toaster.setAttribute("data-position", pos)
          toaster.style.setProperty("--toaster-width", "356px")
          toaster.className =
            "pointer-events-none fixed z-[100] flex w-(--toaster-width) max-w-[calc(100%-2rem)] flex-col gap-[14px] outline-none " +
            (positionClasses[pos] || positionClasses["bottom-right"])
          doc.body.appendChild(toaster)
        }
        const startsTop = pos.indexOf("top") === 0
        if (startsTop) toaster.appendChild(toast)
        else toaster.insertBefore(toast, toaster.firstChild)
        const enterFrom = startsTop ? "translateY(-100%)" : "translateY(100%)"
        toast.style.transform = enterFrom
        requestAnimationFrame(() => {
          toast.style.opacity = "1"
          toast.style.transform = "translateY(0)"
        })
        const dur = parseInt(toast.getAttribute("data-duration") || "4000", 10)
        if (dur > 0) {
          setTimeout(function () {
            toast.style.opacity = "0"
            toast.style.transform = enterFrom
            setTimeout(function () {
              toast.remove()
              if (toaster && toaster.children.length === 0) toaster.remove()
            }, 400)
          }, dur)
        }
      }),
    )
}

/** Accessible resizable panel groups and layouts with keyboard support. */
export function ResizablePanelGroup(
  props: ComponentProps<"div"> & { direction?: "horizontal" | "vertical" },
) {
  const direction = props.direction
  const children = props.children
  const rest = omit(props, ["class", "direction", "children"])
  const d = direction ?? "horizontal"
  return h.div
    .attrs({
      "data-direction": d,
      "aria-orientation": d,
      class: `flex h-full w-full ${d === "vertical" ? "flex-col" : ""} ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      children,
      h.script(() => {
        const doc = window.document
        const script = doc.currentScript
        const group = script && script.parentElement
        if (!group) return
        const isVertical = group.getAttribute("data-direction") === "vertical"
        const sizeProp = isVertical ? "offsetHeight" : "offsetWidth"
        const clientProp = isVertical ? "clientY" : "clientX"
        let dragging: {
          handle: Element
          prev: HTMLElement
          next: HTMLElement
          total: number
          start: number
          startPrev: number
          prevMin: number
          prevMax: number
          nextMin: number
          nextMax: number
        } | null = null
        group.addEventListener("pointerdown", function (e) {
          const handle = (e.target as Element).closest("[data-slot=Resizable_handle]")
          if (!handle || !group.contains(handle)) return
          const prev = handle.previousElementSibling as HTMLElement | null
          const next = handle.nextElementSibling as HTMLElement | null
          if (!prev || !next) return
          e.preventDefault()
          handle.setPointerCapture(e.pointerId)
          const total = prev[sizeProp] + next[sizeProp]
          const start = e[clientProp]
          const startPrev = prev[sizeProp]
          const prevMin = parseFloat(prev.getAttribute("data-min-size") || "0")
          const prevMax = parseFloat(prev.getAttribute("data-max-size") || "100")
          const nextMin = parseFloat(next.getAttribute("data-min-size") || "0")
          const nextMax = parseFloat(next.getAttribute("data-max-size") || "100")
          dragging = {
            handle,
            prev,
            next,
            total,
            start,
            startPrev,
            prevMin,
            prevMax,
            nextMin,
            nextMax,
          }
        })
        group.addEventListener("pointermove", function (e) {
          if (!dragging) return
          const delta = e[clientProp] - dragging.start
          const newPrevPx = Math.max(0, Math.min(dragging.total, dragging.startPrev + delta))
          let prevPct = (newPrevPx / dragging.total) * 100
          let nextPct = 100 - prevPct
          if (prevPct < dragging.prevMin) {
            prevPct = dragging.prevMin
            nextPct = 100 - prevPct
          }
          if (prevPct > dragging.prevMax) {
            prevPct = dragging.prevMax
            nextPct = 100 - prevPct
          }
          if (nextPct < dragging.nextMin) {
            nextPct = dragging.nextMin
            prevPct = 100 - nextPct
          }
          if (nextPct > dragging.nextMax) {
            nextPct = dragging.nextMax
            prevPct = 100 - nextPct
          }
          dragging.prev.style.flex = prevPct + " 1 0"
          dragging.next.style.flex = nextPct + " 1 0"
        })
        const stop = function (e: PointerEvent) {
          if (!dragging) return
          try {
            dragging.handle.releasePointerCapture(e.pointerId)
          } catch {}
          dragging = null
        }
        group.addEventListener("pointerup", stop)
        group.addEventListener("pointercancel", stop)
        group.addEventListener("keydown", function (e) {
          const handle = (e.target as Element).closest("[data-slot=Resizable_handle]")
          if (!handle || !group.contains(handle)) return
          const prev = handle.previousElementSibling as HTMLElement | null
          const next = handle.nextElementSibling as HTMLElement | null
          if (!prev || !next) return
          const decrease = isVertical ? "ArrowUp" : "ArrowLeft"
          const increase = isVertical ? "ArrowDown" : "ArrowRight"
          if (e.key !== decrease && e.key !== increase) return
          e.preventDefault()
          const dir = e.key === increase ? 1 : -1
          const total = prev[sizeProp] + next[sizeProp]
          const stepPct = 5
          const curPct = (prev[sizeProp] / total) * 100
          const prevMin = parseFloat(prev.getAttribute("data-min-size") || "0")
          const prevMax = parseFloat(prev.getAttribute("data-max-size") || "100")
          const nextMin = parseFloat(next.getAttribute("data-min-size") || "0")
          const nextMax = parseFloat(next.getAttribute("data-max-size") || "100")
          let prevPct = Math.max(0, Math.min(100, curPct + dir * stepPct))
          let nextPct = 100 - prevPct
          if (prevPct < prevMin) {
            prevPct = prevMin
            nextPct = 100 - prevPct
          }
          if (prevPct > prevMax) {
            prevPct = prevMax
            nextPct = 100 - prevPct
          }
          if (nextPct < nextMin) {
            nextPct = nextMin
            prevPct = 100 - nextPct
          }
          if (nextPct > nextMax) {
            nextPct = nextMax
            prevPct = 100 - nextPct
          }
          prev.style.flex = prevPct + " 1 0"
          next.style.flex = nextPct + " 1 0"
        })
      }),
    )
}

export function ResizablePanel(
  props: ComponentProps<"div"> & {
    defaultSize?: number
    minSize?: number
    maxSize?: number
  },
) {
  const defaultSize = props.defaultSize
  const minSize = props.minSize
  const maxSize = props.maxSize
  const style = props.style
  const rest = omit(props, ["class", "defaultSize", "minSize", "maxSize", "style", "children"])
  const grow = defaultSize ?? 1
  const flexStyle = `flex: ${grow} 1 0;${style ? ` ${style}` : ""}`
  return h.div
    .attrs({
      "data-slot": "Resizable_panel",
      "data-min-size": minSize ?? 0,
      "data-max-size": maxSize ?? 100,
      class: `overflow-hidden ${props.class ?? ""}`,
      style: flexStyle,
      ...rest,
    })
    .children(props.children)
}

export function ResizableHandle(props: ComponentProps<"div"> & { withHandle?: boolean }) {
  const withHandle = props.withHandle
  const children = props.children
  const rest = omit(props, ["class", "withHandle", "children"])
  return h.div
    .attrs({
      "data-slot": "Resizable_handle",
      role: "separator",
      tabindex: 0,
      class: `bg-border focus-visible:ring-ring relative flex w-px cursor-col-resize touch-none items-center justify-center after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-offset-1 focus-visible:outline-hidden [[data-direction=vertical]_&]:h-px [[data-direction=vertical]_&]:w-full [[data-direction=vertical]_&]:cursor-row-resize [[data-direction=vertical]_&]:after:left-0 [[data-direction=vertical]_&]:after:h-1 [[data-direction=vertical]_&]:after:w-full [[data-direction=vertical]_&]:after:translate-x-0 [[data-direction=vertical]_&]:after:-translate-y-1/2 [[data-direction=vertical]_&>div]:rotate-90 ${
        props.class ?? ""
      }`,
      ...rest,
    })
    .children(
      withHandle
        ? h.div
            .class("bg-border z-10 flex h-4 w-3 items-center justify-center rounded-xs border")
            .children(
              Svg({
                class: "size-2.5",
                children: [
                  h.circle.attrs({ cx: "9", cy: "12", r: "1" }),
                  h.circle.attrs({ cx: "9", cy: "5", r: "1" }),
                  h.circle.attrs({ cx: "9", cy: "19", r: "1" }),
                  h.circle.attrs({ cx: "15", cy: "12", r: "1" }),
                  h.circle.attrs({ cx: "15", cy: "5", r: "1" }),
                  h.circle.attrs({ cx: "15", cy: "19", r: "1" }),
                ],
              }),
            )
        : children,
    )
}

/**
 * A carousel with scroll snapping, touch scrolling, and keyboard navigation. Optional leftButton
 * and rightButton props replace the contents of its buttons. Leave either undefined for the default
 * arrow, or pass null to omit that button.
 *
 * @example
 *   ;```ts
 *   Carousel({
 *     items: [
 *       h.img.attrs({ src: "/one.jpg", alt: "One" }),
 *       h.img.attrs({ src: "/two.jpg", alt: "Two" }),
 *     ],
 *   })
 *   ```
 *
 * @example
 *   custom button content
 *
 *   ```ts
 *   Carousel({ items: ["One", "Two"], leftButton: "Back", rightButton: "Next" })
 *   ```
 */
export function Carousel(
  props: Html.Attributes<"div"> & {
    items: ReadonlyArray<Html.Element>
    leftButton?: Html.Element
    rightButton?: Html.Element
    orientation?: "horizontal" | "vertical"
  },
) {
  const orientation = props.orientation ?? "horizontal"
  const rest = omit(props, ["class", "items", "leftButton", "rightButton", "orientation"])
  return h.div
    .attrs({
      role: "region",
      "aria-roledescription": "carousel",
      "data-slot": "Carousel",
      "data-orientation": orientation,
      tabindex: 0,
      class: `relative ${props.class ?? ""}`,
      ...rest,
    })
    .children(
      h.div
        .attrs({
          "data-slot": "Carousel_contentTrack",
          class: `flex h-full snap-mandatory scroll-smooth [scrollbar-width:none] ${
            orientation === "vertical"
              ? "snap-y flex-col overflow-x-hidden overflow-y-auto"
              : "snap-x overflow-x-auto overflow-y-hidden"
          }`,
        })
        .children(
          props.items.map((item, index) =>
            h.div
              .attrs({
                role: "group",
                "aria-roledescription": "slide",
                "aria-label": `${index + 1} of ${props.items.length}`,
                "data-slot": "Carousel_item",
                class: "min-h-0 min-w-0 shrink-0 grow-0 basis-full snap-start",
              })
              .children(item),
          ),
        ),
      props.leftButton === null
        ? null
        : h.button
            .attrs({
              type: "button",
              "aria-label": "Previous slide",
              "data-slot": "Carousel_previous",
              "data-carousel-direction": "prev",
              disabled: true,
              class: buttonClassName({
                variant: "outline",
                class: `absolute min-w-9 rounded-full px-2 ${
                  orientation === "vertical"
                    ? "bottom-full left-1/2 mb-4 -translate-x-1/2"
                    : "top-1/2 right-full mr-4 -translate-y-1/2"
                }`,
              }),
            })
            .children(
              props.leftButton ??
                Svg({
                  "aria-hidden": "true",
                  class: `size-4 ${orientation === "vertical" ? "rotate-90" : ""}`,
                  children: h.path.attrs({ d: "m12 19-7-7 7-7M19 12H5" }),
                }),
            ),
      props.rightButton === null
        ? null
        : h.button
            .attrs({
              type: "button",
              "aria-label": "Next slide",
              "data-slot": "Carousel_next",
              "data-carousel-direction": "next",
              disabled: props.items.length < 2,
              class: buttonClassName({
                variant: "outline",
                class: `absolute min-w-9 rounded-full px-2 ${
                  orientation === "vertical"
                    ? "top-full left-1/2 mt-4 -translate-x-1/2"
                    : "top-1/2 left-full ml-4 -translate-y-1/2"
                }`,
              }),
            })
            .children(
              props.rightButton ??
                Svg({
                  "aria-hidden": "true",
                  class: `size-4 ${orientation === "vertical" ? "rotate-90" : ""}`,
                  children: h.path.attrs({ d: "M5 12h14m-7-7 7 7-7 7" }),
                }),
            ),
      h.script(() => {
        const d = window.document
        const script = d.currentScript
        const root = script && script.parentElement
        if (!root) return
        const track = root.querySelector<HTMLElement>("[data-slot=Carousel_contentTrack]")
        if (!track) return
        const isVertical = root.getAttribute("data-orientation") === "vertical"
        const buttons = Array.from(
          root.querySelectorAll<HTMLButtonElement>("[data-carousel-direction]"),
        )
        const step = function () {
          return isVertical ? track.clientHeight : track.clientWidth
        }
        const update = function () {
          const scroll = isVertical ? track.scrollTop : track.scrollLeft
          const max = isVertical
            ? track.scrollHeight - track.clientHeight
            : track.scrollWidth - track.clientWidth
          const previous = scroll > 1
          const next = scroll < max - 1
          for (const button of buttons) {
            button.disabled = !(button.dataset.carouselDirection === "prev" ? previous : next)
          }
        }
        track.addEventListener("scroll", update, { passive: true })
        const resize = new ResizeObserver(update)
        resize.observe(track)
        for (const slide of track.children) resize.observe(slide)
        update()
        root.addEventListener("click", function (e) {
          const btn = (e.target as Element).closest<HTMLButtonElement>("[data-carousel-direction]")
          if (!btn || btn.disabled || !root.contains(btn)) return
          const dir = btn.getAttribute("data-carousel-direction") === "next" ? 1 : -1
          track.scrollBy(
            isVertical
              ? { top: dir * step(), behavior: "auto" }
              : { left: dir * step(), behavior: "auto" },
          )
        })
        root.addEventListener("keydown", function (e) {
          if (
            e.target instanceof Element &&
            e.target.closest("input,textarea,select,[contenteditable]")
          )
            return
          if (isVertical) {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
          } else {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
          }
          e.preventDefault()
          const dir = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1
          track.scrollBy(
            isVertical
              ? { top: dir * step(), behavior: "auto" }
              : { left: dir * step(), behavior: "auto" },
          )
        })
      }),
    )
}

function Svg(props: ComponentProps<"svg"> & { children?: Html.Element }) {
  const children = props.children
  const rest = omit(props, ["class", "children"])
  return h.svg
    .attrs({
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: props.class ?? "size-4",
      ...rest,
    })
    .children(children)
}

function omit<T extends object, K extends keyof T>(props: T, keys: ReadonlyArray<K>): Omit<T, K> {
  const rest = { ...props }
  for (const key of keys) Reflect.deleteProperty(rest, key)
  return rest
}

const iconPaths = {
  arrow: "M7 17 17 7M7 7h10v10",
  check: "m5 12 4 4L19 6",
  chevron: "m9 5 7 7-7 7",
  code: "m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18",
  copy: "M9 9h11v11H9zM5 15H3V3h12v2",
  download: "M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
  folder: "M3 7V4h6l2 3h10v13H3z",
  github:
    "M9 19c-5 1-5-2-7-2m14 5v-4a3.5 3.5 0 0 0-1-3c3-.4 6-1.5 6-6A5 5 0 0 0 20 5a4.6 4.6 0 0 0-.1-3S18.7 1.6 16 3a13 13 0 0 0-8 0C5.3 1.6 4.1 2 4.1 2A4.6 4.6 0 0 0 4 5a5 5 0 0 0-1 4c0 4.5 3 5.6 6 6a3.5 3.5 0 0 0-1 3v4",
  info: "M12 8h.01M12 12v4M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  mail: "M3 5h18v14H3zM3 5l9 7 9-7",
  menu: "M4 6h16M4 12h16M4 18h16",
  moon: "M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13",
  plus: "M12 5v14M5 12h14",
  search: "m21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
}

export function Icon(props: { name: keyof typeof iconPaths; class?: string }) {
  return Svg({
    "stroke-width": "1.6",
    class: props.class,
    "aria-hidden": "true",
    children: h.path.attrs({ d: iconPaths[props.name] }),
  })
}

function menuScript() {
  const menu = document.currentScript?.parentElement
  if (!menu) return
  const triggers = Array.from(
    document.querySelectorAll<HTMLElement>(`[popovertarget="${CSS.escape(menu.id)}"]`),
  )
  const items = () =>
    Array.from(
      menu.querySelectorAll<HTMLElement>(
        "[role^=menuitem]:not(:disabled):not([aria-disabled=true]):not([data-disabled=true])",
      ),
    ).filter((item) => item.closest("[role=menu]") === menu)
  const parent = menu.parentElement?.closest<HTMLElement>("[role=menu]")
  menu.addEventListener("toggle", (event) => {
    const expanded = menu.matches(":popover-open")
    for (const trigger of triggers) trigger.setAttribute("aria-expanded", String(expanded))
    if ((event as ToggleEvent).newState === "open") items()[0]?.focus({ preventScroll: true })
  })
  menu.addEventListener("keydown", (event) => {
    if (!menu.matches(":popover-open")) return
    const choices = items()
    const active = document.activeElement as HTMLElement | null
    if (event.key === "ArrowRight" && active?.matches("[data-slot=DropdownMenu_subTrigger]")) {
      event.preventDefault()
      event.stopPropagation()
      const sub = document.getElementById(active.getAttribute("popovertarget")!)
      if (sub && !sub.matches(":popover-open")) sub.showPopover()
      sub?.querySelector<HTMLElement>("[role^=menuitem]")?.focus({ preventScroll: true })
    } else if (parent && (event.key === "ArrowLeft" || event.key === "Escape")) {
      event.preventDefault()
      event.stopPropagation()
      menu.hidePopover()
      triggers[0]?.focus({ preventScroll: true })
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) && choices.length) {
      event.preventDefault()
      event.stopPropagation()
      const index = active ? choices.indexOf(active) : -1
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? choices.length - 1
            : event.key === "ArrowDown"
              ? (index + 1) % choices.length
              : (index - 1 + choices.length) % choices.length
      choices[next].focus({ preventScroll: true })
    }
  })
  menu.addEventListener("click", (event) => {
    const item = event.target instanceof Element ? event.target.closest("[role=menuitem]") : null
    if (
      !item ||
      item.matches("[data-slot=DropdownMenu_subTrigger]") ||
      item.closest("[role=menu]") !== menu ||
      event.defaultPrevented
    )
      return
    for (
      let current: HTMLElement | null = menu;
      current;
      current = current.parentElement?.closest<HTMLElement>("[role=menu]") ?? null
    ) {
      if (current.matches(":popover-open")) current.hidePopover()
    }
  })
  if (parent) {
    const wrapper = menu.parentElement!
    for (const trigger of triggers) {
      trigger.addEventListener("mouseenter", () => {
        if (parent.matches(":popover-open") && !menu.matches(":popover-open")) menu.showPopover()
      })
    }
    wrapper.addEventListener("mouseleave", (event) => {
      if (event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget)) return
      if (menu.matches(":popover-open")) menu.hidePopover()
    })
  }
}
