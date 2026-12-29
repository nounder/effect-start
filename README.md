# Effect Start

Build declarative full-stack apps with Effect.

This project is in its early stage. However, the code is well documented so you should be able to figure out how to use it
by checking out `examples/` directory.

## Development

### Configuration

`server.ts` is a main entrypoint for all environments. No more divergence between dev and prod!

It exports a layer that applies configuration and changes the behavior of the server:

```typescript
import { FileRouter, Start } from "effect-start"

export default Start.pack(
  FileRouter.layer({
    load: () => import("./routes/routes.gen.ts"),
    path: import.meta.resolve("./routes/routes.gen.ts"),
  }),
)

Start.runMain(import.meta)
```

### File-based Routing

Effect Start provides automatic file-based routing with support for frontend pages, backend endpoints, and stackable middlewares called Route Layers.

```
$ tree src/routes
src/routes
├── [[frontend]]
│   └── route.ts
├── admin
│   ├── data.json
│   │   └── route.ts
│   ├── layer.ts
│   └── route.ts
├── layer.ts
├── routes.gen.ts
└── route.ts
```

### Tailwind CSS Support

`Tailwind.layer` generates a stylesheet with a built-in Tailwind engine. It scans `sources` for
class names and serves the result, without a CSS file or additional packages:

```ts
import { FileRouter, Start } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Start.pack(FileRouter.layer(), Tailwind.layer({ sources: ["src"] }))

Start.runMain(import.meta)
```

Then link the stylesheet in your layout:

```ts
import { h, Html, Route } from "effect-start"
import { Tailwind } from "effect-start/tailwind"

export default Route.use(
  Route.html(function* (_, next) {
    const tailwind = yield* Tailwind.Tailwind
    return [
      Html.unsafe("<!doctype html>"),
      h.html(
        h.head(h.link.attrs({ rel: "stylesheet", href: tailwind.path })),
        h.body(yield* next.html),
      ),
    ]
  }),
)
```

#### Official Tailwind package

Alternatively, `TailwindBundlePlugin` is a Bun plugin that compiles your CSS with the official
package.

First, install official Tailwind package:

```sh
bun add -D tailwindcss
```

Then, register a plugin in `bunfig.toml`:

```toml
[serve.static]
plugins = ["effect-start/tailwind"]
```

Finally, include it in your `src/app.css`:

```css
@import "tailwindcss";
```
