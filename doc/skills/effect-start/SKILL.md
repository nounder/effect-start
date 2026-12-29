---
name: effect-start
description: Setup Effect Start app, server, layers, bundles, and routing.
---

A minimal Effect Start app looks like this:

```ts
import { Effect, Schema, Stream } from "effect"
import {
  Entity,
  FileRouter, // file-based routing from `routes/` directory
  h, // build HTML
  Html, // serialize HTML for SSE
  Password,
  Route, // define routes
  Start, // setup Start app
  Unique,
} from "effect-start"
import * as RouteError from "effect-start/RouteError"

// define map of routes
const routes = Route.map({
  // a middleware that applies to all routes under it
  "*": Route.use(
    // only applies to HTML requests
    Route.html(function* (_ctx, next) {
      return h.html(
        h.head(h.title("App")),
        h.body.class("bg-black text-white").children(h.div(yield* next.html)),
      )
    }),
    // wraps all JSON route that fail
    Route.json(function* (_ctx, next) {
      return yield* next.pipe(
        Effect.catch((e) =>
          Effect.succeed(
            Entity.make(
              { error: String(e) },
              { status: (e as unknown) instanceof RouteError.Unauthorized ? 401 : 500 },
            ),
          ),
        ),
      )
    }),
  ),
  "/": Route.get(Route.redirect("/todos")),
  "/todos": {
    "/": Route.make(
      Route.get(
        Route.html(function* () {
          const todos = yield* Store.allTodos

          return h.div(
            h.div("Items"),
            h.ul
              .id("list")
              .children(
                todos.map((todo) =>
                  h.li.id(`todo-${todo.id}`).children(todo.done ? h.s(todo.text) : todo.text),
                ),
              ),
            h.form
              .attrs({ action: "/todos", method: "post" })
              .children(
                h.input.attrs({ name: "text", type: "text", required: true }),
                h.button.attr("type", "submit").children("add"),
              ),
            // h.script accepts a type-safe function that runs in the browser
            h.script(() => {
              const events = new EventSource(location.href)

              events.addEventListener("patch", (e) => {
                const [, mode, selector, html] = e.data.match(/^(\S+) (\S+)\n([\s\S]*)/)!
                const target = document.querySelector(selector)

                if (mode === "append" || mode === "replaceWith") {
                  target?.[mode](document.createRange().createContextualFragment(html))
                }
              })
            }),
          )
        }),
        // stream server-sent events
        Route.sse(function* () {
          const store = yield* Store.Store

          return store.events.pipe(
            Stream.map((e) => ({
              event: "patch",
              data: [
                e._tag === "Add" ? "append #list" : `replaceWith #todo-${e.todo.id}`,
                Html.text(
                  h.li
                    .id(`todo-${e.todo.id}`)
                    .children(e.todo.done ? h.s(e.todo.text) : e.todo.text),
                ),
              ],
            })),
          )
        }),
      ),
      // POST form
      Route.post(
        Route.schemaBodyForm({
          text: Schema.String,
        }),
        Route.handle(function* (ctx) {
          const store = yield* Store.Store
          yield* store.add({
            id: Unique.uuid7(),
            token: Unique.token(),
            text: ctx.body.text,
          })

          return Route.redirect("/todos", { status: 303 })
        }),
      ),
    ),
    "/:id/toggle": Route.post(
      // type-safe parameters and payload
      Route.schemaPathParams({
        id: Schema.String,
      }),
      Route.schemaBodyJson({
        done: Schema.Boolean,
      }),
      Route.json(function* (ctx) {
        const store = yield* Store.Store

        // everything is typed!
        yield* store.toggle(ctx.pathParams.id, ctx.body.done)

        return { ok: true }
      }),
    ),
  },
  "/api/users": {
    "*": Route.use(
      Route.schemaHeaders({ authorization: Schema.optional(Schema.String) }),
      Route.filter(function* (ctx) {
        const authorization = ctx.headers.authorization?.split(" ")
        const token = authorization?.[0] === "Bearer" ? authorization[1] : undefined
        const user = token ? yield* UserRepo.findByToken(token) : undefined

        if (!user)
          return yield* Effect.fail(new RouteError.Unauthorized({ message: "Login required" }))
        return { context: { user } }
      }),
    ),
    "/": Route.post(
      Route.schemaBodyJson({
        email: Schema.String,
        password: Schema.String,
      }),
      Route.json(function* (ctx) {
        const password = yield* Password.hash(ctx.body.password)
        const user = yield* UserRepo.create(ctx.body.email, password)

        return { id: user.id }
      }),
    ),
  },
  "/login": Route.post(
    Route.schemaBodyJson({
      email: Schema.String,
      password: Schema.String,
    }),
    Route.json(function* (ctx) {
      const user = yield* UserRepo.find(ctx.body.email)
      const valid = yield* Password.verify(ctx.body.password, user.password)

      if (!valid) return Entity.make({ error: "Invalid credentials" }, { status: 401 })

      const token = Unique.token()
      yield* UserRepo.saveToken(user.id, token)

      return { token }
    }),
  ),
})

export default Start.pack(Route.layer(routes))

Start.runMain(import.meta)
```

Everything passed to `Route.make`, `Route.use` and the method functions is a route set, and each one applies to the ones that follow it. `Route.describe` attaches custom metadata to the routes after it; the fields are available in the handler context. Inside a method it stays in that method.

```ts
const todos = Route.make(
  Route.describe({ label: "todos" }),
  Route.get(
    Route.text(function* (ctx) {
      return ctx.label
    }),
  ),
  Route.post(
    // only describes the POST routes
    Route.describe({ audit: true }),
    Route.schemaBodyJson({ text: Schema.String }),
    Route.json(function* (ctx) {
      return { label: ctx.label, text: ctx.body.text }
    }),
  ),
)
```

## File-based router

Alternatively, you can provide `FileRouter.layer()` and all routes will be automatically found
in `routes/` directory:

```
src/routes/
  route.ts                 /
  layer.ts                 middleware for descendants
  users/[id]/route.ts      /users/:id
  (pages)/about/route.ts   /about
  [[rest]]/route.ts        /:rest*
```

Use `Route.link("/users/:id", { id: "123" })` to build URLs. It encodes path values and appends remaining parameters as a query string.

## Datastar

Effect Start comes with small Datastar fork

```ts
import { Schema, Stream } from "effect"
import { Bundle, h, Html, Route, Start } from "effect-start"
import { BunBundle } from "effect-start/bun"

export default Start.pack(
  Route.layer(
    Route.map({
      "*": Route.use(
        Route.html(function* (_, next) {
          const bundle = yield* Bundle.Bundle
          return h.html(
            h.head(
              h.script.attrs({ type: "module", src: bundle.resolve("effect-start/datastar") }),
            ),
            h.body(yield* next.html),
          )
        }),
      ),
      "/": Route.make(
        Route.get(
          Route.html(function* () {
            return h.div.attrs({ "data-signals": { draft: "" } }).children(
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
                  h.input.attrs({
                    "data-bind": "draft",
                    "data-init": (e) => e.currentTarget.focus(),
                  }),
                  h.button
                    .attrs({ "data-attr:disabled": (e) => !String(e.signals.draft).trim() })
                    .children("Send"),
                ),
              h.small(
                h.span.attrs({ "data-text": (e) => String(e.signals.draft).length }),
                " characters",
              ),
            )
          }),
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
  ),
  BunBundle.layer({ entrypoints: ["effect-start/datastar"] }),
)
```

## Tailwind CSS

Install `tailwindcss` package to use integration with Effect Start:

```ts
import { Bundle, h, Route, Start } from "effect-start"
import { BunBundle } from "effect-start/bun"
import { TailwindBundlePlugin } from "effect-start/tailwind"

export default Start.pack(
  Route.layer(
    Route.map({
      "*": Route.use(
        Route.html(function* (_, next) {
          const bundle = yield* Bundle.Bundle
          return h.html(
            h.head(h.link.attrs({ rel: "stylesheet", href: bundle.resolve("./app.css") })),
            h.body(yield* next.html),
          )
        }),
      ),
    }),
  ),
  BunBundle.layer({
    entrypoints: [import.meta.resolve("./app.css")],
    plugins: [TailwindBundlePlugin.make()],
  }),
)
```

In `app.css`:

```css
// enable tailwind and scan for classes in this directory
@import "tailwindcss" source(".");
```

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
