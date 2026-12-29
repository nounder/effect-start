import { Effect, Schema, Stream } from "effect"
import { Bundle, h, Html, Route, Start } from "effect-start"
import { BunBundle, BunFileSystem, BunPath } from "effect-start/bun"
import type { Cell } from "effect-start/cell"

type Signals = Record<string, unknown> & {
  count: number
  status: string
  todos: Array<{ title: string }>
  build: { progress: number; label: string }
  timerVisible: boolean
  timerRunning: boolean
  timerDelay: number
  timerTicks: number
  timerSetups: number
  timerCleanups: number
  search: string
  notes: Array<{ title: string }>
  undo: { item: { title: string }; index: number } | null
}

type ExampleCell<T extends Element> = Cell<T, Signals, { title: string }>

const routes = Route.map({
  "/": Route.get(
    Route.html(function* () {
      const bundle = yield* Bundle.Bundle
      return [
        Html.unsafe("<!doctype html>"),
        h.html.attr("lang", "en").children(
          h.head(
            h.meta.attrs({
              charset: "utf-8",
            }),
            h.meta.attrs({
              name: "viewport",
              content: "width=device-width, initial-scale=1",
            }),
            h.title("Cell · JavaScript, close to the DOM"),
            h.style(`
                :root { color-scheme: dark; background: #111; color: #ddd; }
                body { max-width: 1200px; margin: auto; padding: 24px; font: 16px/1.5 system-ui, sans-serif; }
                section { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 32px; margin-top: 32px; padding-top: 16px; }
                section > div { min-width: 0; }
                h2 { margin-top: 0; }
                button, input, select { font: inherit; padding: 4px 8px; border: 1px solid #555; border-radius: 4px; }
                button, input { padding: 3px 8px; font-size: 13px; }
                button { margin: 4px; background: #bbb; color: #111; font-weight: 600; cursor: pointer; }
                button:hover:not(:disabled) { background: #ccc; }
                button:disabled { opacity: .45; cursor: default; }
                input, select { background: #181818; color: inherit; }
                :is(button, input, select):focus-visible { outline: 2px solid #aaa; outline-offset: 2px; }
                input { display: block; box-sizing: border-box; width: 100%; margin: 8px 0; background: #bbb; color: #111; color-scheme: light; }
                input::placeholder { color: #444; opacity: 1; }
                pre { box-sizing: border-box; align-self: stretch; width: 60ch; margin: 0; padding-left: 16px; border-left: 1px solid #444; font: 13px/1.5 monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
                @media (max-width: 900px) { section { grid-template-columns: minmax(0, 1fr); } pre { width: 100%; padding: 16px 0 0; border-left: 0; border-top: 1px solid #444; } }
                output { display: block; font-size: 2rem; }
                progress { display: block; width: 100%; margin: 12px 0; }
                .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 16px 0; }
                .lanes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
                .lanes > div { min-height: 140px; padding: 12px; border: 1px dashed #444; }
              `),
            h.script.attrs({
              type: "module",
              src: bundle.resolve("effect-start/cell"),
            }),
          ),
          h.body
            .attrs({
              "data-cell": (cell: ExampleCell<HTMLBodyElement>) => {
                cell.signals = {
                  count: 0,
                  status: "Ready",
                  todos: [],
                  build: { progress: 0, label: "Ready to build" },
                  timerVisible: false,
                  timerRunning: true,
                  timerDelay: 1000,
                  timerTicks: 0,
                  timerSetups: 0,
                  timerCleanups: 0,
                  search: "",
                  notes: [
                    { title: "Sketch the API" },
                    { title: "Try the prototype" },
                    {
                      title: "Ship something small",
                    },
                  ],
                  undo: null,
                }
              },
            })
            .children(
              h.main(
                h.section(
                  h.div(
                    h.h2("01 / Local interaction"),
                    h.output
                      .attrs({
                        "aria-label": "Count",
                        "data-cell": (cell: ExampleCell<HTMLOutputElement>) =>
                          cell.effect(() => {
                            cell.target.textContent = String(cell.signals.count)
                          }),
                      })
                      .children("0"),
                    h.button
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                          cell.on("click", () => {
                            cell.signals.count++
                          }),
                      })
                      .children("Increment locally"),
                  ),
                  h.pre(`cell => {
  cell.on('click', () => {
    cell.signals.count++
  })
}`),
                ),
                h.section(
                  h.div(
                    h.h2("02 / Server signals + HTML"),
                    h.p.id("server-message").children("The server has not been called yet."),
                    h.button
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLButtonElement>) => {
                          cell.on("click", async () => {
                            cell.target.disabled = true
                            try {
                              await cell.request("/increment", {
                                method: "POST",
                                bodyJson: { count: cell.signals.count },
                              })
                            } finally {
                              cell.target.disabled = false
                            }
                          })
                        },
                      })
                      .children("Increment on server"),
                  ),
                  h.pre(`await cell.request('/increment', {
  method: 'POST',
  bodyJson: { count: cell.signals.count }
})`),
                ),
                h.section(
                  h.div(
                    h.h2("03 / Morphing without a reset"),
                    h.div.id("server-fragment").children(
                      h.label.attr("for", "draft").children("Unsent draft"),
                      h.input.attrs({
                        id: "draft",
                        value: "",
                        placeholder: "Type something to keep",
                      }),
                      h.p("Original server fragment."),
                    ),
                    h.button
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                          cell.on("click", () => cell.request("/fragment")),
                      })
                      .children("Refresh fragment"),
                  ),
                  h.pre(`cell.on('click', () => cell.request('/fragment'))`),
                ),
                h.section(
                  h.div(
                    h.h2("04 / Native form submission"),
                    h.form
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLFormElement>) => {
                          cell.on("submit", async (event) => {
                            event.preventDefault()
                            await cell.request("/save", {
                              method: "POST",
                              bodyForm: event,
                            })
                          })
                        },
                      })
                      .children(
                        h.label.attr("for", "name").children("Name"),
                        h.input.attrs({
                          id: "name",
                          name: "name",
                          required: true,
                          placeholder: "Ada",
                        }),
                        h.button.attr("type", "submit").children("Save name"),
                      ),
                    h.p
                      .attrs({
                        id: "saved-name",
                        "aria-live": "polite",
                      })
                      .children("No name saved yet."),
                  ),
                  h.pre(`cell.on('submit', async event => {
  event.preventDefault()
  await cell.request('/save', {
    method: 'POST',
    bodyForm: event
  })
})`),
                ),
                h.section(
                  h.div(
                    h.h2("05 / Local list + conditional content"),
                    h.form
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLFormElement>) =>
                          cell.on("submit", (event) => {
                            event.preventDefault()
                            const input = cell.target.elements.namedItem("todo") as HTMLInputElement
                            const title = input.value.trim()
                            if (!title) return
                            cell.signals.todos.push({ title })
                            input.value = ""
                            input.focus()
                          }),
                      })
                      .children(
                        h.label.attr("for", "todo").children("New reminder"),
                        h.input.attrs({
                          id: "todo",
                          name: "todo",
                          required: true,
                          placeholder: "Try a template",
                        }),
                        h.button.attr("type", "submit").children("Add reminder"),
                      ),
                    h.template
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                          cell.expand(() => cell.signals.todos.length),
                      })
                      .children(
                        h.ol
                          .attrs({
                            "aria-label": "Local reminders",
                          })
                          .children(
                            h.template
                              .attrs({
                                "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                                  cell.expand(() => cell.signals.todos),
                              })
                              .children(
                                h.li(
                                  h.span.attrs({
                                    "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                                      cell.effect(() => {
                                        cell.target.textContent = cell.item.title
                                      }),
                                  }),
                                  h.button
                                    .attrs({
                                      "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                                        cell.on("click", () => {
                                          cell.signals.todos.splice(cell.index!, 1)
                                        }),
                                    })
                                    .children("Remove reminder"),
                                ),
                              ),
                          ),
                      ),
                    h.template
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                          cell.expand(() => !cell.signals.todos.length),
                      })
                      .children(h.p("No reminders yet.")),
                  ),
                  h.pre(`cell => cell.expand(() => cell.signals.todos)
cell => cell.expand(() => cell.signals.todos.length)`),
                ),
                h.section(
                  h.div(
                    h.h2("06 / A live SSE build"),
                    h.strong
                      .attrs({
                        "aria-live": "polite",
                        "data-cell": (cell: ExampleCell<HTMLElement>) =>
                          cell.effect(() => {
                            cell.target.textContent = cell.signals.build.label
                          }),
                      })
                      .children("Ready to build"),
                    h.progress.attrs({
                      "aria-label": "Build progress",
                      max: "100",
                      value: "0",
                      "data-cell": (cell: ExampleCell<HTMLProgressElement>) =>
                        cell.effect(() => {
                          cell.target.value = cell.signals.build.progress
                        }),
                    }),
                    h.button
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                          cell.on("click", () =>
                            cell.request("/build").catch((error) => {
                              cell.signals.build.label = "Build failed: " + String(error)
                            }),
                          ),
                      })
                      .children("Start build"),
                    h.ol.id("build-log").children(h.li("Waiting for the server.")),
                  ),
                  h.pre(`await cell.request('/build')`),
                ),
                h.section(
                  h.div(
                    h.h2("07 / An interval with a lifetime"),
                    h.div.class("controls").children(
                      h.button
                        .attrs({
                          "data-cell": (cell: ExampleCell<HTMLButtonElement>) => {
                            cell.effect(() => {
                              cell.target.textContent = cell.signals.timerVisible
                                ? "Remove timer"
                                : "Mount timer"
                            })
                            cell.on("click", () => {
                              cell.signals.timerVisible = !cell.signals.timerVisible
                            })
                          },
                        })
                        .children("Mount timer"),
                      h.button
                        .attrs({
                          "data-cell": (cell: ExampleCell<HTMLButtonElement>) => {
                            cell.effect(() => {
                              cell.target.disabled = !cell.signals.timerVisible
                            })
                            cell.on("click", () => {
                              const template = document.getElementById("timer-blueprint")!
                              const destination = document.getElementById(
                                template.parentElement!.id === "timer-left"
                                  ? "timer-right"
                                  : "timer-left",
                              )!
                              destination.append(template)
                            })
                          },
                        })
                        .children("Move timer"),
                      h.button
                        .attrs({
                          "data-cell": (cell: ExampleCell<HTMLButtonElement>) => {
                            cell.effect(() => {
                              cell.target.disabled = !cell.signals.timerVisible
                              cell.target.textContent = cell.signals.timerRunning
                                ? "Pause timer"
                                : "Resume timer"
                            })
                            cell.on("click", () => {
                              cell.signals.timerRunning = !cell.signals.timerRunning
                            })
                          },
                        })
                        .children("Pause timer"),
                      h.label.attr("for", "timer-speed").children("Tick every"),
                      h.select
                        .attrs({
                          id: "timer-speed",
                          "data-cell": (cell: ExampleCell<HTMLSelectElement>) =>
                            cell.on("change", () => {
                              cell.signals.timerDelay = Number(cell.target.value)
                            }),
                        })
                        .children(
                          h.option.attr("value", "1000").children("1 second"),
                          h.option.attr("value", "500").children("500 ms"),
                          h.option.attr("value", "200").children("200 ms"),
                        ),
                    ),
                    h.div.class("lanes").children(
                      h.div.id("timer-left").children(
                        h.strong("Spot A"),
                        h.template
                          .attrs({
                            id: "timer-blueprint",
                            "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                              cell.expand(() => cell.signals.timerVisible),
                          })
                          .children(
                            h.div
                              .attrs({
                                "data-cell": (cell: ExampleCell<HTMLDivElement>) => {
                                  cell.signals.timerSetups++
                                  cell.effect(() => {
                                    const delay = cell.signals.timerDelay
                                    if (!cell.signals.timerRunning) return
                                    const timer = setInterval(() => {
                                      cell.signals.timerTicks++
                                    }, delay)
                                    return () => {
                                      clearInterval(timer)
                                      cell.signals.timerCleanups++
                                    }
                                  })
                                },
                              })
                              .children(
                                h.span
                                  .attrs({
                                    "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                                      cell.effect(() => {
                                        cell.target.textContent = cell.signals.timerRunning
                                          ? "Ticking"
                                          : "Paused"
                                      }),
                                  })
                                  .children("Ticking"),
                                h.output
                                  .attrs({
                                    "aria-label": "Timer ticks",
                                    "data-cell": (cell: ExampleCell<HTMLOutputElement>) =>
                                      cell.effect(() => {
                                        cell.target.textContent = String(cell.signals.timerTicks)
                                      }),
                                  })
                                  .children("0"),
                              ),
                          ),
                      ),
                      h.div.id("timer-right").children(h.strong("Spot B")),
                    ),
                    h.p.class("controls").children(
                      h.span.attrs({
                        "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                          cell.effect(() => {
                            cell.target.textContent = "Cell setups: " + cell.signals.timerSetups
                          }),
                      }),
                      h.span.attrs({
                        "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                          cell.effect(() => {
                            cell.target.textContent =
                              "Intervals cleared: " + cell.signals.timerCleanups
                          }),
                      }),
                      h.span.attrs({
                        "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                          cell.effect(() => {
                            cell.target.textContent = "Total ticks: " + cell.signals.timerTicks
                          }),
                      }),
                    ),
                  ),
                  h.pre(`cell.effect(() => {
  const delay = cell.signals.timerDelay
  if (!cell.signals.timerRunning) return
  const timer = setInterval(() => {
    cell.signals.timerTicks++
  }, delay)
  return () => clearInterval(timer)
})`),
                ),
                h.section(
                  h.div(
                    h.h2("08 / Search that cancels stale work"),
                    h.label.attr("for", "pattern-search").children("Find an example"),
                    h.input.attrs({
                      id: "pattern-search",
                      type: "search",
                      placeholder: "Try server, template, or timer",
                      autocomplete: "off",
                      "data-cell": (cell: ExampleCell<HTMLInputElement>) => {
                        let request: AbortController | undefined
                        const search = cell.limit(
                          (q: string) => {
                            request = new AbortController()
                            cell
                              .request("/search", { urlParams: { q }, signal: request.signal })
                              .catch((error) => {
                                document.getElementById("search-results")!.textContent =
                                  "Search failed: " + String(error)
                              })
                          },
                          { debounce: 300 },
                        )
                        cell.on("input", (e) => {
                          cell.signals.search = (e.target as HTMLInputElement).value
                        })
                        cell.effect(() => {
                          request?.abort()
                          search(cell.signals.search)
                        })
                      },
                    }),
                    h.div
                      .attrs({
                        id: "search-results",
                        "aria-live": "polite",
                      })
                      .children(h.p("Try “server”, “template”, or “timer”.")),
                  ),
                  h.pre(`const search = cell.limit(
  q => cell.request('/search', { urlParams: { q } }),
  { debounce: 300 }
)

cell.on('input', e => search(e.target.value))`),
                ),
                h.section(
                  h.div(
                    h.h2("09 / A deletion you can undo"),
                    h.ul
                      .attrs({
                        "aria-label": "Notes",
                      })
                      .children(
                        h.template
                          .attrs({
                            "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                              cell.expand(() => cell.signals.notes),
                          })
                          .children(
                            h.li(
                              h.span.attrs({
                                "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                                  cell.effect(() => {
                                    cell.target.textContent = cell.item.title
                                  }),
                              }),
                              h.button
                                .attrs({
                                  "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                                    cell.on("click", () => {
                                      cell.signals.undo = { item: cell.item, index: cell.index! }
                                      cell.signals.notes.splice(cell.index!, 1)
                                    }),
                                })
                                .children("Delete note"),
                            ),
                          ),
                      ),
                    h.template
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                          cell.expand(() => !cell.signals.notes.length),
                      })
                      .children(h.p("All notes removed. Reset them to try again.")),
                    h.template
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLTemplateElement>) =>
                          cell.expand(() => cell.signals.undo),
                      })
                      .children(
                        h.div
                          .attrs({
                            "aria-live": "polite",
                            "data-cell": (cell: ExampleCell<HTMLDivElement>) =>
                              cell.effect(() => {
                                const pending = cell.signals.undo
                                if (!pending) return
                                const timer = setTimeout(() => {
                                  if (cell.signals.undo === pending) cell.signals.undo = null
                                }, 5000)
                                return () => clearTimeout(timer)
                              }),
                          })
                          .children(
                            h.span.attrs({
                              "data-cell": (cell: ExampleCell<HTMLSpanElement>) =>
                                cell.effect(() => {
                                  cell.target.textContent =
                                    "Removed: " + (cell.signals.undo?.item.title ?? "")
                                }),
                            }),
                            h.button
                              .attrs({
                                "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                                  cell.on("click", () => {
                                    const pending = cell.signals.undo
                                    if (!pending) return
                                    cell.signals.notes.splice(pending.index, 0, pending.item)
                                    cell.signals.undo = null
                                  }),
                              })
                              .children("Undo deletion"),
                          ),
                      ),
                    h.div.class("controls").children(
                      h.button
                        .attrs({
                          "data-cell": (cell: ExampleCell<HTMLButtonElement>) =>
                            cell.on("click", () => {
                              cell.signals.undo = null
                              cell.signals.notes = [
                                { title: "Sketch the API" },
                                { title: "Try the prototype" },
                                {
                                  title: "Ship something small",
                                },
                              ]
                            }),
                        })
                        .children("Reset notes"),
                    ),
                  ),
                  h.pre(`cell.effect(() => {
  const pending = cell.signals.undo
  if (!pending) return
  const timer = setTimeout(() => {
    cell.signals.undo = null
  }, 5000)
  return () => clearTimeout(timer)
})`),
                ),
                h.section(
                  h.div(
                    h.h2("10 / Placement in the response"),
                    h.form
                      .attrs({
                        "data-cell": (cell: ExampleCell<HTMLFormElement>) => {
                          cell.on("submit", async (event) => {
                            event.preventDefault()
                            await cell.request("/messages", {
                              method: "POST",
                              bodyForm: event,
                            })
                          })
                        },
                      })
                      .children(
                        h.label.attr("for", "message").children("Message"),
                        h.input.attrs({
                          id: "message",
                          name: "message",
                          required: true,
                          placeholder: "Hello from the server",
                        }),
                        h.button.attr("type", "submit").children("Send message"),
                      ),
                    h.ol
                      .attrs({
                        id: "messages",
                        "aria-label": "Messages",
                        "aria-live": "polite",
                      })
                      .children(h.li("Existing messages stay in the list.")),
                  ),
                  h.pre(`h.li
  .attrs({ "data-cell": { append: "#messages" } })
  .children(ctx.body.message)`),
                ),
              ),
              h.p
                .attrs({
                  "aria-live": "polite",
                  "data-cell": (cell: ExampleCell<HTMLParagraphElement>) => {
                    cell.effect(() => {
                      cell.target.textContent = cell.signals.status
                    })
                    const update = (event) => {
                      cell.signals.status = "Request " + event.detail.phase
                    }
                    document.addEventListener("cell:request", update, { signal: cell.abortSignal })
                  },
                })
                .children("Ready"),
            ),
        ),
      ]
    }),
  ),
  "/increment": Route.post(
    Route.schemaBodyJson({ count: Schema.Number }),
    Route.sse((ctx) => {
      const count = ctx.body.count + 1
      return Stream.fromIterable([
        { event: "datastar-patch-signals", data: JSON.stringify({ signals: { count } }) },
        {
          event: "datastar-patch-elements",
          data: Html.text(
            h.p.id("server-message").children("The server incremented the count to ", count, "."),
          ),
        },
      ])
    }),
  ),
  "/fragment": Route.get(
    Route.html(function* () {
      return h.div
        .attrs({
          id: "server-fragment",
          "data-cell": {
            morph: "#server-fragment",
            setup: (cell: ExampleCell<HTMLDivElement>) => {
              cell.on("input", () => {
                cell.target.querySelector("p")!.textContent =
                  "Your local draft will survive the next refresh."
              })
            },
          },
        })
        .children(
          h.label.attr("for", "draft").children("Unsent draft"),
          h.input.attrs({
            id: "draft",
            value: "",
            placeholder: "Type something to keep",
          }),
          h.p("Server fragment refreshed at ", new Date().toLocaleTimeString(), "."),
        )
    }),
  ),
  "/save": Route.post(
    Route.schemaBodyForm({ name: Schema.String }),
    Route.html(function* (ctx) {
      return h.p
        .attrs({
          id: "saved-name",
          "aria-live": "polite",
        })
        .children("Saved name: ", ctx.body.name.trim(), ".")
    }),
  ),
  "/messages": Route.post(
    Route.schemaBodyForm({
      message: Schema.String,
    }),
    Route.html(function* (ctx) {
      return h.li
        .attrs({
          "data-cell": { append: "#messages" },
        })
        .children(ctx.body.message)
    }),
  ),
  "/build": Route.get(
    Route.sse(
      Stream.fromIterable([
        {
          event: "datastar-patch-signals",
          data: JSON.stringify({ signals: { build: { progress: 0, label: "Starting build" } } }),
        },
        {
          event: "datastar-patch-elements",
          data: Html.text(h.ol.id("build-log").children(h.li("Build started."))),
        },
      ]).pipe(
        Stream.concat(
          Stream.fromIterable([
            { progress: 20, label: "Reading source files" },
            { progress: 40, label: "Compiling modules" },
            { progress: 60, label: "Bundling assets" },
            { progress: 80, label: "Checking output" },
            { progress: 100, label: "Build complete" },
          ]).pipe(
            Stream.mapEffect((build) =>
              Effect.gen(function* () {
                yield* Effect.sleep(700)
                return [
                  { event: "datastar-patch-signals", data: JSON.stringify({ signals: { build } }) },
                  {
                    event: "datastar-patch-elements",
                    data: Html.text(
                      h.li
                        .attrs({
                          "data-cell": { append: "#build-log" },
                        })
                        .children(build.label),
                    ),
                  },
                ]
              }),
            ),
            Stream.flatMap((events) => Stream.fromIterable(events)),
          ),
        ),
      ),
    ),
  ),
  "/search": Route.get(
    Route.schemaSearchParams({
      q: Schema.optional(Schema.String),
    }),
    Route.html(function* (ctx) {
      const query = ctx.searchParams.q?.trim().toLowerCase() ?? ""
      yield* Effect.sleep(200)
      const matches = [
        { title: "Local interaction", description: "Native events and shared reactive signals." },
        {
          title: "Server signals + HTML",
          description: "One server request patches signals and morphs HTML over SSE.",
        },
        {
          title: "Morphing without a reset",
          description: "Keep local input state when the server refreshes a fragment.",
        },
        {
          title: "Native form submission",
          description: "Submit FormData and render a server response.",
        },
        {
          title: "Local list + conditional content",
          description: "Expand template blueprints from arrays and conditions.",
        },
        { title: "A live SSE build", description: "Stream progress and HTML from the server." },
        {
          title: "An interval with a lifetime",
          description: "Move a timer and clean up its interval when it stops.",
        },
        {
          title: "Search that cancels stale work",
          description: "Debounce input and cancel an older server request.",
        },
        {
          title: "A deletion you can undo",
          description: "Restore a deleted note before its notification expires.",
        },
        {
          title: "Placement in the response",
          description: "Returned HTML declares where to append each message.",
        },
      ].filter((example) => `${example.title} ${example.description}`.toLowerCase().includes(query))
      return h.div
        .attrs({
          id: "search-results",
          "aria-live": "polite",
        })
        .children(
          !query
            ? h.p("Try “server”, “template”, or “timer”.")
            : matches.length
              ? h.ul(
                  matches.map((example) =>
                    h.li(h.strong(example.title), h.br, example.description),
                  ),
                )
              : h.p("No examples match “", ctx.searchParams.q, "”."),
        )
    }),
  ),
})

if (import.meta.main) {
  Start.serve(
    Start.pack(
      Route.layer(routes),
      BunBundle.layer({ entrypoints: ["effect-start/cell"] }),
      BunFileSystem.layer,
      BunPath.layer,
    ),
  )
}
