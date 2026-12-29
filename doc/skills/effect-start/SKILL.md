---
name: effect-start
description: Set up an Effect Start app with server HTML, routes, layers, and bundles.
---

Use Bun 1.4.4+ and Effect 4.2.2+ (4.x). Install with `bun add effect-start 'effect@^4.2.2'`.

## App and routes

Export your app from `server.ts` with `Start.pack(...)`. It wires layers in any order as long as their requirements are provided by another layer or the server. Call `Start.runMain(import.meta)` and start the app with `bun server.ts`.

```ts
import { h, Html, Route, Start } from "effect-start"
import * as Schema from "effect/Schema"

function TodoItem(todo: { text: string }) {
  return h.li(todo.text)
}

const routes = Route.map({
  "*": Route.use(
    Route.html(function* (_ctx, next) {
      return [
        Html.unsafe("<!doctype html>"),
        h.html(
          h.head(h.meta.attrs({ charset: "utf-8" }), h.title("Todos")),
          h.body(yield* next.html),
        ),
      ]
    }),
  ),
  "/": Route.get(Route.redirect("/todos")),
  "/todos": Route.make(
    Route.get(
      Route.html(
        h.main(
          h.h1("Todos"),
          h.ul.id("list").children([{ text: "Try Effect Start" }].map(TodoItem)),
          h.form
            .attrs({ action: "/todos", method: "post" })
            .children(
              h.input.attrs({ name: "text", required: true }),
              h.button.attrs({ type: "submit" }).children("Preview"),
            ),
        ),
      ),
    ),
    Route.post(
      Route.schemaBodyForm({ text: Schema.String }),
      Route.html(function* (ctx) {
        return h.ul(TodoItem({ text: ctx.body.text }))
      }),
    ),
  ),
})

export default Start.pack(Route.layer(routes))

Start.runMain(import.meta)
```

Compose route sets with `Route.make`, `Route.use`, and method helpers like `Route.get` and `Route.post`. Put schemas before the handlers they apply to so the decoded fields are available in the handler context. For example, `Route.schemaPathParams({ id: Schema.String })` provides `ctx.pathParams.id`. `Route.describe({ audit: true })` provides `ctx.audit` to following handlers; inside `Route.post` it applies only to POST routes.

### Server HTML

- Use `.ts` files. Components are plain functions; call them directly, and use arrays for fragments or lists.
- Call tags with children (`h.div(h.p("Hello"))`), or set attributes then use `.children(...)`. Attribute builders aren't callable. A bare tag such as `h.hr` renders an empty element.
- Use `.class("button", active && "selected")`, `.attrs({ id: "save", "aria-label": "Save" })`, or `.attr(name, value)`. `.style(...)` takes an object; use `.attr("style", cssText)` for a CSS string. Void elements don't take children; use `.value(...)` on `h.textarea`.
- Use `Html.Element` for output or children and `Html.Attributes<"div">` for the attributes of a `div`. Pass children separately from attributes. `Html.text(element)` serializes HTML; `h.text(value)` and `h.el(tag, ...children)` build a text node and a dynamic tag, respectively. For SVG text, use `h.svgText`.
- Built-in document tags include `h.html`, `h.head`, `h.body`, `h.title`, `h.meta`, `h.link`, `h.style`, and `h.script`. `h.script(({ window }) => { window.document.title = "Ready" })` runs in the browser. The callback can't close over server variables.

### File-based routing

Use `Start.pack(FileRouter.layer(), /* other layers */)` instead of `Route.layer(routes)`. It discovers the `routes/` directory next to the entrypoint. Default-export a route set from each `route.ts` or `layer.ts`:

```text
src/
  server.ts
  routes/
    route.ts                # /
    layer.ts                # middleware for descendants
    users/[id]/route.ts     # /users/:id
    (pages)/about/route.ts  # /about
    [[rest]]/route.ts       # /*
```

Use `Route.link("/users/:id", { id: "123" })` to build URLs. It encodes path values and appends remaining parameters as a query string.

## Browser behavior

Add client behavior through typed attributes in `.attrs(...)`, including native event attributes like `onclick`. For Cell, bundle `effect-start/cell` and load it with `h.script.attrs({ type: "module", src: bundle.resolve("effect-start/cell") })`. For example:

```ts
h.button
  .attrs({
    "data-cell": (cell) =>
      cell.on("click", () => {
        cell.target.disabled = true
      }),
  })
  .children("Disable this button")
```

For Datastar, bundle `effect-start/datastar`. Here a form posts JSON and the server appends an HTML fragment over SSE:

```ts
import { Bundle, h, Html, Route, Start } from "effect-start"
import { BunBundle } from "effect-start/bun"
import * as Schema from "effect/Schema"
import * as Stream from "effect/Stream"

export default Start.pack(
  Route.layer({
    "*": Route.use(
      Route.html(function* (_ctx, next) {
        const bundle = yield* Bundle.Bundle
        return [
          Html.unsafe("<!doctype html>"),
          h.html(
            h.head(
              h.title("Messages"),
              h.script.attrs({ type: "module", src: bundle.resolve("effect-start/datastar") }),
            ),
            h.body(yield* next.html),
          ),
        ]
      }),
    ),
    "/": Route.make(
      Route.get(
        Route.html(
          h.div.attrs({ "data-signals": { draft: "" } }).children(
            h.ul.id("messages"),
            h.form
              .attrs({
                "data-on:submit": (e) => {
                  e.preventDefault()
                  e.actions.post(location.href, { payload: { text: e.signals.draft } })
                  e.signals.draft = ""
                },
              })
              .children(
                h.input.attrs({ "data-bind": "draft", "aria-label": "Message", required: true }),
                h.button.attrs({ type: "submit" }).children("Send"),
              ),
          ),
        ),
      ),
      Route.post(
        Route.schemaBodyJson({ text: Schema.String }),
        Route.sse((ctx) =>
          Stream.succeed({
            event: "datastar-patch-elements",
            data: [
              "selector #messages",
              "mode append",
              ...Html.text(h.li(ctx.body.text))
                .split("\n")
                .map((line) => `elements ${line}`),
            ],
          }),
        ),
      ),
    ),
  }),
  BunBundle.layer({ entrypoints: ["effect-start/datastar"] }),
)

Start.runMain(import.meta)
```

## Tailwind CSS

Add the built-in `Tailwind.layer({ sources: [import.meta.dirname] })` from `effect-start/tailwind` to `Start.pack`. In the HTML layout, use `const tailwind = yield* Tailwind.Tailwind` and add `h.link.attrs({ rel: "stylesheet", href: tailwind.path })` to `h.head(...)`.

To compile a CSS file with the official `tailwindcss` package, install it, add `@import "tailwindcss";` to `app.css`, and add a Bun bundle layer:

```ts
import { BunBundle } from "effect-start/bun"
import { TailwindBundlePlugin } from "effect-start/tailwind"

const css = import.meta.resolve("./app.css")
const styles = BunBundle.layer({
  entrypoints: [css],
  plugins: [TailwindBundlePlugin.make()],
})
```

Pass `styles` to `Start.pack`. In the layout, use `const bundle = yield* Bundle.Bundle` and link to `bundle.resolve(css)`.

## Oxlint

Install `oxlint` with `bun add -D oxlint`, then create `oxlint.config.ts`:

```ts
import * as LintConfig from "effect-start/lint/config"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [LintConfig.config],
  rules: {
    ...LintConfig.formatRules,
    ...LintConfig.ourRules,
  },
  ignorePatterns: ["dist/", "*.gen.ts"],
})
```

Run `bunx oxlint`.

## SQL and migrations

Install `@effect/sql-sqlite-bun` and `@effect/platform-bun` at your Effect version. Pass their SQLite, filesystem, and path layers to `Start.pack`. The migrator discovers files like `FileRouter` discovers routes:

```ts
import { BunFileSystem, BunPath } from "@effect/platform-bun"
import { SqliteClient, SqliteMigrator } from "@effect/sql-sqlite-bun"
import { Schema } from "effect"
import { Route, Start } from "effect-start"
import { SqlClient } from "effect/sql"

export default Start.pack(
  Route.layer(
    Route.map({
      "/users/:id": Route.get(
        Route.schemaPathParams({ id: Schema.String }),
        Route.json(function* (ctx) {
          const sql = yield* SqlClient.SqlClient
          const users = yield* sql<{ id: string; email: string }>`
          select id, email from User where id = ${ctx.pathParams.id}
        `
          return users[0] ?? null
        }),
      ),
    }),
  ),
  BunFileSystem.layer,
  BunPath.layer,
  SqliteClient.layer({ filename: "./db.sqlite3" }),
  SqliteMigrator.layer({
    table: "_migrations",
    loader: SqliteMigrator.fromFileSystem("./db/migrations"),
  }),
)
```

Put migrations in `db/migrations/`, under file time ordered name like `20261014230000_CreateUser.ts`:

```ts
import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  yield* sql`create table User (id text primary key, email text not null unique)`
})
```
