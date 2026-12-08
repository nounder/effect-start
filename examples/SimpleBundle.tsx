/** @jsxImportSource effect-start */
import { Context, Layer, Schema } from "effect"
import { Route, Start } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

class SomeService extends Context.Service<SomeService, {}>()("SomeService") {}

const routes = Route.map({
  "*": Route.use(
    Route.html(function* (props, next) {
      const tailwind = yield* Tailwind.Tailwind
      yield* SomeService

      return (
        <html>
          <head>
            <title>Hello</title>
            <link
              rel="stylesheet"
              href={tailwind.path}
            />
          </head>
          <body class="bg-black text-white">
            {/* TODO: figure out better api */}
            <div>{yield* next.html}</div>
          </body>
        </html>
      )
    }),
  ),
  "/": Route.get(Route.redirect("/todos")),
  "/todos": Route.make(
    Route.get(
      Route.html(function* () {
        return (
          <p>
            <b>h</b>ello
          </p>
        )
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
