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

export default Start.layer(
  FileRouter.layer({
    load: () => import("./routes/routes.gen.ts"),
    path: import.meta.resolve("./routes/routes.gen.ts"),
  }),
)

if (import.meta.main) {
  Start.serve(() => import("./server.ts"))
}
```

### File-based Routing

Effect Start provides automatic file-based routing with support for frontend pages, backend endpoints, and stackable middlewares called Route Layers.

```
$ tree src/routes
src/routes
├── [[...frontend]]
│   └── route.ts
├── admin
│   ├── data.json
│   │   └── route.tsx
│   ├── layer.tsx
│   └── route.tsx
├── layer.tsx
├── routes.gen.ts
└── route.tsx
```

### Tailwind CSS Support

`Tailwind.layer` generates a stylesheet with a built-in Tailwind engine. It scans `sources` for
class names and serves the result, without a CSS file or additional packages:

```ts
import { Tailwind } from "effect-start/tailwind"

export default Start.pack(FileRouter.layer(), Tailwind.layer({ sources: ["src"] }))
```

Then link the stylesheet in your layout:

```tsx
const tailwind = yield* Tailwind.Tailwind

<link rel="stylesheet" href={tailwind.path} />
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

```html
@import "tailwindcss";
```
