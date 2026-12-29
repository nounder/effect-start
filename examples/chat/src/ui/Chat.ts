import { Effect, PubSub, Ref } from "effect"
import { h } from "effect-start"

export interface ChatMessage {
  id: string
  user: string
  text: string
  timestamp: number
}

export const messagesRef = Ref.makeUnsafe<Array<ChatMessage>>([])

export const chatPubSub = Effect.runSync(PubSub.unbounded<ChatMessage>())

export function Message(msg: ChatMessage, isNew = false) {
  const time = new Date(msg.timestamp).toLocaleTimeString()
  const isUser = msg.user !== "Assistant"
  const timeClasses = isUser
    ? "block text-xs text-white/70 mt-1"
    : "block text-xs text-black/50 mt-1"

  return h.div
    .class(
      "max-w-[80%] rounded-lg px-4 py-3",
      isNew && "animate-slide-in",
      isUser ? "ml-auto bg-emerald-500 text-white" : "mr-auto bg-gray-100",
    )
    .children(h.p(msg.text), h.small.class(timeClasses).children(time))
}
