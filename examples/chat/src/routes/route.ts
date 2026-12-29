import { Effect, PubSub, Ref, Schema, Stream } from "effect"
import { h, Html, Route } from "effect-start"
import * as Chat from "../ui/Chat.ts"

export default Route.make(
  Route.get(
    Route.html(function* () {
      const messages = yield* Ref.get(Chat.messagesRef)

      return h.div
        .attrs({
          class: "flex h-full flex-col",
          "data-signals": {
            _draft: "",
            username: "User" + Math.floor(Math.random() * 1000),
          },
        })
        .children(
          h.div
            .attrs({ id: "chat-messages", class: "flex flex-1 flex-col gap-4 overflow-y-auto p-4" })
            .children(messages.map((msg) => Chat.Message(msg))),
          h.form
            .attrs({
              class: "flex gap-2 border-t border-gray-200 bg-gray-50 p-2",
              "data-on:submit": (e) => {
                e.preventDefault()

                e.actions.post(location.href, {
                  payload: {
                    username: e.signals.username,
                    text: e.signals._draft,
                  },
                })

                e.signals._draft = ""
              },
            })
            .children(
              h.input.attrs({
                id: "draft",
                type: "text",
                placeholder: "Type a message...",
                "data-bind": "_draft",
                autocomplete: "off",
                class:
                  "flex-1 rounded-lg border border-gray-300 px-3 py-3 text-base outline-none focus:border-emerald-500",
              }),
              h.button
                .attrs({
                  type: "submit",
                  "data-indicator:sending": true,
                  "data-attr:disabled": (e) =>
                    Boolean(e.signals.sending) ||
                    typeof e.signals._draft !== "string" ||
                    !e.signals._draft.trim(),
                  class:
                    "cursor-pointer rounded-lg border-none bg-emerald-500 px-6 py-3 font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50",
                })
                .children("Send"),
            ),
          h.div.attrs({ "data-init": (e) => e.actions.get(location.href) }),
          h.script(() => {
            const scrollEl = window.document.getElementById("chat-messages")!
            let isAtBottom = true

            function checkIfAtBottom() {
              const threshold = 50
              isAtBottom =
                scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight < threshold
            }

            function scrollToBottom() {
              if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight
            }

            scrollEl.addEventListener("scroll", checkIfAtBottom)
            scrollToBottom()

            const observer = new MutationObserver(() => {
              if (isAtBottom) {
                window.requestAnimationFrame(scrollToBottom)
              }
            })
            observer.observe(scrollEl, {
              childList: true,
            })
          }),
        )
    }),
    Route.sse(
      Stream.fromPubSub(Chat.chatPubSub).pipe(
        Stream.map((msg: Chat.ChatMessage) => {
          const html = Html.text(Chat.Message(msg, true))
          return {
            event: "datastar-patch-elements",
            data: [
              "selector #chat-messages",
              "mode append",
              `elements ${html.replace(/\r\n?|\n/g, "\nelements ")}`,
            ],
          }
        }),
      ),
    ),
  ),
  Route.post(
    Route.schemaBodyJson({
      text: Schema.String,
      username: Schema.String,
    }),
    Route.text(function* (ctx) {
      if (!ctx.body.text?.trim()) {
        return ""
      }

      const userMessage: Chat.ChatMessage = {
        id: crypto.randomUUID(),
        user: ctx.body.username || "Anonymous",
        text: ctx.body.text.trim(),
        timestamp: Date.now(),
      }

      yield* Ref.update(Chat.messagesRef, (msgs) => [...msgs, userMessage])
      yield* PubSub.publish(Chat.chatPubSub, userMessage)

      // simulate inference
      yield* Effect.sleep(100)

      const assistantMessage: Chat.ChatMessage = {
        id: crypto.randomUUID(),
        user: "Assistant",
        text: "I don't understand",
        timestamp: Date.now(),
      }

      yield* Ref.update(Chat.messagesRef, (msgs) => [...msgs, assistantMessage])
      yield* PubSub.publish(Chat.chatPubSub, assistantMessage)

      return ""
    }),
  ),
)
