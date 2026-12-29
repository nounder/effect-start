import { Bundle, h, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_, next) {
    const bundle = yield* Bundle.Bundle
    const tailwind = yield* Tailwind.Tailwind

    return h.html(
      h.head(
        h.title("Github Explorer"),
        h.meta.attrs({ name: "viewport", content: "width=device-width, initial-scale=1" }),
        h.link.attrs({ rel: "stylesheet", href: tailwind.path }),
        h.link.attrs({ rel: "stylesheet", href: bundle.resolve("app.css") }),
        h.script.attrs({
          async: true,
          type: "module",
          src: bundle.resolve("effect-start/datastar"),
        }),
      ),
      h.body
        .class("h-full bg-[#0d1117] font-sans text-[#e6edf3] antialiased")
        .children(yield* next.html),
    )
  }),
)
