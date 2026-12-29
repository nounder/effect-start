import { h } from "effect-start"
export function EmptyState(props: { icon?: string; title: string; description?: string }) {
  return h.div
    .class("py-12 text-center")
    .children(
      props.icon && h.div.class("mb-4 text-4xl text-[#8b949e]").children(props.icon),
      h.h3.class("mb-2 text-xl text-[#e6edf3]").children(props.title),
      props.description && h.p.class("text-sm text-[#8b949e]").children(props.description),
    )
}
