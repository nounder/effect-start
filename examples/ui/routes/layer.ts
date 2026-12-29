import { Bundle, h, Html, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_, next) {
    const bundle = yield* Bundle.Bundle
    const tailwind = yield* Tailwind.Tailwind
    return [
      Html.unsafe("<!doctype html>"),
      h.html.attrs({ lang: "en" }).children(
        h.head(
          h.meta.attrs({ charset: "utf-8" }),
          h.meta.attrs({ name: "color-scheme", content: "light dark" }),
          h.meta.attrs({ name: "viewport", content: "width=device-width, initial-scale=1" }),
          h.meta.attrs({
            name: "description",
            content: "Tailwind-first UI components for effect-start, built on native HTML.",
          }),
          h.title("Components — effect/ui"),
          h.link.attrs({
            rel: "icon",
            href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2318181b'/%3E%3Cpath d='M10 22 22 10M15 24 24 15' stroke='white' stroke-width='2.5'/%3E%3C/svg%3E",
          }),
          h.link.attrs({ rel: "stylesheet", href: tailwind.path }),
          h.link.attrs({ rel: "stylesheet", href: bundle.resolve("app.css") }),
          h.script.attrs({ type: "module", src: bundle.resolve("effect-start/datastar") }),
        ),
        h.body
          .class("bg-background text-foreground font-sans antialiased")
          .children(yield* next.html),
      ),
    ]
  }),
)
