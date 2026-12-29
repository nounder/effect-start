import { Bundle, h, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_, next) {
    const bundle = yield* Bundle.Bundle
    const tailwind = yield* Tailwind.Tailwind
    return h.html
      .class("h-full")
      .children(
        h.head(
          h.title("Chat"),
          h.meta.attrs({ name: "viewport", content: "width=device-width, initial-scale=1" }),
          h.link.attrs({ rel: "stylesheet", href: tailwind.path }),
          h.script.attrs({ type: "module", src: bundle.resolve("effect-start/datastar") }),
        ),
        h.body
          .attrs({ class: "h-full font-sans", "data-init": (e) => e.actions.get("/dev") })
          .children(yield* next.html),
      )
  }),
)
