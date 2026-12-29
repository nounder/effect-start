import { Context, Layer, Schema } from "effect"
import { h, Route, Start } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

class SomeService extends Context.Service<SomeService, {}>()("SomeService") {}

const routes = Route.map({
  "*": Route.use(
    Route.html(function* (_ctx, next) {
      const tailwind = yield* Tailwind.Tailwind
      yield* SomeService

      return h.html(
        h.head(
          h.title("Hello"),
          h.link.attrs({
            rel: "stylesheet",
            href: tailwind.path,
          }),
        ),
        h.body.class("bg-black text-white").children(h.div(yield* next.html)),
      )
    }),
  ),
  "/": Route.get(Route.redirect("/todos")),
  "/todos": Route.make(
    Route.get(
      Route.html(function* () {
        return h.p(h.b("h"), "ello")
      }),
    ),
    Route.post(
      Route.schemaBodyJson({
        name: Schema.String,
      }),
      Route.json(function* () {
        return {
          ok: true,
        }
      }),
    ),
  ),
})

export default Start.pack(
  Layer.succeed(SomeService, {}),
  Route.layer(routes),
  Tailwind.layer({ sources: [import.meta.url] }),
)

Start.runMain(import.meta)
