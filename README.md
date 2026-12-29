# Effect Start

Build full-stack apps with Effect and server-rendered HTML. Effect Start is early-stage; see [`examples/`](examples/) for more.

## Quick start

Use Bun 1.4.4 or newer and Effect 4.2.2 or newer in the 4.x line.

```sh
bun add effect-start 'effect@^4.2.2'
```

Create `server.ts`:

```ts
import { h, Html, Route, Start } from "effect-start"

function Greeting(name: string) {
  return h.h1(`Hello, ${name}!`)
}

export default Start.pack(
  Route.layer({
    "/": Route.get(
      Route.html([
        Html.unsafe("<!doctype html>"),
        h.html
          .attrs({ lang: "en" })
          .children(
            h.head(h.meta.attrs({ charset: "utf-8" }), h.title("Effect Start")),
            h.body(Greeting("world")),
          ),
      ]),
    ),
  }),
)

Start.runMain(import.meta)
```

Run `bun server.ts`. The same entrypoint exports the app layer and starts the server when run directly. `Start.pack` wires layers by their dependencies rather than requiring dependency order. Supply any services your layers need that the server doesn't already provide.

### Server HTML

Build HTML in `.ts` files without JSX. A component is a plain function; call it to get its output. Pass children directly to a tag, or use `.children(...)` after setting attributes:

```ts
const highlighted = true

h.div(h.p("One"), h.p("Two"))
h.div
  .id("panel")
  .class("rounded", highlighted && "bg-yellow-100")
  .children(h.p("One"))
h.input.attrs({ name: "title", required: true }).value("Draft")
```

Use arrays for fragments and lists. `Html.Element` is the output and child type; `Html.text(element)` serializes it to HTML. Use `h.text(value)` for explicit text nodes and `h.el(tag, ...children)` when the tag name is dynamic.

`h` uses Effect UI's HTML and SVG builders without mounting a component. `.key(...)` doesn't produce an HTML attribute or reconcile a list. Use `.attr(...)` for markup; `.prop(...)` and `.props(...)` only support `value`, `checked`, `selected`, and `open`. Use Cell or Datastar attributes for browser behavior, not Effect UI handlers, refs, or lifecycle hooks.

Strings inside builders are escaped. A string passed directly to `Route.html` is already HTML, so use `h.text(...)` for untrusted text. In a layout, put `yield* next.html` inside `h.body(...)` to insert the page without escaping its markup again.

### File-based routing

Replace `Route.layer(...)` with `FileRouter.layer()` to discover routes in the `routes/` directory next to `server.ts`. Each `route.ts` or `layer.ts` default-exports a route set. A `layer.ts` wraps routes in its directory and descendants.

```text
src/
  server.ts
  routes/
    layer.ts                  # shared middleware
    route.ts                  # /
    admin/
      layer.ts               # admin middleware
      route.ts               # /admin
      data.json/route.ts      # /admin/data.json
    users/[id]/route.ts       # /users/:id
    [[rest]]/route.ts         # /*
```

### Tailwind CSS

`Tailwind.layer` scans source files for class names and serves the generated stylesheet without a CSS file or an additional package. Add it to the app:

```ts
import { FileRouter, Start } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Start.pack(FileRouter.layer(), Tailwind.layer({ sources: [import.meta.dirname] }))

Start.runMain(import.meta)
```

Link it from your HTML layout (`routes/layer.ts`):

```ts
import { h, Html, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_ctx, next) {
    const tailwind = yield* Tailwind.Tailwind
    return [
      Html.unsafe("<!doctype html>"),
      h.html(
        h.head(h.title("App"), h.link.attrs({ rel: "stylesheet", href: tailwind.path })),
        h.body(yield* next.html),
      ),
    ]
  }),
)
```

To compile a CSS file with the official Tailwind package instead, install `tailwindcss` as a dev dependency and register the bundle plugin in `bunfig.toml`:

```toml
[serve.static]
plugins = ["effect-start/tailwind"]
```

In your stylesheet:

```css
@import "tailwindcss";
```
