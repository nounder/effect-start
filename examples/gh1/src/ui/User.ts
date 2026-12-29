import { h, Route } from "effect-start"
import * as Github from "../Github.ts"

export function UserCard(props: {
  login: string
  avatar: string
  name?: string
  bio?: string
  type?: string
}) {
  const href =
    props.type === "Organization"
      ? Route.link("/orgs/:org", { org: props.login })
      : Route.link("/:owner", { owner: props.login })
  return h.a
    .attrs({
      href,
      class: "flex items-center gap-3 rounded-md p-3 transition-colors hover:bg-[#161b22]",
    })
    .children(
      h.img.attrs({
        src: props.avatar,
        alt: props.login,
        class: `h-10 w-10 ${props.type === "Organization" ? "rounded-md" : "rounded-full"} bg-[#21262d]`,
      }),
      h.div
        .class("min-w-0")
        .children(
          h.div.class("truncate text-sm font-medium text-[#58a6ff]").children(props.login),
          props.name && h.div.class("truncate text-xs text-[#8b949e]").children(props.name),
        ),
    )
}

export function ContributorCard(props: { login: string; avatar: string; contributions: number }) {
  return h.a
    .attrs({
      href: Route.link("/:owner", { owner: props.login }),
      class: "flex items-center gap-2 rounded p-2 transition-colors hover:bg-[#161b22]",
    })
    .children(
      h.img.attrs({ src: props.avatar, class: "h-8 w-8 rounded-full bg-[#21262d]" }),
      h.div
        .class("min-w-0")
        .children(
          h.div.class("truncate text-sm font-medium text-[#58a6ff]").children(props.login),
          h.div
            .class("text-xs text-[#8b949e]")
            .children(Github.num(props.contributions), " commits"),
        ),
    )
}
