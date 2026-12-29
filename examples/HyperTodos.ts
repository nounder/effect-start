import { Context, Effect, Layer, PubSub, Ref, Schema, Stream } from "effect"
import { h, Html, Route, Start } from "effect-start"

type Todo = { id: string; text: string; done: boolean }
type TodoEvent = { _tag: "Add"; todo: Todo } | { _tag: "Update"; todo: Todo }

class Store extends Context.Service<
  Store,
  {
    readonly todos: Ref.Ref<Array<Todo>>
    readonly events: Stream.Stream<TodoEvent>
    readonly add: (text: string) => Effect.Effect<{ id: string }>
    readonly toggle: (id: string, done: boolean) => Effect.Effect<void>
  }
>()("Store") {}

const routes = Route.map({
  "*": Route.use(
    Route.html(function* (_ctx, next) {
      return h.html(
        h.head(h.title("Hello")),
        h.body.class("bg-black text-white").children(h.div(yield* next.html)),
      )
    }),
  ),
  "/": Route.get(Route.redirect("/todos")),
  "/todos": Route.make(
    Route.get(
      Route.html(function* () {
        const store = yield* Store
        const todos = yield* Ref.get(store.todos)

        return h.div(
          h.div("Items"),
          h.ul.id("list").children(todos.map(TodoItem)),
          h.form
            .attrs({
              onsubmit: (e) => {
                e.preventDefault()
                const form = e.currentTarget
                const input = form.elements.namedItem("text") as HTMLInputElement
                fetch(location.href, {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ text: input.value }),
                })
                input.value = ""
              },
            })
            .children(
              h.input.attrs({
                name: "text",
                type: "text",
                required: true,
              }),
              h.button.attr("type", "submit").children("add"),
            ),
          h.script(() => {
            const events = new EventSource(location.href)

            events.addEventListener("patch", (e) => {
              const [, mode, selector, html] = e.data.match(/^(\S+) (\S+)\n([\s\S]*)/)!
              const target = document.querySelector(selector)

              target?.[mode]?.(document.createRange().createContextualFragment(html))
            })
          }),
        )
      }),
      // streams it
      Route.sse(function* () {
        const store = yield* Store

        return store.events.pipe(
          Stream.map((e) => ({
            event: "patch",
            data: [
              e._tag === "Add" ? "append #list" : `replaceWith #todo-${e.todo.id}`,
              Html.text(TodoItem(e.todo)),
            ],
          })),
        )
      }),
    ),
    ///
    Route.post(
      Route.schemaBodyJson({
        text: Schema.String,
      }),
      Route.json(function* (ctx) {
        const store = yield* Store
        const newTodo = yield* store.add(ctx.body.text)

        return newTodo
      }),
    ),
  ),
  "/todos/:id/toggle": Route.post(
    Route.schemaPathParams({
      id: Schema.String,
    }),
    Route.schemaBodyJson({
      done: Schema.Boolean,
    }),
    Route.json(function* (ctx) {
      const store = yield* Store
      yield* store.toggle(ctx.pathParams.id, ctx.body.done)
      return { ok: true }
    }),
  ),
})

const layerStore = Layer.effect(
  Store,
  Effect.gen(function* () {
    const todos = yield* Ref.make<Array<Todo>>([])
    const pubsub = yield* PubSub.unbounded<TodoEvent>()

    return {
      todos,
      events: Stream.fromPubSub(pubsub),
      add: (text) =>
        Effect.gen(function* () {
          const id = Math.random().toString(36).slice(2, 8)
          const todo: Todo = { id, text, done: false }
          yield* Ref.update(todos, (curr) => [...curr, todo])
          yield* PubSub.publish(pubsub, { _tag: "Add" as const, todo })
          return { id }
        }),
      toggle: (id, done) =>
        Effect.gen(function* () {
          const updated = yield* Ref.modify(todos, (curr) => {
            let next: Todo | undefined
            const arr = curr.map((todo) => {
              if (todo.id !== id) return todo
              next = { ...todo, done }
              return next
            })
            return [next, arr]
          })
          if (updated) {
            yield* PubSub.publish(pubsub, {
              _tag: "Update" as const,
              todo: updated,
            })
          }
        }),
    }
  }),
)

function TodoItem(todo: Todo) {
  return h.li.id(`todo-${todo.id}`).children(
    h.input.attrs({
      type: "checkbox",
      checked: todo.done,
      "data-id": todo.id,
      onchange: (e) => {
        fetch(`/todos/${e.currentTarget.dataset.id}/toggle`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ done: e.currentTarget.checked }),
        })
      },
    }),
    h.span.attr("style", todo.done ? "text-decoration: line-through" : "").children(todo.text),
  )
}

if (import.meta.main) {
  const app = Start.pack(Route.layer(routes), layerStore)

  Start.serve(app)
}
