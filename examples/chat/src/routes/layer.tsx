import { Bundle, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_, next) {
    const bundle = yield* Bundle.Bundle
    const tailwind = yield* Tailwind.Tailwind
    return (
      <html class="h-full">
        <head>
          <title>Chat</title>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1"
          />
          <link
            rel="stylesheet"
            href={tailwind.path}
          />
          <script
            type="module"
            src={bundle.resolve("effect-start/datastar")}
          ></script>
        </head>
        <body
          class="h-full font-sans"
          data-init={(e) => e.actions.get("/dev")}
        >
          {yield* next.html}
        </body>
      </html>
    )
  }),
)
