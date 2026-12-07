// Embedded daisyUI 5.8.3 styles, distributed under the project's MIT license.
import type * as TailwindEngine from "./internal/TailwindEngine.ts"

const light = {
  "--color-base-100": "oklch(100% 0 0)",
  "--color-base-200": "oklch(98% 0 0)",
  "--color-base-300": "oklch(95% 0 0)",
  "--color-base-content": "oklch(21% 0.006 285.885)",
  "--color-primary": "oklch(45% 0.24 277.023)",
  "--color-primary-content": "oklch(93% 0.034 272.788)",
  "--color-secondary": "oklch(65% 0.241 354.308)",
  "--color-secondary-content": "oklch(94% 0.028 342.258)",
  "--color-accent": "oklch(77% 0.152 181.912)",
  "--color-accent-content": "oklch(38% 0.063 188.416)",
  "--color-neutral": "oklch(14% 0.005 285.823)",
  "--color-neutral-content": "oklch(92% 0.004 286.32)",
  "--color-info": "oklch(74% 0.16 232.661)",
  "--color-info-content": "oklch(29% 0.066 243.157)",
  "--color-success": "oklch(76% 0.177 163.223)",
  "--color-success-content": "oklch(37% 0.077 168.94)",
  "--color-warning": "oklch(82% 0.189 84.429)",
  "--color-warning-content": "oklch(41% 0.112 45.904)",
  "--color-error": "oklch(71% 0.194 13.428)",
  "--color-error-content": "oklch(27% 0.105 12.094)",
  "--radius-selector": "0.5rem",
  "--radius-field": "0.25rem",
  "--radius-box": "0.5rem",
  "--size-selector": "0.25rem",
  "--size-field": "0.25rem",
  "--border": "1px",
  "--depth": 1,
  "--noise": 0,
}

const dark = {
  ...light,
  "--color-base-100": "oklch(25.33% 0.016 252.42)",
  "--color-base-200": "oklch(23.26% 0.014 253.1)",
  "--color-base-300": "oklch(21.15% 0.012 254.09)",
  "--color-base-content": "oklch(97.807% 0.029 256.847)",
  "--color-primary": "oklch(58% 0.233 277.117)",
  "--color-primary-content": "oklch(96% 0.018 272.314)",
}

const referenceVariables = Object.keys(light).filter(
  (name) => name.startsWith("--color-") || name.startsWith("--radius-"),
)

type Mode = "light" | "dark"
type Palette = Readonly<typeof light>
type ThemeOverrides = { readonly [Key in Mode]?: Partial<Palette> }

export type Theme = {
  readonly [Key in Mode]: Palette & { readonly "color-scheme": Key }
}

function resolvePalette<M extends Mode>(
  scheme: M,
  defaults: Palette,
  overrides?: Partial<Palette>,
) {
  return {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(overrides ?? {}).filter(([, value]) => value !== undefined),
    ),
    "color-scheme": scheme,
  }
}

export function theme(overrides: ThemeOverrides = {}): Theme {
  return {
    light: resolvePalette("light", light, overrides.light),
    dark: resolvePalette("dark", dark, overrides.dark),
  }
}

export function plugin(options: { readonly theme?: ThemeOverrides } = {}): TailwindEngine.Plugin {
  const palettes = theme(options.theme)
  return {
    base: [
      { ':where(:root), [data-theme="light"]': palettes.light },
      { "@media (prefers-color-scheme: dark)": { ":root:not([data-theme])": palettes.dark } },
      { '[data-theme="dark"]': palettes.dark },
      ...base,
    ],
    components,
    utilities,
    referenceVariables,
  }
}

type Style = TailwindEngine.Style

// Nested cascade layers let modifiers override the corresponding component defaults.
const componentStyle = (style: Style | ReadonlyArray<Style>): Style => ({
  "@layer daisyui.l1.l2.l3": style,
})
const modifierStyle = (style: Style): Style => ({ "@layer daisyui.l1.l2": style })

function colorVariants(
  component: string,
  names: ReadonlyArray<string>,
  style: (color: string, content: string) => Style,
): Record<string, Style> {
  return Object.fromEntries(
    names.map((name) => [
      `${component}-${name}`,
      modifierStyle(style(`var(--color-${name})`, `var(--color-${name}-content)`)),
    ]),
  )
}

const sizes = [
  { name: "xs", selector: 4, field: 6, font: "0.6875rem" },
  { name: "sm", selector: 5, field: 8, font: "0.75rem" },
  { name: "md", selector: 6, field: 10, font: "0.875rem" },
  { name: "lg", selector: 7, field: 12, font: "1.125rem" },
  { name: "xl", selector: 8, field: 14, font: "1.375rem" },
] as const

function sizeVariants(
  component: string,
  style: (size: (typeof sizes)[number], index: number) => Style,
): Record<string, Style> {
  return Object.fromEntries(
    sizes.map((size, index) => [`${component}-${size.name}`, modifierStyle(style(size, index))]),
  )
}

const selectorSize = (factor: number) => `calc(var(--size-selector, 0.25rem) * ${factor})`

const floatingLabel = (font: string, index: number) => ({
  "--top-mul": String(index + 3),
  "--font-size": font,
})

const base: ReadonlyArray<Record<string, Style>> = [
  {
    ":root, [data-theme]": {
      "background-color": "var(--root-bg)",
      color: "var(--color-base-content)",
    },
    ":root": { "background-color": "var(--page-scroll-bg, var(--root-bg))" },
    ":where(:root, [data-theme])": { "--root-bg": "var(--color-base-100)" },
  },
  { ":root": { "scrollbar-color": "color-mix(in oklch, currentColor 35%, #0000) #0000" } },
  {
    ":root": {
      "--fx-noise":
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.34' numOctaves='4' stitchTiles='stitch'%3E%3C/feTurbulence%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23a)' opacity='0.2'%3E%3C/rect%3E%3C/svg%3E\")",
    },
  },
  { "@keyframes radio": { "0%": { padding: "5px" }, "50%": { padding: "3px" } } },
  { "@keyframes progress": { "50%": { "background-position-x": "-115%" } } },
]

const activeButton = modifierStyle({
  "--btn-bg": "color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 5%)",
  color: "var(--btn-fg, var(--color-base-content))",
  "--btn-border": "color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 7%)",
  "--btn-border-style": "solid",
  "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
  "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
  isolation: "isolate",
})

const outlinedButton = componentStyle({
  "--btn-bg": "#0000",
  color: "var(--btn-rest-fg, var(--btn-color, var(--color-base-content)))",
  "--btn-border": "var(--btn-color, var(--color-base-content))",
  "--btn-border-style": "solid",
  "background-image": "none",
  "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
  "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
})

const statCaption = componentStyle({
  "grid-column-start": "1",
  "white-space": "nowrap",
  color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
  "font-size": "0.75rem",
})

const ghostInput = modifierStyle({
  "background-color": "transparent",
  "box-shadow": "none",
  "border-color": "#0000",
  "&:focus, &:focus-within": {
    "background-color": "var(--color-base-100)",
    color: "var(--color-base-content)",
    "border-color": "#0000",
    "box-shadow": "none",
  },
})

const components: Readonly<Record<string, Style>> = {
  link: componentStyle({
    cursor: "pointer",
    "text-decoration-line": "underline",
    "&:focus": {
      "--tw-outline-style": "none",
      "outline-style": "none",
      "@media (forced-colors: active)": {
        outline: "2px solid transparent",
        "outline-offset": "2px",
      },
    },
    "&:focus-visible": { outline: "2px solid currentColor", "outline-offset": "2px" },
  }),
  "link-hover": modifierStyle({
    "text-decoration-line": "none",
    "&:hover": { "@media (hover: hover)": { "text-decoration-line": "underline" } },
  }),
  ...colorVariants(
    "link",
    ["primary", "secondary", "accent", "neutral", "success", "info", "warning", "error"],
    (color) => ({
      color,
      "@media (hover: hover)": { "&:hover": { color: `color-mix(in oklab, ${color} 80%, #000)` } },
    }),
  ),

  toggle: componentStyle({
    border: "var(--border) solid currentColor",
    color: "var(--input-color)",
    position: "relative",
    display: "inline-grid",
    "flex-shrink": 0,
    cursor: "pointer",
    appearance: "none",
    "place-content": "center",
    "vertical-align": "middle",
    "-webkit-user-select": "none",
    "user-select": "none",
    "grid-template-columns": "0fr 1fr 1fr",
    "--radius-selector-max":
      "calc(\n      var(--radius-selector) + var(--radius-selector) + var(--radius-selector)\n    )",
    "border-radius":
      "calc( var(--radius-selector) + min(var(--toggle-p), var(--radius-selector-max)) + min(var(--border), var(--radius-selector-max)) )",
    padding: "var(--toggle-p)",
    "box-shadow": "0 1px color-mix(in oklab, currentColor calc(var(--depth) * 10%), #0000) inset",
    "@media (prefers-reduced-motion: no-preference)": {
      transition: "color 0.3s, grid-template-columns 0.2s",
    },
    "--input-color": "color-mix(in oklab, var(--color-base-content) 50%, #0000)",
    "--toggle-p": "calc(var(--size) * 0.125)",
    "--size": "calc(var(--size-selector, 0.25rem) * 6)",
    width: "calc((var(--size) * 2) - (var(--border) + var(--toggle-p)) * 2)",
    height: "var(--size)",
    "> *": {
      "z-index": 1,
      "grid-column": "span 1 / span 1",
      "grid-column-start": "2",
      "grid-row-start": "1",
      height: "100%",
      cursor: "pointer",
      appearance: "none",
      "background-color": "transparent",
      padding: "calc(0.25rem * 0.5)",
      "@media (prefers-reduced-motion: no-preference)": { transition: "opacity 0.2s, rotate 0.4s" },
      border: "none",
      "&:focus": {
        "--tw-outline-style": "none",
        "outline-style": "none",
        "@media (forced-colors: active)": {
          outline: "2px solid transparent",
          "outline-offset": "2px",
        },
      },
      "&:nth-child(2)": { color: "var(--color-base-100)", rotate: "0deg" },
      "&:nth-child(3)": { color: "var(--color-base-100)", opacity: "0%", rotate: "-15deg" },
    },
    "&:has(:checked)": {
      "> :nth-child(2)": { opacity: "0%", rotate: "15deg" },
      "> :nth-child(3)": { opacity: "100%", rotate: "0deg" },
    },
    "&:before": {
      position: "relative",
      "inset-inline-start": "calc(0.25rem * 0)",
      "grid-column-start": "2",
      "grid-row-start": "1",
      "aspect-ratio": "1 / 1",
      height: "100%",
      width: "100%",
      "border-radius": "var(--radius-selector)",
      "background-color": "currentcolor",
      translate: "0",
      "--tw-content": '""',
      content: "var(--tw-content)",
      "@media (prefers-reduced-motion: no-preference)": {
        transition: "background-color 0.1s, translate 0.2s, inset-inline-start 0.2s",
      },
      "box-shadow":
        "0 -1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset, 0 8px 0 -4px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset, 0 1px color-mix(in oklab, currentColor calc(var(--depth) * 10%), #0000)",
      "background-size": "auto, calc(var(--noise) * 100%)",
      "background-image": "none, var(--fx-noise)",
    },
    "@media (forced-colors: active)": {
      "&:before": { outline: "1px solid", "outline-offset": "-1px" },
    },
    "@media print": { "&:before": { outline: "0.25rem solid", "outline-offset": "-1rem" } },
    "&:focus-visible, &:has(:focus-visible)": {
      outline: "2px solid currentColor",
      "outline-offset": "2px",
    },
    '&:checked, &[aria-checked="true"], &:has(> input:checked)': {
      "grid-template-columns": "1fr 1fr 0fr",
      "background-color": "var(--color-base-100)",
      "--input-color": "var(--color-base-content)",
      "&:before": { "background-color": "currentcolor" },
      "@starting-style": { "&:before": { opacity: 0 } },
    },
    "&:indeterminate": { "grid-template-columns": "0.5fr 1fr 0.5fr" },
    "&:disabled": {
      cursor: "not-allowed",
      opacity: "30%",
      "&:before": { "background-color": "transparent", border: "var(--border) solid currentColor" },
    },
  }),
  ...colorVariants(
    "toggle",
    ["primary", "secondary", "accent", "neutral", "success", "warning", "info", "error"],
    (color) => ({ '&:checked, &[aria-checked="true"]': { "--input-color": color } }),
  ),
  ...sizeVariants("toggle", (size) => ({
    '&:is([type="checkbox"]), &:has([type="checkbox"])': { "--size": selectorSize(size.selector) },
  })),

  fieldset: componentStyle({
    display: "grid",
    gap: "calc(0.25rem * 1.5)",
    "padding-block": "0.25rem",
    "font-size": "0.75rem",
    "grid-template-columns": "1fr",
    "grid-auto-rows": "max-content",
  }),
  "fieldset-legend": componentStyle({
    "margin-bottom": "calc(0.25rem * -1)",
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    gap: "calc(0.25rem * 2)",
    "padding-block": "calc(0.25rem * 2)",
    color: "var(--color-base-content)",
    "font-weight": 600,
    "margin-inline-end": "auto",
  }),
  "fieldset-label": componentStyle({
    display: "flex",
    "align-items": "center",
    gap: "calc(0.25rem * 1.5)",
    color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
    "&:has(input)": { cursor: "pointer" },
  }),

  badge: componentStyle({
    display: "inline-flex",
    "flex-shrink": 0,
    "align-items": "center",
    "justify-content": "center",
    gap: "calc(0.25rem * 2)",
    "border-radius": "var(--radius-selector)",
    "vertical-align": "middle",
    color: "var(--badge-fg)",
    border: "var(--border) solid var(--badge-color, var(--color-base-200))",
    "font-size": "0.875rem",
    width: "fit-content",
    "background-size": "auto, calc(var(--noise) * 100%)",
    "background-image": "none, var(--fx-noise)",
    "background-color": "var(--badge-bg)",
    "--badge-bg": "var(--badge-color, var(--color-base-100))",
    "--badge-fg": "var(--color-base-content)",
    "--size": "calc(var(--size-selector, 0.25rem) * 6)",
    height: "var(--size)",
    "padding-inline": "calc(var(--size) / 2 - var(--border))",
  }),
  "badge-outline": modifierStyle({
    color: "var(--badge-color)",
    "--badge-bg": "#0000",
    "background-image": "none",
    "border-color": "currentColor",
  }),
  "badge-dash": modifierStyle({
    color: "var(--badge-color)",
    "--badge-bg": "#0000",
    "background-image": "none",
    "border-color": "currentColor",
    "border-style": "dashed",
  }),
  "badge-soft": modifierStyle({
    color: "var(--badge-color, var(--color-base-content))",
    "background-color":
      "color-mix( in oklab, var(--badge-color, var(--color-base-content)) 8%, var(--color-base-100) )",
    "border-color":
      "color-mix( in oklab, var(--badge-color, var(--color-base-content)) 10%, var(--color-base-100) )",
    "background-image": "none",
  }),
  ...colorVariants(
    "badge",
    ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "error"],
    (color, content) => ({ "--badge-color": color, "--badge-fg": content }),
  ),
  "badge-ghost": modifierStyle({
    "border-color": "var(--color-base-200)",
    "background-color": "var(--color-base-200)",
    color: "var(--color-base-content)",
    "background-image": "none",
  }),
  ...sizeVariants("badge", (size, index) => ({
    "--size": selectorSize(size.selector),
    "font-size": `${0.625 + index * 0.125}rem`,
  })),

  textarea: {
    "@layer daisyui.l1.l2.l3": {
      "min-height": "calc(0.25rem * 20)",
      "flex-shrink": 1,
      appearance: "none",
      "border-radius": "var(--radius-field)",
      "background-color": "var(--color-base-100)",
      "padding-inline": "calc(0.25rem * 3)",
      "padding-block": "calc(0.25rem * 2)",
      "vertical-align": "middle",
      "--input-color": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
      width: "clamp(3rem, 20rem, 100%)",
      "font-size": "max(var(--font-size, 0rem), var(--font-size-min, 0.875rem))",
      "touch-action": "manipulation",
      border: "var(--border) solid var(--input-color, #0000)",
      "box-shadow":
        "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000) inset, 0 -1px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset",
      textarea: {
        appearance: "none",
        "background-color": "transparent",
        border: "none",
        "&::placeholder": { color: "var(--color-base-content)", opacity: "50%" },
        "&:focus, &:focus-within": {
          "--tw-outline-style": "none",
          "outline-style": "none",
          "@media (forced-colors: active)": {
            outline: "2px solid transparent",
            "outline-offset": "2px",
          },
        },
      },
      "&:focus, &:focus-within": {
        "--input-color": "var(--color-base-content)",
        "box-shadow":
          "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000)",
        outline: "2px solid var(--input-color)",
        "outline-offset": "2px",
        isolation: "isolate",
      },
      "@media (pointer: coarse)": {
        "@supports (-webkit-touch-callout: none)": {
          "&:focus, &:focus-within": { "--font-size": "1rem" },
        },
      },
    },
    "@layer daisyui.l1.l2": {
      "&:has(> textarea[disabled]), &:is(:disabled, [disabled])": {
        cursor: "not-allowed",
        "border-color": "var(--color-base-200)",
        "background-color": "var(--color-base-200)",
        color: "color-mix(in oklab, var(--color-base-content) 40%, transparent)",
        "box-shadow": "none",
        "&::placeholder, ::placeholder": { color: "var(--color-base-content)", opacity: "20%" },
      },
      "&:has(> textarea[disabled]) > textarea[disabled]": { cursor: "not-allowed" },
    },
  },
  "textarea-ghost": ghostInput,
  ...colorVariants(
    "textarea",
    ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "error"],
    (color) => ({ "&, &:focus, &:focus-within": { "--input-color": color } }),
  ),
  ...sizeVariants("textarea", (size, index) => ({
    "--font-size-min": size.font,
    ".floating-label:has(&)": floatingLabel(size.font, index),
  })),

  table: componentStyle({
    "font-size": "0.875rem",
    position: "relative",
    width: "100%",
    "border-collapse": "separate",
    "--tw-border-spacing-x": "0px",
    "--tw-border-spacing-y": "0px",
    "border-spacing": "var(--tw-border-spacing-x) var(--tw-border-spacing-y)",
    "border-radius": "var(--radius-box)",
    "text-align": "left",
    '&:where(:dir(rtl), [dir="rtl"], [dir="rtl"] *)': { "text-align": "right" },
    "tr.row-hover": {
      "&, &:nth-child(even)": {
        "&:hover": { "@media (hover: hover)": { "background-color": "var(--color-base-200)" } },
      },
    },
    ":where(th, td)": {
      "padding-inline": "calc(0.25rem * 4)",
      "padding-block": "calc(0.25rem * 3)",
      "vertical-align": "middle",
    },
    ":where(thead, tfoot)": {
      "white-space": "nowrap",
      color: "color-mix(in oklab, var(--color-base-content) 60%, transparent)",
      "font-size": "0.875rem",
      "font-weight": 600,
    },
    ":where(tfoot tr:first-child :is(td, th))": {
      "border-top": "var(--border) solid color-mix(in oklch, var(--color-base-content) 5%, #0000)",
    },
    ":where(.table-pin-rows thead)": { position: "sticky", top: "0px", "z-index": 1 },
    ":where(.table-pin-rows tfoot)": { position: "sticky", bottom: "0px", "z-index": 1 },
    ":where(.table-pin-rows :is(thead, tfoot) tr)": { "background-color": "var(--color-base-100)" },
    ":where(.table-pin-cols tr th)": {
      position: "sticky",
      right: "0px",
      left: "0px",
      "background-color": "var(--color-base-100)",
    },
    ":where(thead tr :is(td, th), tbody tr:not(:last-child) :is(td, th))": {
      "border-bottom":
        "var(--border) solid color-mix(in oklch, var(--color-base-content) 5%, #0000)",
    },
  }),
  "table-zebra": modifierStyle({
    tbody: {
      tr: {
        "&:where(:nth-child(even))": {
          "background-color": "var(--color-base-200)",
          ":where(.table-pin-cols tr th)": { "background-color": "var(--color-base-200)" },
        },
        "&.row-hover": {
          "&, &:where(:nth-child(even))": {
            "&:hover": { "@media (hover: hover)": { "background-color": "var(--color-base-300)" } },
          },
        },
      },
    },
  }),
  "table-xs": modifierStyle({
    ":not(thead, tfoot) tr": { "font-size": "0.6875rem" },
    ":where(th, td)": { "padding-inline": "calc(0.25rem * 2)", "padding-block": "0.25rem" },
  }),
  "table-sm": modifierStyle({
    ":not(thead, tfoot) tr": { "font-size": "0.75rem" },
    ":where(th, td)": {
      "padding-inline": "calc(0.25rem * 3)",
      "padding-block": "calc(0.25rem * 2)",
    },
  }),
  "table-md": modifierStyle({
    ":not(thead, tfoot) tr": { "font-size": "0.875rem" },
    ":where(th, td)": {
      "padding-inline": "calc(0.25rem * 4)",
      "padding-block": "calc(0.25rem * 3)",
    },
  }),
  "table-lg": modifierStyle({
    ":not(thead, tfoot) tr": { "font-size": "1.125rem" },
    ":where(th, td)": {
      "padding-inline": "calc(0.25rem * 5)",
      "padding-block": "calc(0.25rem * 4)",
    },
  }),
  "table-xl": modifierStyle({
    ":not(thead, tfoot) tr": { "font-size": "1.375rem" },
    ":where(th, td)": {
      "padding-inline": "calc(0.25rem * 6)",
      "padding-block": "calc(0.25rem * 5)",
    },
  }),

  fab: componentStyle({
    "pointer-events": "none",
    position: "fixed",
    "inset-inline-end": "calc(0.25rem * 4)",
    bottom: "calc(0.25rem * 4)",
    "z-index": 999,
    display: "flex",
    "flex-direction": "column-reverse",
    "align-items": "flex-end",
    gap: "calc(0.25rem * 2)",
    "white-space": "nowrap",
    "-webkit-user-select": "none",
    "user-select": "none",
    "font-size": "0.875rem",
    "line-height": "1.25rem",
    "> *:not(:where(script, style, template))": {
      "pointer-events": "auto",
      display: "flex",
      "align-items": "center",
      gap: "calc(0.25rem * 2)",
      "&:hover, &:has(:focus-visible)": { "z-index": 1 },
    },
    "> [tabindex]": {
      "&:first-child": {
        position: "relative",
        display: "grid",
        "@media (prefers-reduced-motion: no-preference)": {
          "transition-property": "opacity, visibility, rotate",
          "transition-duration": "0.2s",
          "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)",
        },
      },
    },
    ".fab-close": { position: "absolute", "inset-inline-end": "calc(0.25rem * 0)", bottom: "0px" },
    ".fab-main-action": {
      position: "absolute",
      "inset-inline-end": "calc(0.25rem * 0)",
      bottom: "0px",
    },
    "&:focus-within": {
      "&:has(.fab-close), &:has(.fab-main-action)": {
        "> [tabindex]": { rotate: "90deg", opacity: "0%" },
      },
      "> [tabindex]:first-child": { "pointer-events": "none" },
      "> :nth-child(n + 2)": {
        visibility: "visible",
        "--tw-scale-x": "100%",
        "--tw-scale-y": "100%",
        "--tw-scale-z": "100%",
        scale: "var(--tw-scale-x) var(--tw-scale-y)",
        opacity: "100%",
      },
    },
    "> :nth-child(n + 2)": {
      visibility: "hidden",
      "--tw-scale-x": "80%",
      "--tw-scale-y": "80%",
      "--tw-scale-z": "80%",
      scale: "var(--tw-scale-x) var(--tw-scale-y)",
      opacity: "0%",
      "@media (prefers-reduced-motion: no-preference)": {
        "transition-property": "opacity, scale, visibility",
        "transition-duration": "0.2s",
        "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      "&.fab-main-action, &.fab-close": {
        "--tw-scale-x": "100%",
        "--tw-scale-y": "100%",
        "--tw-scale-z": "100%",
        scale: "var(--tw-scale-x) var(--tw-scale-y)",
      },
    },
    "> :nth-child(3)": { "transition-delay": "30ms" },
    "> :nth-child(4)": { "transition-delay": "60ms" },
    "> :nth-child(5)": { "transition-delay": "90ms" },
    "> :nth-child(6)": { "transition-delay": "120ms" },
  }),
  "fab-flower": componentStyle({
    display: "grid",
    "--position": "0rem",
    "> *:nth-child(1), > .fab-main-action, > .fab-close": { "--position": "0rem" },
    "> *": {
      "grid-area": "1/1",
      "--degree": "180deg",
      "--flip-degree": "calc(180deg - var(--degree))",
      transform:
        "translateX(calc(cos(var(--degree)) * var(--position))) translateY(calc(sin(var(--degree)) * -1 * var(--position)))",
      '[dir="rtl"] &': {
        transform:
          "translateX(calc(cos(var(--flip-degree)) * var(--position))) translateY(calc(sin(var(--flip-degree)) * -1 * var(--position)))",
      },
    },
    "> :nth-child(n + 7)": { display: "none" },
    "&:has(> :nth-child(3))": { "--position": "140%", "> :nth-child(3)": { "--degree": "135deg" } },
    "&:has(> :nth-child(4))": {
      "--position": "140%",
      "> :nth-child(3)": { "--degree": "165deg" },
      "> :nth-child(4)": { "--degree": "105deg" },
    },
    "&:has(> :nth-child(5))": {
      "--position": "180%",
      "> :nth-child(3)": { "--degree": "180deg" },
      "> :nth-child(4)": { "--degree": "135deg" },
      "> :nth-child(5)": { "--degree": "90deg" },
    },
    "&:has(> :nth-child(6))": {
      "--position": "220%",
      "> :nth-child(3)": { "--degree": "180deg" },
      "> :nth-child(4)": { "--degree": "150deg" },
      "> :nth-child(5)": { "--degree": "120deg" },
      "> :nth-child(6)": { "--degree": "90deg" },
    },
    "&:not(:has(.fab-main-action, .fab-close))": {
      "> :nth-child(n + 6)": { display: "none" },
      "&:has(> :nth-child(2))": {
        "--position": "140%",
        "> :nth-child(2)": { "--degree": "135deg" },
      },
      "&:has(> :nth-child(3))": {
        "--position": "140%",
        "> :nth-child(2)": { "--degree": "165deg" },
        "> :nth-child(3)": { "--degree": "105deg" },
      },
      "&:has(> :nth-child(4))": {
        "--position": "180%",
        "> :nth-child(2)": { "--degree": "180deg" },
        "> :nth-child(3)": { "--degree": "135deg" },
        "> :nth-child(4)": { "--degree": "90deg" },
      },
      "&:has(> :nth-child(5))": {
        "--position": "220%",
        "> :nth-child(2)": { "--degree": "180deg" },
        "> :nth-child(3)": { "--degree": "150deg" },
        "> :nth-child(4)": { "--degree": "120deg" },
        "> :nth-child(5)": { "--degree": "90deg" },
      },
    },
  }),

  radio: {
    "&": [
      componentStyle({
        position: "relative",
        display: "inline-block",
        "flex-shrink": 0,
        cursor: "pointer",
        appearance: "none",
        "border-radius": "calc(infinity * 1px)",
        padding: "0.25rem",
        "vertical-align": "middle",
        border:
          "var(--border) solid var(--input-color, color-mix(in srgb, currentColor 20%, #0000))",
        "box-shadow": "0 1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset",
        "--size": "calc(var(--size-selector, 0.25rem) * 6)",
        width: "var(--size)",
        height: "var(--size)",
        color: "var(--input-color, currentColor)",
        "&:before": {
          display: "block",
          width: "100%",
          height: "100%",
          "border-radius": "calc(infinity * 1px)",
          "--tw-content": '""',
          content: "var(--tw-content)",
          "background-size": "auto, calc(var(--noise) * 100%)",
          "background-image": "none, var(--fx-noise)",
        },
        "&:focus-visible": { outline: "2px solid currentColor" },
        '&:checked, &[aria-checked="true"]': {
          "border-color": "currentcolor",
          "background-color": "var(--color-base-100)",
          "@media (prefers-reduced-motion: no-preference)": { animation: "radio 0.2s ease-out" },
          "&:before": {
            "background-color": "currentcolor",
            "box-shadow":
              "0 -1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset, 0 8px 0 -4px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset, 0 1px oklch(0% 0 0 / calc(var(--depth) * 0.1))",
          },
          "@media (forced-colors: active)": {
            "&:before": { outline: "1px solid", "outline-offset": "-1px" },
          },
          "@media print": { "&:before": { outline: "0.25rem solid", "outline-offset": "-1rem" } },
        },
      }),
      { "&:disabled": modifierStyle({ cursor: "not-allowed", opacity: "20%" }) },
    ],
  },
  ...colorVariants(
    "radio",
    ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "error"],
    (color) => ({ "--input-color": color }),
  ),
  ...sizeVariants("radio", (size, index) => ({
    padding: `${0.125 + index * 0.0625}rem`,
    '&:is([type="radio"])': { "--size": selectorSize(size.selector) },
  })),

  range: componentStyle({
    appearance: "none",
    "-webkit-appearance": "none",
    "--range-thumb": "var(--color-base-100)",
    "--range-thumb-size": "calc(var(--size-selector, 0.25rem) * 6)",
    "--range-progress": "currentColor",
    "--range-fill": "1",
    "--range-p": "0.25rem",
    "--range-bg": "color-mix(in oklab, currentColor 10%, #0000)",
    "--range-fill-x": "calc(var(--range-dir, 1) * (-100cqw - var(--range-thumb-size) / 2))",
    "--range-fill-y": "0",
    "--range-fill-spread": "calc(100cqw * var(--range-fill))",
    "container-type": "inline-size",
    cursor: "pointer",
    overflow: "hidden",
    "background-color": "transparent",
    "vertical-align": "middle",
    width: "clamp(3rem, 20rem, 100%)",
    "--radius-selector-max":
      "calc(\n      var(--radius-selector) + var(--radius-selector) + var(--radius-selector)\n    )",
    "--range-radius":
      "calc(var(--radius-selector) + min(var(--range-p), var(--radius-selector-max)))",
    "border-radius": "var(--range-radius)",
    border: "none",
    height: "var(--range-thumb-size)",
    '[dir="rtl"] &': { "--range-dir": "-1" },
    "&:focus": { outline: "none" },
    "&:focus-visible": { outline: "2px solid", "outline-offset": "2px" },
    "&::-webkit-slider-runnable-track": {
      width: "100%",
      "background-color": "var(--range-bg)",
      "border-radius": "var(--radius-selector)",
      height: "calc(var(--range-thumb-size) * 0.5)",
    },
    "@media (forced-colors: active)": [
      { "&::-webkit-slider-runnable-track": { border: "1px solid" } },
      { "&::-moz-range-track": { border: "1px solid" } },
    ],
    "&::-webkit-slider-thumb": {
      position: "relative",
      "box-sizing": "border-box",
      "border-radius": "var(--range-radius)",
      "background-color": "var(--range-thumb)",
      height: "var(--range-thumb-size)",
      width: "var(--range-thumb-size)",
      border: "var(--range-p) solid",
      appearance: "none",
      "-webkit-appearance": "none",
      "inset-block-start": "50%",
      color: "var(--range-progress)",
      transform: "translateY(-50%)",
      "box-shadow":
        "0 -1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset, 0 8px 0 -4px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset, 0 1px color-mix(in oklab, currentColor calc(var(--depth) * 10%), #0000), var(--range-fill-x) var(--range-fill-y) 0 var(--range-fill-spread)",
    },
    "&::-moz-range-track": {
      width: "100%",
      "background-color": "var(--range-bg)",
      "border-radius": "var(--radius-selector)",
      height: "calc(var(--range-thumb-size) * 0.5)",
    },
    "&::-moz-range-progress": {
      "background-color": "var(--range-progress)",
      "block-size": "var(--range-thumb-size)",
      opacity: "var(--range-fill)",
    },
    "&::-moz-range-thumb": {
      position: "relative",
      "box-sizing": "border-box",
      "border-radius": "var(--range-radius)",
      "background-color": "var(--range-thumb)",
      height: "var(--range-thumb-size)",
      width: "var(--range-thumb-size)",
      border: "var(--range-p) solid",
      color: "var(--range-progress)",
      "box-shadow":
        "0 -1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset, 0 8px 0 -4px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset, 0 1px color-mix(in oklab, currentColor calc(var(--depth) * 10%), #0000)",
    },
    "&:disabled": { cursor: "not-allowed", opacity: "30%" },
  }),
  ...colorVariants(
    "range",
    ["primary", "secondary", "accent", "neutral", "success", "warning", "info", "error"],
    (color, content) => ({ color, "--range-thumb": content }),
  ),
  ...sizeVariants("range", (size) => ({ "--range-thumb-size": selectorSize(size.selector) })),
  "range-vertical": modifierStyle({
    "writing-mode": "vertical-lr",
    direction: "rtl",
    width: "var(--range-thumb-size)",
    height: "clamp(3rem, 20rem, 100%)",
    "--range-fill-x": "0",
    "--range-fill-y": "calc(100cqh + var(--range-thumb-size) / 2)",
    "--range-fill-spread": "calc(100cqh * var(--range-fill))",
    "&::-webkit-slider-runnable-track": {
      height: "100%",
      width: "calc(var(--range-thumb-size) * 0.5)",
    },
    "&::-webkit-slider-thumb": { transform: "translateX(-50%)" },
    "&::-moz-range-track": { height: "100%", width: "calc(var(--range-thumb-size) * 0.5)" },
  }),

  btn: {
    "&": [
      { ":where(&)": componentStyle({ width: "unset" }) },
      {
        '.prose :where(&:is(a):not(.btn-link)):not(:where([class~="not-prose"], [class~="not-prose"] *))':
          { "text-decoration-line": "none" },
      },
      {
        "@layer daisyui.l1.l2.l3": {
          "--size": "calc(var(--size-field, 0.25rem) * 10)",
          "--btn-p": "1rem",
          "--btn-fg": "var(--color-base-content)",
          display: "inline-flex",
          "flex-shrink": 0,
          cursor: "pointer",
          "flex-wrap": "nowrap",
          "align-items": "center",
          "justify-content": "center",
          gap: "calc(0.25rem * 1.5)",
          "text-align": "center",
          "vertical-align": "middle",
          "outline-offset": "2px",
          "-webkit-user-select": "none",
          "user-select": "none",
          "font-weight": 600,
          "border-start-start-radius": "var(--join-ss, var(--radius-field))",
          "border-start-end-radius": "var(--join-se, var(--radius-field))",
          "border-end-start-radius": "var(--join-es, var(--radius-field))",
          "border-end-end-radius": "var(--join-ee, var(--radius-field))",
          "border-width": "var(--border)",
          "touch-action": "manipulation",
          "transition-property": "color, background-color, border-color, box-shadow, transform",
          "transition-timing-function": "cubic-bezier(0, 0, 0.2, 1)",
          "transition-duration": "0.2s",
          "--btn-bg": "var(--btn-color, var(--color-base-200))",
          "--btn-border":
            "color-mix(\n      in oklab,\n      var(--btn-color, var(--color-base-200)),\n      #000 calc(var(--depth) * 5%)\n    )",
          "--btn-soft-bg": "initial",
          "--btn-shadow":
            "0 3px 2px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000),\n      0 4px 3px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000)",
          "--btn-inset": "0 0.5px 0 0.5px oklch(100% 0 0 / calc(var(--depth) * 6%))",
          height: "var(--size)",
          "padding-inline": "var(--btn-p)",
          "font-size": "var(--fontsize, 0.875rem)",
          "background-color": "var(--btn-bg)",
          color: "var(--btn-fg)",
          "border-color": "var(--btn-border)",
          "border-style": "var(--btn-border-style, solid)",
          "outline-color": "var(--btn-color, var(--color-base-content))",
          "--tw-prose-links": "var(--btn-fg)",
          "background-image": "none, var(--fx-noise)",
          "background-size": "auto, calc(var(--noise, 0) * 100%)",
          "text-shadow": "0 0.5px oklch(100% 0 0 / calc(var(--depth) * 0.15))",
          "box-shadow": "var(--btn-inset) inset, var(--btn-shadow)",
          '&:is([type="checkbox"], [type="radio"])': {
            appearance: "none",
            "&[aria-label]::after": {
              "--tw-content": "attr(aria-label)",
              content: "var(--tw-content)",
            },
          },
          '&:where(:checked:not(.filter [type="radio"].btn))': {
            "--btn-color": "var(--color-primary)",
            "--btn-fg": "var(--color-primary-content)",
          },
        },
        "@layer daisyui.l1": {
          "@media (hover: hover)": {
            "&:hover": {
              "--btn-bg": "color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 7%)",
              color: "var(--btn-fg)",
              "--btn-border": "color-mix(in oklab, var(--btn-bg), #000 calc(var(--depth) * 5%))",
              "--btn-border-style": "solid",
              "--btn-inset": "0 0.5px 0 0.5px oklch(100% 0 0 / calc(var(--depth) * 6%))",
              "--btn-shadow":
                "0 3px 2px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000),\n          0 4px 3px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000)",
            },
          },
          '&:active:not( .btn-active, [aria-pressed="true"], [aria-checked="true"], [aria-current]:not([aria-current="false"], [aria-current=""]) )':
            {
              translate: "0 0.5px",
              "--btn-bg": "color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 5%)",
              color: "var(--btn-fg, var(--color-base-content))",
              "--btn-border":
                "color-mix(in oklab, var(--btn-color, var(--color-base-200)), #000 7%)",
              "--btn-border-style": "solid",
              "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
              "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
            },
          '&:where( :checked:not(.filter [type="radio"].btn), :not([type="radio"], [type="checkbox"]):focus-visible )':
            {
              "--btn-bg": "var(--btn-color, var(--color-base-200))",
              color: "var(--btn-fg, var(--color-base-content))",
              "--btn-border": "color-mix(in oklab, var(--btn-bg), #000 calc(var(--depth) * 5%))",
              "--btn-border-style": "solid",
              "--btn-inset": "0 0.5px 0 0.5px oklch(100% 0 0 / calc(var(--depth) * 6%))",
              "--btn-shadow":
                "0 3px 2px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000),\n        0 4px 3px -2px color-mix(in oklab, var(--btn-bg) calc(var(--depth) * 30%), #0000)",
              isolation: "isolate",
            },
          "&:focus-visible, &:has(:focus-visible)": {
            "outline-width": "2px",
            "outline-style": "solid",
            isolation: "isolate",
          },
        },
      },
      {
        '&:is([aria-pressed="true"], [aria-checked="true"], [aria-current]:not([aria-current="false"], [aria-current=""]))':
          activeButton,
      },
      {
        '&:is(.btn-disabled, :disabled, [disabled], [aria-disabled="true"])': {
          "@layer daisyui": {
            "pointer-events": "none",
            color: "color-mix(in oklch, var(--color-base-content) 20%, #0000)",
            "--btn-bg": "#0000",
            "--btn-border": "#0000",
            "background-image": "none",
            "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
            "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
            "&:not(.btn-link, .btn-ghost)": {
              "background-color": "color-mix(in oklab, var(--color-base-content) 10%, transparent)",
            },
            "@media (forced-colors: active)": { color: "GrayText", "border-color": "GrayText" },
          },
        },
      },
    ],
  },
  "btn-active": activeButton,
  "btn-outline": outlinedButton,
  "btn-dash": {
    "&": [outlinedButton, componentStyle({ "--btn-border-style": "dashed" })],
  },
  "btn-ghost": componentStyle({
    "--btn-bg": "#0000",
    color: "var(--btn-rest-fg, var(--btn-color, var(--color-base-content, currentColor)))",
    "--btn-border": "#0000",
    "background-image": "none",
    "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
    "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
  }),
  "btn-soft": componentStyle({
    "--btn-bg":
      "color-mix(\n      in oklab,\n      var(--btn-color, var(--color-base-content)) 8%,\n      var(--btn-soft-bg, var(--color-base-100))\n    )",
    color: "var(--btn-rest-fg, var(--btn-color, var(--color-base-content)))",
    "--btn-border":
      "color-mix(\n      in oklab,\n      var(--btn-color, var(--color-base-content)) 10%,\n      var(--btn-soft-bg, var(--color-base-100))\n    )",
    "--btn-border-style": "solid",
    "background-image": "none",
    "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
    "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
  }),
  "btn-link": {
    "@layer daisyui": {
      "text-decoration-line": "underline",
      "--btn-bg": "#0000",
      color: "var(--btn-color, var(--color-primary))",
      "--btn-border": "#0000",
      "background-image": "none",
      "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
      "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
    },
  },
  ...colorVariants("btn", ["primary", "secondary", "accent"], (color, content) => ({
    "--btn-color": color,
    "--btn-fg": content,
    "--btn-soft-bg": "initial",
  })),
  "btn-neutral": modifierStyle({
    "--btn-color": "var(--color-neutral)",
    "--btn-fg": "var(--color-neutral-content)",
    "--btn-soft-bg": "var(--color-neutral-content) 80%",
    "--btn-rest-fg": "initial",
  }),
  ...colorVariants("btn", ["info", "success", "warning", "error"], (color, content) => ({
    "--btn-color": color,
    "--btn-fg": content,
    "--btn-soft-bg": "initial",
  })),
  ...sizeVariants("btn", (size, index) => ({
    "--fontsize": size.font,
    "--btn-p": `${0.5 + index * 0.25}rem`,
    "--size": `calc(var(--size-field, 0.25rem) * ${size.field})`,
  })),
  "btn-wide": modifierStyle({ width: "100%", "max-width": "calc(0.25rem * 64)" }),
  "btn-block": modifierStyle({ width: "100%" }),
  "btn-square": modifierStyle({
    "padding-inline": "0px",
    width: "var(--size)",
    height: "var(--size)",
  }),
  "btn-circle": modifierStyle({
    "border-radius": "calc(infinity * 1px)",
    "padding-inline": "0px",
    width: "var(--size)",
    height: "var(--size)",
  }),
  "btn-disabled": {
    ".btn:is(&)": {
      "@layer daisyui": {
        "pointer-events": "none",
        color: "color-mix(in oklch, var(--color-base-content) 20%, #0000)",
        "--btn-bg": "#0000",
        "--btn-border": "#0000",
        "background-image": "none",
        "--btn-inset": "0 0 0 0 oklch(0% 0 0/0)",
        "--btn-shadow": "0 0 0 0 oklch(0% 0 0/0)",
        "&:not(.btn-link, .btn-ghost)": {
          "background-color": "color-mix(in oklab, var(--color-base-content) 10%, transparent)",
        },
        "@media (forced-colors: active)": { color: "GrayText", "border-color": "GrayText" },
      },
    },
  },

  checkbox: {
    "&": [
      componentStyle({
        border:
          "var(--border) solid var(--input-color, color-mix(in oklab, var(--color-base-content) 20%, #0000))",
        position: "relative",
        display: "inline-block",
        "flex-shrink": 0,
        cursor: "pointer",
        appearance: "none",
        "border-radius": "var(--radius-selector)",
        padding: "0.25rem",
        "vertical-align": "middle",
        color: "var(--color-base-content)",
        "box-shadow":
          "0 1px oklch(0% 0 0 / calc(var(--depth) * 0.1)) inset, 0 0 #0000 inset, 0 0 #0000",
        "@media (prefers-reduced-motion: no-preference)": {
          transition: "background-color 0.2s, box-shadow 0.2s",
        },
        "--size": "calc(var(--size-selector, 0.25rem) * 6)",
        width: "var(--size)",
        height: "var(--size)",
        "background-size": "auto, calc(var(--noise) * 100%)",
        "background-image": "none, var(--fx-noise)",
        "&:before": {
          "--tw-content": '""',
          content: "var(--tw-content)",
          display: "block",
          width: "100%",
          height: "100%",
          rotate: "45deg",
          "background-color": "currentcolor",
          opacity: "0%",
          "@media (prefers-reduced-motion: no-preference)": {
            transition: "clip-path 0.3s, opacity 0.1s, rotate 0.3s, translate 0.3s",
            "transition-delay": "0.1s",
          },
          "clip-path": "polygon(20% 100%, 20% 80%, 50% 80%, 50% 80%, 70% 80%, 70% 100%)",
          "box-shadow": "0px 3px 0 0px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset",
          "font-size": "1rem",
          "line-height": 0.75,
        },
        "&:focus-visible": {
          outline: "2px solid var(--input-color, currentColor)",
          "outline-offset": "2px",
        },
        '&:checked, &[aria-checked="true"]': {
          "background-color": "var(--input-color, #0000)",
          "box-shadow":
            "0 0 #0000 inset, 0 8px 0 -4px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset, 0 1px oklch(0% 0 0 / calc(var(--depth) * 0.1))",
          "&:before": {
            "clip-path": "polygon(20% 100%, 20% 80%, 50% 80%, 50% 0%, 70% 0%, 70% 100%)",
            translate: "3.5% -7%",
            opacity: "100%",
          },
          "@media (forced-colors: active)": {
            "&:before": {
              rotate: "0deg",
              "background-color": "transparent",
              "--tw-content": '"✔︎"',
              "clip-path": "none",
            },
          },
          "@media print": {
            "&:before": {
              rotate: "0deg",
              "background-color": "transparent",
              "--tw-content": '"✔︎"',
              "clip-path": "none",
            },
          },
        },
        '&:indeterminate, &[aria-checked="mixed"]': {
          "background-color":
            "var( --input-color, color-mix(in oklab, var(--color-base-content) 20%, #0000) )",
          "&:before": {
            rotate: "0deg",
            opacity: "100%",
            translate: "0 -40%",
            "clip-path": "polygon(20% 100%, 20% 80%, 50% 80%, 50% 80%, 80% 80%, 80% 100%)",
          },
          "@media (forced-colors: active)": {
            "&:before": {
              rotate: "0deg",
              "background-color": "transparent",
              "--tw-content": '"−"',
              "clip-path": "none",
              translate: "0",
            },
          },
        },
      }),
      { "&:disabled": modifierStyle({ cursor: "not-allowed", opacity: "20%" }) },
    ],
  },
  ...colorVariants(
    "checkbox",
    ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "error"],
    (color, content) => ({ color: content, "--input-color": color }),
  ),
  ...sizeVariants("checkbox", (size, index) => ({
    padding: `${0.125 + index * 0.0625}rem`,
    "--size": selectorSize(size.selector),
  })),

  divider: componentStyle({
    display: "flex",
    height: "calc(0.25rem * 4)",
    "flex-direction": "row",
    "align-items": "center",
    "align-self": "stretch",
    "white-space": "nowrap",
    margin: "var(--divider-m, 1rem 0)",
    "--divider-color": "color-mix(in oklab, var(--color-base-content) 10%, transparent)",
    "&:before, &:after": {
      content: '""',
      height: "calc(0.25rem * 0.5)",
      width: "100%",
      "flex-grow": 1,
      "background-color": "var(--divider-color)",
    },
    "@media print, (forced-colors: active)": { "&:before, &:after": { border: "0.5px solid" } },
    "&:not(:empty)": { gap: "calc(0.25rem * 4)" },
  }),
  "divider-horizontal": modifierStyle({
    "--divider-m": "0 1rem",
    "&.divider": {
      height: "auto",
      width: "calc(0.25rem * 4)",
      "flex-direction": "column",
      "&:before": { height: "100%", width: "calc(0.25rem * 0.5)" },
      "&:after": { height: "100%", width: "calc(0.25rem * 0.5)" },
    },
  }),
  "divider-vertical": modifierStyle({
    "--divider-m": "1rem 0",
    "&.divider": {
      height: "calc(0.25rem * 4)",
      width: "auto",
      "flex-direction": "row",
      "&:before": { height: "calc(0.25rem * 0.5)", width: "100%" },
      "&:after": { height: "calc(0.25rem * 0.5)", width: "100%" },
    },
  }),
  ...colorVariants(
    "divider",
    ["neutral", "primary", "secondary", "accent", "success", "warning", "info", "error"],
    (color) => ({ "&:before, &:after": { "background-color": color } }),
  ),
  "divider-start": { "&:before": modifierStyle({ display: "none" }) },
  "divider-end": { "&:after": modifierStyle({ display: "none" }) },

  progress: {
    "@layer daisyui.l1.l2.l3": {
      position: "relative",
      height: "calc(0.25rem * 2)",
      width: "100%",
      appearance: "none",
      overflow: "hidden",
      "border-radius": "var(--radius-box)",
      "background-color": "color-mix(in oklab, currentcolor 20%, transparent)",
      color: "var(--color-base-content)",
      "@media (forced-colors: active)": { border: "1px solid" },
      "&:indeterminate": {
        "background-image":
          "repeating-linear-gradient( 90deg, currentColor -1%, currentColor 10%, #0000 10%, #0000 90% )",
        "background-size": "200%",
        "background-position-x": "15%",
        "@media (prefers-reduced-motion: no-preference)": {
          animation: "progress 5s ease-in-out infinite",
        },
        "@supports (-moz-appearance: none)": {
          "&::-moz-progress-bar": {
            "background-color": "transparent",
            "@media (prefers-reduced-motion: no-preference)": {
              animation: "progress 5s ease-in-out infinite",
              "background-image":
                "repeating-linear-gradient( 90deg, currentColor -1%, currentColor 10%, #0000 10%, #0000 90% )",
              "background-size": "200%",
              "background-position-x": "15%",
            },
          },
        },
      },
      "@supports (-moz-appearance: none)": {
        "&::-moz-progress-bar": {
          "border-radius": "var(--radius-box)",
          "background-color": "currentcolor",
          "@media (forced-colors: active)": { "background-color": "CanvasText" },
          "@media (prefers-reduced-motion: no-preference)": { transition: "inline-size 0.3s ease" },
        },
      },
      "@supports (-webkit-appearance: none)": {
        "&::-webkit-progress-bar": {
          "border-radius": "var(--radius-box)",
          "background-color": "transparent",
        },
        "&::-webkit-progress-value": {
          "border-radius": "var(--radius-box)",
          "background-color": "currentColor",
          "@media (forced-colors: active)": { "background-color": "CanvasText" },
          "@media (prefers-reduced-motion: no-preference)": { transition: "inline-size 0.3s ease" },
        },
      },
    },
    "@layer daisyui.l1": {
      "@media (forced-colors: active)": {
        "&:indeterminate": { "forced-color-adjust": "none", color: "CanvasText" },
      },
    },
  },
  ...colorVariants(
    "progress",
    ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "error"],
    (color) => ({ color }),
  ),

  stats: componentStyle({
    position: "relative",
    display: "inline-grid",
    "grid-auto-flow": "column",
    "overflow-x": "auto",
    "border-radius": "var(--radius-box)",
  }),
  stat: componentStyle({
    display: "inline-grid",
    width: "100%",
    "column-gap": "calc(0.25rem * 4)",
    "padding-inline": "calc(0.25rem * 6)",
    "padding-block": "calc(0.25rem * 4)",
    "grid-template-columns": "repeat(1, 1fr)",
    "&:not(:last-child)": {
      "border-inline-end": "var(--border) dashed color-mix(in oklab, currentColor 10%, #0000)",
      "border-block-end": "none",
    },
  }),
  "stat-figure": componentStyle({
    "grid-column-start": "2",
    "grid-row": "span 3 / span 3",
    "grid-row-start": "1",
    "place-self": "center",
    "justify-self": "flex-end",
  }),
  "stat-title": statCaption,
  "stat-value": componentStyle({
    "grid-column-start": "1",
    "white-space": "nowrap",
    "font-size": "2rem",
    "font-weight": 800,
  }),
  "stat-desc": statCaption,
  "stat-actions": componentStyle({ "grid-column-start": "1", "white-space": "nowrap" }),
  "stats-horizontal": modifierStyle({
    "grid-auto-flow": "column",
    "overflow-x": "auto",
    ".stat:not(:last-child)": {
      "border-inline-end": "var(--border) dashed color-mix(in oklab, currentColor 10%, #0000)",
      "border-block-end": "none",
    },
  }),
  "stats-vertical": modifierStyle({
    "grid-auto-flow": "row",
    "overflow-y": "auto",
    ".stat:not(:last-child)": {
      "border-inline-end": "none",
      "border-block-end": "var(--border) dashed color-mix(in oklab, currentColor 10%, #0000)",
    },
  }),

  card: {
    "@layer daisyui.l1.l2.l3": {
      position: "relative",
      display: "flex",
      "flex-direction": "column",
      "border-radius": "var(--radius-box)",
      "@media (prefers-reduced-motion: no-preference)": { transition: "outline 0.2s ease-in-out" },
      outline: "2px solid #0000",
      "outline-offset": "2px",
      '&:focus-visible, &[aria-checked="true"], &:has(> :checked, > :is([type="checkbox"], [type="radio"]):focus-visible)':
        {
          "outline-color": "currentColor",
          "@media (forced-colors: active)": { "outline-color": "Highlight" },
        },
      '&:has(> :checked:focus-visible), &[aria-checked="true"]:focus-visible, &[aria-checked="true"]:has(> :is([type="checkbox"], [type="radio"]):focus-visible)':
        { "outline-width": "4px" },
      '&:has(> :is([type="checkbox"], [type="radio"]))': {
        cursor: "pointer",
        "user-select": "none",
      },
      '> :is([type="checkbox"], [type="radio"])': { appearance: "none" },
    },
    "@layer daisyui.l1.l2.l3.l4": {
      "figure:first-child": {
        overflow: "hidden",
        "border-start-start-radius": "inherit",
        "border-start-end-radius": "inherit",
        "border-end-start-radius": "unset",
        "border-end-end-radius": "unset",
      },
      "figure:last-child": {
        overflow: "hidden",
        "border-start-start-radius": "unset",
        "border-start-end-radius": "unset",
        "border-end-start-radius": "inherit",
        "border-end-end-radius": "inherit",
      },
      figure: { display: "flex", "align-items": "center", "justify-content": "center" },
    },
  },
  "card-border": modifierStyle({ border: "var(--border) solid var(--color-base-200)" }),
  "card-dash": modifierStyle({ border: "var(--border) dashed var(--color-base-200)" }),
  "image-full": modifierStyle({
    display: "grid",
    "> *": { "grid-column-start": "1", "grid-row-start": "1" },
    "> .card-body": { position: "relative", color: "var(--color-neutral-content)" },
    ":where(figure)": { overflow: "hidden", "border-radius": "inherit" },
    "> figure img": { height: "100%", "object-fit": "cover", filter: "brightness(28%)" },
  }),
  "card-title": componentStyle({
    display: "flex",
    "align-items": "center",
    gap: "calc(0.25rem * 2)",
    "font-size": "var(--cardtitle-fs, 1.125rem)",
    "font-weight": 600,
  }),
  "card-body": {
    "@layer daisyui.l1.l2.l3": {
      display: "flex",
      flex: "auto",
      "flex-direction": "column",
      gap: "calc(0.25rem * 2)",
      padding: "var(--card-p, 1.5rem)",
      "font-size": "var(--card-fs, 0.875rem)",
    },
    "@layer daisyui.l1.l2.l3.l4": { p: { "flex-grow": 1 } },
  },
  "card-actions": componentStyle({
    display: "flex",
    "flex-wrap": "wrap",
    "align-items": "flex-start",
    gap: "calc(0.25rem * 2)",
  }),
  "card-xs": modifierStyle({
    ".card-body": { "--card-p": "0.5rem", "--card-fs": "0.6875rem" },
    ".card-title": { "--cardtitle-fs": "0.875rem" },
  }),
  "card-sm": modifierStyle({
    ".card-body": { "--card-p": "1rem", "--card-fs": "0.75rem" },
    ".card-title": { "--cardtitle-fs": "1rem" },
  }),
  "card-md": modifierStyle({
    ".card-body": { "--card-p": "1.5rem", "--card-fs": "0.875rem" },
    ".card-title": { "--cardtitle-fs": "1.125rem" },
  }),
  "card-lg": modifierStyle({
    ".card-body": { "--card-p": "2rem", "--card-fs": "1rem" },
    ".card-title": { "--cardtitle-fs": "1.25rem" },
  }),
  "card-xl": modifierStyle({
    ".card-body": { "--card-p": "2.5rem", "--card-fs": "1.125rem" },
    ".card-title": { "--cardtitle-fs": "1.375rem" },
  }),
  "card-side": modifierStyle({
    "align-items": "stretch",
    "flex-direction": "row",
    ":where(figure:first-child)": {
      overflow: "hidden",
      "border-start-start-radius": "inherit",
      "border-start-end-radius": "unset",
      "border-end-start-radius": "inherit",
      "border-end-end-radius": "unset",
    },
    ":where(figure:last-child)": {
      overflow: "hidden",
      "border-start-start-radius": "unset",
      "border-start-end-radius": "inherit",
      "border-end-start-radius": "unset",
      "border-end-end-radius": "inherit",
    },
    "figure > *": { "max-width": "unset" },
    ":where(figure > *)": { width: "100%", height: "100%", "object-fit": "cover" },
  }),

  "file-input": {
    "@layer daisyui.l1.l2.l3": {
      cursor: ["pointer", "pointer"],
      border: "var(--border) solid #0000",
      display: "inline-flex",
      appearance: "none",
      "align-items": "center",
      "background-color": "var(--color-base-100)",
      "vertical-align": "middle",
      "-webkit-user-select": "none",
      "user-select": "none",
      width: "clamp(3rem, 20rem, 100%)",
      height: "var(--size)",
      "padding-inline-end": "0.75rem",
      "font-size": "0.875rem",
      "line-height": 2,
      "border-start-start-radius": "var(--join-ss, var(--radius-field))",
      "border-start-end-radius": "var(--join-se, var(--radius-field))",
      "border-end-start-radius": "var(--join-es, var(--radius-field))",
      "border-end-end-radius": "var(--join-ee, var(--radius-field))",
      "border-color": "var(--input-color)",
      "box-shadow":
        "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000) inset, 0 -1px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset",
      "--size": "calc(var(--size-field, 0.25rem) * 10)",
      "--input-color": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
      "&::file-selector-button": {
        "margin-inline-end": "calc(0.25rem * 4)",
        cursor: "pointer",
        "padding-inline": "calc(0.25rem * 4)",
        "-webkit-user-select": "none",
        "user-select": "none",
        height: "calc(100% + var(--border) * 2)",
        "margin-block": "calc(var(--border) * -1)",
        "margin-inline-start": "calc(var(--border) * -1)",
        "font-size": "0.875rem",
        color: "var(--btn-fg)",
        "border-width": "var(--border)",
        "border-style": "solid",
        "border-color": "var(--btn-border)",
        "border-start-start-radius": "calc(var(--join-ss, var(--radius-field) - var(--border)))",
        "border-end-start-radius": "calc(var(--join-es, var(--radius-field) - var(--border)))",
        "font-weight": 600,
        "background-color": "var(--btn-bg)",
        "background-size": "calc(var(--noise) * 100%)",
        "background-image": "var(--fx-noise)",
        "text-shadow": "0 0.5px oklch(1 0 0 / calc(var(--depth) * 0.15))",
        "box-shadow":
          "0 0.5px 0 0.5px color-mix( in oklab, color-mix(in oklab, white 30%, var(--btn-bg)) calc(var(--depth) * 20%), #0000 ) inset, var(--btn-shadow)",
        "--size": "calc(var(--size-field, 0.25rem) * 10)",
        "--btn-bg": "var(--btn-color, var(--color-base-200))",
        "--btn-fg": "var(--color-base-content)",
        "--btn-border": "color-mix(in oklab, var(--btn-bg), #000 5%)",
        "--btn-shadow":
          "0 3px 2px -2px color-mix(in oklab, var(--btn-bg) 30%, #0000),\n        0 4px 3px -2px color-mix(in oklab, var(--btn-bg) 30%, #0000)",
      },
      "&:focus": {
        "--input-color": "var(--color-base-content)",
        "box-shadow": "0 1px color-mix(in oklab, var(--input-color) 10%, #0000)",
        outline: "2px solid var(--input-color)",
        "outline-offset": "2px",
        isolation: "isolate",
      },
    },
    "@layer daisyui.l1.l2": {
      "&:has(> input[disabled]), &:is(:disabled, [disabled])": {
        cursor: "not-allowed",
        "border-color": "var(--color-base-200)",
        "background-color": "var(--color-base-200)",
        "&::placeholder": {
          color: "color-mix(in oklab, var(--color-base-content) 20%, transparent)",
        },
        "box-shadow": "none",
        color: "color-mix(in oklch, var(--color-base-content) 20%, #0000)",
        "&::file-selector-button": {
          cursor: "not-allowed",
          "border-color": "var(--color-base-200)",
          "background-color": "var(--color-base-200)",
          "--btn-border": "#0000",
          "background-image": "none",
          "--btn-fg": "color-mix(in oklch, var(--color-base-content) 20%, #0000)",
        },
      },
    },
  },
  "file-input-ghost": modifierStyle({
    "background-color": "transparent",
    "@media (prefers-reduced-motion: no-preference)": { transition: "background-color 0.2s" },
    "box-shadow": "none",
    "border-color": "#0000",
    "&::file-selector-button": {
      "margin-inline-start": "0px",
      "margin-inline-end": "calc(0.25rem * 4)",
      height: "100%",
      cursor: "pointer",
      "padding-inline": "calc(0.25rem * 4)",
      "-webkit-user-select": "none",
      "user-select": "none",
      "margin-block": "0",
      "border-start-end-radius": "calc(var(--join-ss, var(--radius-field) - var(--border)))",
      "border-end-end-radius": "calc(var(--join-es, var(--radius-field) - var(--border)))",
    },
    "&:focus, &:focus-within": {
      "background-color": "var(--color-base-100)",
      color: "var(--color-base-content)",
      "border-color": "#0000",
      "box-shadow": "none",
    },
  }),
  ...colorVariants(
    "file-input",
    ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "error"],
    (color, content) => ({
      "--btn-color": color,
      "&::file-selector-button": { color: content },
      "&, &:focus, &:focus-within": { "--input-color": color },
    }),
  ),
  "file-input-xs": modifierStyle({
    "--size": "calc(var(--size-field, 0.25rem) * 6)",
    "font-size": "0.6875rem",
    "line-height": "1rem",
    "&::file-selector-button": { "font-size": "0.6875rem" },
  }),
  "file-input-sm": modifierStyle({
    "--size": "calc(var(--size-field, 0.25rem) * 8)",
    "font-size": "0.75rem",
    "line-height": "1.5rem",
    "&::file-selector-button": { "font-size": "0.75rem" },
  }),
  "file-input-md": modifierStyle({
    "--size": "calc(var(--size-field, 0.25rem) * 10)",
    "font-size": "0.875rem",
    "line-height": 2,
    "&::file-selector-button": { "font-size": "0.875rem" },
  }),
  "file-input-lg": modifierStyle({
    "--size": "calc(var(--size-field, 0.25rem) * 12)",
    "font-size": "1.125rem",
    "line-height": "2.5rem",
    "&::file-selector-button": { "font-size": "1.125rem" },
  }),
  "file-input-xl": modifierStyle({
    "padding-inline-end": "calc(0.25rem * 6)",
    "--size": "calc(var(--size-field, 0.25rem) * 14)",
    "font-size": "1.125rem",
    "line-height": "3rem",
    "&::file-selector-button": { "font-size": "1.375rem" },
  }),

  select: {
    "@layer daisyui.l1.l2.l3": [
      {
        position: "relative",
        display: "inline-flex",
        "flex-shrink": 1,
        appearance: "none",
        "align-items": "center",
        gap: "calc(0.25rem * 1.5)",
        "background-color": "var(--color-base-100)",
        "padding-inline-start": "calc(0.25rem * 3)",
        "padding-inline-end": "calc(0.25rem * 7)",
        "vertical-align": "middle",
        "--size": "calc(var(--size-field, 0.25rem) * var(--sl-size-mul, 10))",
        "--input-color": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
        width: "clamp(3rem, 20rem, 100%)",
        height: "var(--size)",
        "font-size": "max(var(--font-size, 0rem), var(--font-size-min, 0.875rem))",
        "touch-action": "manipulation",
        "border-start-start-radius": "var(--join-ss, var(--radius-field))",
        "border-start-end-radius": "var(--join-se, var(--radius-field))",
        "border-end-start-radius": "var(--join-es, var(--radius-field))",
        "border-end-end-radius": "var(--join-ee, var(--radius-field))",
        "background-image":
          "linear-gradient(45deg, #0000 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, #0000 50%)",
        "background-position":
          "calc(100% - 20px) calc(1px + 50%), calc(100% - 16.1px) calc(1px + 50%)",
        "background-size": "4px 4px, 4px 4px",
        "background-repeat": "no-repeat",
        "white-space": "nowrap",
        overflow: "hidden",
        "text-overflow": "ellipsis",
        border: "var(--border) solid var(--input-color, #0000)",
        "box-shadow":
          "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000) inset, 0 -1px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset",
        '[dir="rtl"] &': {
          "background-position": "calc(0% + 12px) calc(1px + 50%), calc(0% + 16px) calc(1px + 50%)",
        },
        "&[multiple]": {
          height: "auto",
          overflow: "auto",
          "padding-block": "calc(0.25rem * 3)",
          "padding-inline-end": "calc(0.25rem * 3)",
          "background-image": "none",
        },
        select: {
          "margin-inline-start": "calc(0.25rem * -3)",
          "margin-inline-end": "calc(0.25rem * -7)",
          width: "calc(100% + 2.75rem)",
          appearance: "none",
          "padding-inline-start": "calc(0.25rem * 3)",
          "padding-inline-end": "calc(0.25rem * 7)",
          height: "calc(100% - calc(var(--border) * 2))",
          "align-items": "center",
          background: "inherit",
          "border-radius": "inherit",
          "border-style": "none",
          "&::placeholder": { color: "var(--color-base-content)", opacity: "50%" },
          "&:focus, &:focus-within": {
            "--tw-outline-style": "none",
            "outline-style": "none",
            "@media (forced-colors: active)": {
              outline: "2px solid transparent",
              "outline-offset": "2px",
            },
          },
          "&:not(:last-child)": {
            "margin-inline-end": "calc(0.25rem * -5.5)",
            "background-image": "none",
          },
        },
        "&:focus, &:focus-within, &:open": {
          "--input-color": "var(--color-base-content)",
          "box-shadow":
            "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000)",
          outline: "2px solid var(--input-color)",
          "outline-offset": "2px",
        },
        "&:open": {
          "background-image":
            "linear-gradient(135deg, #0000 50%, currentColor 50%), linear-gradient(45deg, currentColor 50%, #0000 50%)",
        },
      },
      {
        "&, & select": {
          "@supports (appearance: base-select)": {
            "&, &::picker(select)": { appearance: "base-select" },
          },
          "&::picker(select)": {
            color: "inherit",
            "max-height": "min(24rem, 70dvh)",
            "margin-inline": "0.5rem",
            translate: "-0.5rem 0",
            border: "var(--border) solid var(--color-base-200)",
            "margin-block": "calc(0.25rem * 2)",
            "border-radius": "var(--radius-box)",
            padding: "calc(0.25rem * 2)",
            "background-color": "inherit",
            "box-shadow": [
              "0 2px calc(var(--depth) * 3px) -2px oklch(0% 0 0/0.2)",
              "0 20px 25px -5px rgb(0 0 0 / calc(var(--depth) * 0.1)), 0 8px 10px -6px rgb(0 0 0 / calc(var(--depth) * 0.1))",
            ],
          },
          "&::picker-icon": {
            display: "none",
            "@media (forced-colors: active)": { display: "block" },
          },
          selectedcontent: {
            width: "100%",
            overflow: "hidden",
            "text-overflow": "ellipsis",
            "white-space": "nowrap",
          },
          optgroup: {
            "padding-top": "0.5em",
            option: { "&:nth-child(1)": { "margin-top": "0.5em" } },
          },
          option: {
            "border-radius": "var(--radius-field)",
            "padding-block": "calc(0.25rem * 1.5)",
            "padding-inline": "calc(0.25rem * var(--option-px, 3))",
            "transition-property": "color, background-color",
            "transition-duration": "0.2s",
            "transition-timing-function": "cubic-bezier(0, 0, 0.2, 1)",
            "white-space": "normal",
            "&:not(:disabled)": {
              "&:hover, &:focus-visible": {
                cursor: "pointer",
                "background-color":
                  "color-mix(in oklab, var(--color-base-content) 10%, transparent)",
                "--tw-outline-style": "none",
                "outline-style": "none",
                "@media (forced-colors: active)": {
                  outline: "2px solid transparent",
                  "outline-offset": "2px",
                },
              },
              "&:active": {
                "background-color": "var(--color-neutral)",
                color: "var(--color-neutral-content)",
                "box-shadow": "0 2px calc(var(--depth) * 3px) -2px var(--color-neutral)",
              },
            },
          },
        },
        '[dir="rtl"] &': { "&::picker(select), select::picker(select)": { translate: "0.5rem 0" } },
      },
    ],
    "@layer daisyui.l1.l2": {
      "&:has(> select[disabled]), &:is(:disabled, [disabled]), fieldset:disabled &": {
        cursor: "not-allowed",
        "border-color": "var(--color-base-200)",
        "background-color": "var(--color-base-200)",
        "&:is(select), :is(select)": {
          color: "color-mix(in oklab, var(--color-base-content) 40%, transparent)",
        },
        "box-shadow": "none",
        "&::placeholder, ::placeholder": { color: "var(--color-base-content)", opacity: "20%" },
      },
      "&:has(> select[disabled]) > select[disabled]": { cursor: "not-allowed" },
    },
  },
  "select-ghost": modifierStyle({
    "background-color": "transparent",
    "@media (prefers-reduced-motion: no-preference)": { transition: "background-color 0.2s" },
    "box-shadow": "none",
    "border-color": "#0000",
    "&:focus, &:focus-within, &:open": {
      "background-color": "var(--color-base-100)",
      color: "var(--color-base-content)",
      "border-color": "#0000",
      "box-shadow": "none",
    },
    "&::picker(select)": {
      "background-color": "var(--color-base-100)",
      color: "var(--color-base-content)",
    },
  }),
  ...colorVariants(
    "select",
    ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "error"],
    (color) => ({ "&, &:focus, &:focus-within, &:open": { "--input-color": color } }),
  ),
  ...sizeVariants("select", (size, index) => ({
    "--sl-size-mul": String(size.field),
    "--font-size-min": size.font,
    "--option-px": ["2", "2.5", "3", "4", "5"][index],
    ".floating-label:has(&)": floatingLabel(size.font, index),
  })),

  alert: {
    "border-width": "var(--border)",
    "border-color": "var(--alert-border-color, var(--color-base-200))",
    "@layer daisyui.l1.l2.l3": {
      "border-style": "solid",
      "--alert-border-color": "var(--color-base-200)",
      display: "grid",
      "align-items": "center",
      gap: "calc(0.25rem * 4)",
      "border-radius": "var(--radius-box)",
      "padding-inline": "calc(0.25rem * 4)",
      "padding-block": "calc(0.25rem * 3)",
      color: "var(--color-base-content)",
      "background-color": "var(--alert-color, var(--color-base-200))",
      "justify-content": "start",
      "justify-items": "start",
      "grid-auto-flow": "column",
      "grid-template-columns": "auto",
      "text-align": "start",
      "font-size": "0.875rem",
      "line-height": "1.25rem",
      "background-size": "auto, calc(var(--noise) * 33%)",
      "background-image": "none, var(--fx-noise)",
      "box-shadow":
        "0 3px 0 -2px oklch(100% 0 0 / calc(var(--depth) * 0.08)) inset, 0 1px color-mix( in oklab, color-mix(in oklab, #000 20%, var(--alert-color, var(--color-base-200))) calc(var(--depth) * 20%), #0000 ), 0 4px 3px -2px oklch(0% 0 0 / calc(var(--depth) * 0.08))",
      "&:has(> :nth-child(2))": {
        "grid-template-columns": "auto minmax(auto, 1fr)",
        '&:not(:has(> :nth-child(3), > :is(svg, img, i))):has( > :last-child:is(button, .btn, [class*="btn"]), > :last-child > :is(button, .btn, [class*="btn"]) )':
          { "grid-template-columns": "minmax(auto, 1fr) auto" },
      },
    },
  },
  ...colorVariants("alert", ["info", "success", "warning", "error"], (color, content) => ({
    color: content,
    "--alert-border-color": color,
    "--alert-color": color,
  })),
  "alert-soft": {
    "@layer daisyui.l1": {
      color: "var(--alert-color, var(--color-base-content))",
      background:
        "color-mix( in oklab, var(--alert-color, var(--color-base-content)) 8%, var(--color-base-100) )",
      "--alert-border-color":
        "color-mix(\n      in oklab,\n      var(--alert-color, var(--color-base-content)) 10%,\n      var(--color-base-100)\n    )",
      "box-shadow": "none",
      "background-image": "none",
    },
  },
  "alert-outline": {
    "@layer daisyui.l1": {
      "background-color": "transparent",
      color: "var(--alert-color)",
      "box-shadow": "none",
      "background-image": "none",
    },
  },
  "alert-dash": {
    "@layer daisyui.l1": {
      "background-color": "transparent",
      color: "var(--alert-color)",
      "border-style": "dashed",
      "box-shadow": "none",
      "background-image": "none",
    },
  },
  "alert-vertical": modifierStyle({
    "justify-content": "center",
    "justify-items": "center",
    "grid-auto-flow": "row",
    "grid-template-columns": "auto",
    "text-align": "center",
    "&:has(> :nth-child(2))": { "grid-template-columns": "auto" },
  }),
  "alert-horizontal": modifierStyle({
    "justify-content": "start",
    "justify-items": "start",
    "grid-auto-flow": "column",
    "grid-template-columns": "auto",
    "text-align": "start",
    "&:has(> :nth-child(2))": {
      "grid-template-columns": "auto minmax(auto, 1fr)",
      '&:not(:has(> :nth-child(3), > :is(svg, img, i))):has( > :last-child:is(button, .btn, [class*="btn"]), > :last-child > :is(button, .btn, [class*="btn"]) )':
        { "grid-template-columns": "minmax(auto, 1fr) auto" },
    },
  }),

  label: componentStyle({
    display: "inline-flex",
    "align-items": "center",
    gap: "calc(0.25rem * 1.5)",
    "white-space": "nowrap",
    color: "color-mix(in oklab, currentcolor 60%, transparent)",
    "&:has(input)": { cursor: "pointer" },
    "&:is(.input > *, .select > *)": {
      display: "flex",
      height: "calc(100% - 0.5rem)",
      "align-items": "center",
      "padding-inline": "calc(0.25rem * 3)",
      "white-space": "nowrap",
      "font-size": "inherit",
      "&:first-child": {
        "margin-inline-start": "calc(0.25rem * -3)",
        "margin-inline-end": "calc(0.25rem * 3)",
        "border-inline-end": "var(--border) solid color-mix(in oklab, currentColor 10%, #0000)",
      },
      "&:last-child": {
        "margin-inline-start": "calc(0.25rem * 3)",
        "margin-inline-end": "calc(0.25rem * -3)",
        "border-inline-start": "var(--border) solid color-mix(in oklab, currentColor 10%, #0000)",
      },
    },
  }),
  "floating-label": componentStyle({
    position: "relative",
    display: "flex",
    "::placeholder": {
      "@media (prefers-reduced-motion: no-preference)": {
        transition:
          "top 0.1s ease-out, translate 0.1s ease-out, scale 0.1s ease-out, opacity 0.1s ease-out",
      },
    },
    "> span": {
      position: "absolute",
      "inset-inline-start": "calc(0.25rem * 3)",
      "z-index": 1,
      "background-color": "var(--color-base-100)",
      "padding-inline": "0.25rem",
      opacity: "0%",
      "font-size": "var(--font-size, 0.875rem)",
      top: "calc(var(--size-field, 0.25rem) * var(--top-mul, 5))",
      "line-height": 1,
      "border-radius": "2px",
      "pointer-events": "none",
      translate: "0 -50%",
      "@media (prefers-reduced-motion: no-preference)": {
        transition:
          "top 0.1s ease-out, translate 0.1s ease-out, scale 0.1s ease-out, opacity 0.1s ease-out",
      },
    },
    "&:focus-within, &:not(:has(input:placeholder-shown, textarea:placeholder-shown))": {
      "::placeholder": {
        opacity: "0%",
        top: "0",
        translate: "-12.5% calc(-50% - 0.125em)",
        scale: "0.75",
        "pointer-events": "auto",
      },
      ":dir(rtl)::placeholder": { translate: "12.5% calc(-50% - 0.125em)" },
      "> span": {
        opacity: "100%",
        top: "0",
        translate: "-12.5% calc(-50% - 0.125em)",
        scale: "0.75",
        "pointer-events": "auto",
        "z-index": 2,
        "&:dir(rtl)": { translate: "12.5% calc(-50% - 0.125em)" },
      },
    },
    "&:has(:disabled, [disabled])": { "> span": { opacity: "0%" } },
  }),

  input: {
    "&": [
      {
        "@layer daisyui.l1.l2.l3": {
          position: "relative",
          display: "inline-flex",
          "flex-shrink": 1,
          appearance: "none",
          "align-items": "center",
          gap: "calc(0.25rem * 2)",
          "background-color": "var(--color-base-100)",
          "padding-inline": "calc(0.25rem * 3)",
          "vertical-align": "middle",
          "white-space": "nowrap",
          "--size": "calc(var(--size-field, 0.25rem) * var(--in-size-mul, 10))",
          "--input-color": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
          cursor: "text",
          width: "clamp(3rem, 20rem, 100%)",
          height: "var(--size)",
          "font-size": "max(var(--font-size, 0rem), var(--font-size-min, 0.875rem))",
          "touch-action": "manipulation",
          "border-start-start-radius": "var(--join-ss, var(--radius-field))",
          "border-start-end-radius": "var(--join-se, var(--radius-field))",
          "border-end-start-radius": "var(--join-es, var(--radius-field))",
          "border-end-end-radius": "var(--join-ee, var(--radius-field))",
          border: "var(--border) solid var(--input-color, #0000)",
          "box-shadow":
            "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000) inset, 0 -1px oklch(100% 0 0 / calc(var(--depth) * 0.1)) inset",
          input: {
            height: "100%",
            width: "100%",
            appearance: "none",
            "background-color": "transparent",
            border: "none",
            "&::placeholder": { color: "var(--color-base-content)", opacity: "50%" },
            "&:focus, &:focus-within": {
              "--tw-outline-style": "none",
              "outline-style": "none",
              "@media (forced-colors: active)": {
                outline: "2px solid transparent",
                "outline-offset": "2px",
              },
            },
            "&::-webkit-calendar-picker-indicator": { "inset-inline-end": "-0.15em" },
          },
          "&::-webkit-inner-spin-button": { "margin-inline-end": "-10px" },
          "&::-webkit-calendar-picker-indicator": { "inset-inline-end": "0.75em" },
          "input&, input": {
            position: "relative",
            display: "inline-flex",
            "text-align": "start",
            '&[type="url"], &[type="tel"], &[type="email"], &[type="number"]': { direction: "ltr" },
            "&::-webkit-datetime-edit, &::-webkit-date-and-time-value": {
              display: "grid",
              "min-height": "100%",
              "align-items": "center",
              "text-align": "inherit",
            },
            "&::-webkit-inner-spin-button": {
              "margin-block": "calc(0.25rem * var(--spin-my, -3))",
            },
            "&::-webkit-calendar-picker-indicator": {
              position: "absolute",
              width: "1em",
              height: "1em",
              cursor: "pointer",
            },
            "&::-webkit-color-swatch-wrapper": { "padding-block": "0.25rem" },
          },
          "&:focus, &:focus-within": {
            "--input-color": "var(--color-base-content)",
            "box-shadow":
              "0 1px color-mix(in oklab, var(--input-color) calc(var(--depth) * 10%), #0000)",
            outline: "2px solid var(--input-color)",
            "outline-offset": "2px",
          },
          "@media (pointer: coarse)": {
            "@supports (-webkit-touch-callout: none)": {
              "&:focus, &:focus-within": { "--font-size": "1rem" },
            },
          },
        },
        "@layer daisyui.l1.l2": {
          "&:has(> input[disabled]), &:is(:disabled, [disabled]), fieldset:disabled &": {
            cursor: "not-allowed",
            "border-color": "var(--color-base-200)",
            "background-color": "var(--color-base-200)",
            "&:is(input), :is(input)": {
              color: "color-mix(in oklab, var(--color-base-content) 40%, transparent)",
            },
            "box-shadow": "none",
            "&::placeholder, ::placeholder": { color: "var(--color-base-content)", opacity: "20%" },
          },
          "&:has(> input[disabled]) > input[disabled]": { cursor: "not-allowed" },
        },
      },
      {
        ':is(&[type="url"], &[type="tel"], &[type="email"], &[type="number"]):dir(rtl)': {
          "border-start-start-radius": "var(--join-se, var(--radius-field))",
          "border-start-end-radius": "var(--join-ss, var(--radius-field))",
          "border-end-start-radius": "var(--join-ee, var(--radius-field))",
          "border-end-end-radius": "var(--join-es, var(--radius-field))",
        },
      },
    ],
  },
  "input-ghost": ghostInput,
  ...colorVariants(
    "input",
    ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "error"],
    (color) => ({ "&, &:focus, &:focus-within": { "--input-color": color } }),
  ),
  ...sizeVariants("input", (size, index) => ({
    "--in-size-mul": String(size.field),
    "--font-size-min": size.font,
    "--spin-my": ["-1", "-2", "-3", "-3", "-4"][index],
    ".floating-label:has(&)": floatingLabel(size.font, index),
  })),
}

function roundedUtilities(): Record<string, Style> {
  const styles: Record<string, Style> = {}
  const radii = ["box", "field", "selector"]
  for (const radius of radii)
    styles[`rounded-${radius}`] = { "border-radius": `var(--radius-${radius})` }
  for (const radius of radii) {
    const value = `var(--radius-${radius})`
    styles[`rounded-t-${radius}`] = {
      "border-top-left-radius": value,
      "border-top-right-radius": value,
    }
    styles[`rounded-b-${radius}`] = {
      "border-bottom-left-radius": value,
      "border-bottom-right-radius": value,
    }
    styles[`rounded-l-${radius}`] = {
      "border-top-left-radius": value,
      "border-bottom-left-radius": value,
    }
    styles[`rounded-r-${radius}`] = {
      "border-top-right-radius": value,
      "border-bottom-right-radius": value,
    }
    styles[`rounded-tl-${radius}`] = { "border-top-left-radius": value }
    styles[`rounded-tr-${radius}`] = { "border-top-right-radius": value }
    styles[`rounded-br-${radius}`] = { "border-bottom-right-radius": value }
    styles[`rounded-bl-${radius}`] = { "border-bottom-left-radius": value }
  }
  return styles
}
const utilities: Readonly<Record<string, Style>> = {
  glass: {
    border: "none",
    "backdrop-filter": "blur(var(--glass-blur, 40px))",
    "background-color": "#0000",
    "background-image":
      "linear-gradient( 135deg, oklch(100% 0 0 / var(--glass-opacity, 30%)) 0%, oklch(0% 0 0 / 0%) 100% ), linear-gradient( var(--glass-reflect-degree, 100deg), oklch(100% 0 0 / var(--glass-reflect-opacity, 5%)) 25%, oklch(0% 0 0 / 0%) 25% )",
    "box-shadow":
      "0 0 0 1px oklch(100% 0 0 / var(--glass-border-opacity, 20%)) inset, 0 0 0 2px oklch(0% 0 0 / 5%)",
    "text-shadow": "0 1px oklch(0% 0 0 / var(--glass-text-shadow-opacity, 5%))",
  },
  join: {
    display: "inline-flex",
    "align-items": "stretch",
    "--join-ss": "0",
    "--join-se": "0",
    "--join-es": "0",
    "--join-ee": "0",
    "--join-ml": "0",
    "--join-mt": "0",
    "--join-last": "0",
    "--join-v": "0",
    "--join-h": "1",
    "@scope (&)": {
      ":where(:scope > :focus, :scope > :has(:focus))": { "z-index": 2 },
      "@media (hover: hover)": {
        ":where(:scope > .btn:hover, :scope > :has(.btn:hover))": { "z-index": 1 },
      },
      ":where(:scope > :first-child)": {
        "--join-ss": "var(--join-r-ss, var(--join-r, var(--radius-field)))",
        "--join-se": "calc(var(--join-r-se, var(--join-r, var(--radius-field))) * var(--join-v))",
        "--join-es": "calc(var(--join-r-es, var(--join-r, var(--radius-field))) * var(--join-h))",
        "--join-ee": "0",
      },
      ":where(:scope > :last-child)": {
        "--join-ss": "0",
        "--join-se": "calc(var(--join-r-se, var(--join-r, var(--radius-field))) * var(--join-h))",
        "--join-es": "calc(var(--join-r-es, var(--join-r, var(--radius-field))) * var(--join-v))",
        "--join-ee": "var(--join-r-ee, var(--join-r, var(--radius-field)))",
        "--join-last": "1",
      },
      ":where(:scope > :only-child)": {
        "--join-ss": "var(--join-r-ss, var(--join-r, var(--radius-field)))",
        "--join-se": "var(--join-r-se, var(--join-r, var(--radius-field)))",
        "--join-es": "var(--join-r-es, var(--join-r, var(--radius-field)))",
        "--join-ee": "var(--join-r-ee, var(--join-r, var(--radius-field)))",
      },
      ":where(:scope > :not(:first-child))": {
        "--join-ml": "calc(var(--border, 1px) * -1 * var(--join-h))",
        "--join-mt": "calc(var(--border, 1px) * -1 * var(--join-v))",
      },
    },
    ":where(&)": {
      "--join-r": "initial",
      "--join-r-ss": "initial",
      "--join-r-se": "initial",
      "--join-r-es": "initial",
      "--join-r-ee": "initial",
    },
  },
  "join-item": {
    "@layer daisyui.l1.l2.l3.l4": {
      "> *": {
        "--join-ss": "initial",
        "--join-se": "initial",
        "--join-es": "initial",
        "--join-ee": "initial",
        "--join-last": "initial",
      },
    },
    "border-style": "solid",
    "border-width": "var(--border, 1px)",
    "border-start-start-radius": "var(--join-ss)",
    "border-start-end-radius": "var(--join-se)",
    "border-end-start-radius": "var(--join-es)",
    "border-end-end-radius": "var(--join-ee)",
    "&:not(:disabled, [disabled], .btn-disabled)": {
      "margin-inline-start": "var(--join-ml, 0)",
      "margin-block-start": "var(--join-mt, 0)",
    },
    "&:is(:disabled, [disabled], .btn-disabled)": {
      "border-width": "var(--border, 1px)",
      "border-inline-end-width":
        "calc(var(--border, 1px) * max(var(--join-v), var(--join-last, 0)))",
      "border-block-end-width":
        "calc(var(--border, 1px) * max(var(--join-h), var(--join-last, 0)))",
    },
  },
  "join-vertical": { "flex-direction": "column", "--join-v": "1", "--join-h": "0" },
  "join-horizontal": { "flex-direction": "row", "--join-v": "0", "--join-h": "1" },
  ...roundedUtilities(),
  prose: {
    ":root &": {
      "--tw-prose-body": "color-mix(in oklab, var(--color-base-content) 80%, #0000)",
      "--tw-prose-headings": "var(--color-base-content)",
      "--tw-prose-lead": "var(--color-base-content)",
      "--tw-prose-links": "var(--color-base-content)",
      "--tw-prose-bold": "var(--color-base-content)",
      "--tw-prose-counters": "var(--color-base-content)",
      "--tw-prose-bullets": "color-mix(in oklab, var(--color-base-content) 50%, #0000)",
      "--tw-prose-hr": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
      "--tw-prose-quotes": "var(--color-base-content)",
      "--tw-prose-quote-borders": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
      "--tw-prose-captions": "color-mix(in oklab, var(--color-base-content) 50%, #0000)",
      "--tw-prose-code": "var(--color-base-content)",
      "--tw-prose-pre-code": "var(--color-neutral-content)",
      "--tw-prose-pre-bg": "var(--color-neutral)",
      "--tw-prose-th-borders": "color-mix(in oklab, var(--color-base-content) 50%, #0000)",
      "--tw-prose-td-borders": "color-mix(in oklab, var(--color-base-content) 20%, #0000)",
      "--tw-prose-kbd": "color-mix(in oklab, var(--color-base-content) 80%, #0000)",
      ":where(code):not(pre > code)": {
        "background-color": "var(--color-base-200)",
        "border-radius": "var(--radius-selector)",
        border: "var(--border) solid var(--color-base-300)",
        "padding-inline": "0.5em",
        "padding-block": "0.2em",
        "font-weight": "inherit",
        "&:before, &:after": { display: "none" },
      },
    },
  },
}
