import { h, Route } from "effect-start"
import * as Github from "../Github.ts"

export function RepoCard(props: {
  owner: string
  name: string
  description?: string | null
  language?: string | null
  stars: number
  forks: number
  updated?: string | null
  topics?: ReadonlyArray<string>
}) {
  const r = { owner: props.owner, repo: props.name }
  return h.div
    .class("rounded-md border border-[#21262d] p-4 transition-colors hover:border-[#30363d]")
    .children(
      h.div
        .class("mb-1 flex items-start justify-between gap-2")
        .children(
          h.h3
            .class("truncate text-sm font-semibold text-[#58a6ff]")
            .children(
              h.a
                .attrs({ href: Route.link("/:owner/:repo", r), class: "hover:underline" })
                .children(props.owner, "/", props.name),
            ),
          h.span
            .class(
              "shrink-0 rounded-full border border-[#30363d] px-2 py-0.5 text-xs text-[#8b949e]",
            )
            .children("Public"),
        ),
      props.description &&
        h.p.class("mb-3 line-clamp-2 text-xs text-[#8b949e]").children(props.description),
      props.topics &&
        props.topics.length > 0 &&
        h.div.class("mb-3 flex flex-wrap gap-1").children(
          props.topics.slice(0, 5).map((t: string) =>
            h.a
              .attrs({
                href: `/search?q=topic:${t}`,
                class:
                  "rounded-full bg-[#388bfd1a] px-2.5 py-0.5 text-xs text-[#58a6ff] transition-colors hover:bg-[#58a6ff] hover:text-white",
              })
              .children(t),
          ),
        ),
      h.div.class("flex items-center gap-4 text-xs text-[#8b949e]").children(
        props.language &&
          h.span
            .class("flex items-center gap-1")
            .children(
              h.span
                .class("inline-block h-3 w-3 rounded-full")
                .attr("style", `background-color: ${Github.langColor(props.language)}`),
              props.language,
            ),
        props.stars > 0 &&
          h.a
            .attrs({
              href: Route.link("/:owner/:repo", r),
              class: "flex items-center gap-1 hover:text-[#58a6ff]",
            })
            .children(
              h.svg
                .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
                .children(
                  h.path.attrs({
                    d: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z",
                  }),
                ),
              Github.num(props.stars),
            ),
        props.forks > 0 &&
          h.a
            .attrs({
              href: Route.link("/:owner/:repo", r),
              class: "flex items-center gap-1 hover:text-[#58a6ff]",
            })
            .children(
              h.svg
                .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
                .children(
                  h.path.attrs({
                    d: "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 0-1.5 0v.878H6.75v-.878a2.25 2.25 0 1 0-1.5 0ZM8 14.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z",
                  }),
                ),
              Github.num(props.forks),
            ),
        props.updated && h.span("Updated ", Github.timeAgo(props.updated)),
      ),
    )
}

export function RepoListItem(props: {
  owner: string
  repo: string
  description?: string | null
  language?: string | null
  stars: number
  forks: number
  updated?: string | null
  topics?: ReadonlyArray<string>
}) {
  const r = { owner: props.owner, repo: props.repo }
  return h.div.class("border-b border-[#21262d] py-6").children(
    h.div.class("flex items-start justify-between gap-4").children(
      h.div.class("min-w-0 flex-1").children(
        h.h3.class("mb-1 text-xl").children(
          h.a
            .attrs({
              href: Route.link("/:owner/:repo", r),
              class: "font-semibold text-[#58a6ff] hover:underline",
            })
            .children(props.owner, "/", props.repo),
        ),
        props.description &&
          h.p.class("mb-2 max-w-[680px] text-sm text-[#8b949e]").children(props.description),
        props.topics &&
          props.topics.length > 0 &&
          h.div.class("mb-2 flex flex-wrap gap-1").children(
            props.topics.slice(0, 6).map((t: string) =>
              h.a
                .attrs({
                  href: `/search?q=topic:${t}`,
                  class:
                    "rounded-full bg-[#388bfd1a] px-2.5 py-0.5 text-xs text-[#58a6ff] transition-colors hover:bg-[#58a6ff] hover:text-white",
                })
                .children(t),
            ),
          ),
        h.div.class("flex items-center gap-4 text-xs text-[#8b949e]").children(
          props.language &&
            h.span
              .class("flex items-center gap-1")
              .children(
                h.span
                  .class("inline-block h-3 w-3 rounded-full")
                  .attr("style", `background-color: ${Github.langColor(props.language)}`),
                props.language,
              ),
          props.stars > 0 &&
            h.span.class("flex items-center gap-1").children(
              h.svg
                .attrs({
                  width: "16",
                  height: "16",
                  viewBox: "0 0 16 16",
                  fill: "currentColor",
                })
                .children(
                  h.path.attrs({
                    d: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z",
                  }),
                ),
              Github.num(props.stars),
            ),
          props.forks > 0 &&
            h.span.class("flex items-center gap-1").children(
              h.svg
                .attrs({
                  width: "16",
                  height: "16",
                  viewBox: "0 0 16 16",
                  fill: "currentColor",
                })
                .children(
                  h.path.attrs({
                    d: "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 0-1.5 0v.878H6.75v-.878a2.25 2.25 0 1 0-1.5 0ZM8 14.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z",
                  }),
                ),
              Github.num(props.forks),
            ),
          props.updated && h.span("Updated ", Github.timeAgo(props.updated)),
        ),
      ),
      h.div.class("shrink-0").children(StarButton()),
    ),
  )
}

function StarButton() {
  return h.span
    .class(
      "inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#30363d] bg-[#21262d] px-3 py-1 text-xs text-[#e6edf3] hover:bg-[#30363d]",
    )
    .children(
      h.svg
        .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
        .children(
          h.path.attrs({
            d: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z",
          }),
        ),
      "Star",
    )
}

export function LanguageBar(props: { languages: { readonly [key: string]: number } }) {
  const total = Object.values(props.languages).reduce((a, b) => a + b, 0)
  if (total === 0) return null
  const sorted = Object.entries(props.languages).sort(([, a], [, b]) => b - a)
  return h.div(
    h.div.class("mb-2 flex h-2 overflow-hidden rounded-full").children(
      sorted.map(([lang, bytes]) => {
        const pct = ((bytes / total) * 100).toFixed(1)
        return h.span
          .attr("style", `width: ${pct}%; background-color: ${Github.langColor(lang)}`)
          .attrs({ title: `${lang} ${pct}%` })
      }),
    ),
    h.div.class("flex flex-wrap gap-3 text-xs").children(
      sorted.map(([lang, bytes]) => {
        const pct = ((bytes / total) * 100).toFixed(1)
        return h.span
          .class("flex items-center gap-1")
          .children(
            h.span
              .class("inline-block h-2 w-2 rounded-full")
              .attr("style", `background-color: ${Github.langColor(lang)}`),
            h.span.class("font-medium text-[#e6edf3]").children(lang),
            h.span.class("text-[#8b949e]").children(pct, "%"),
          )
      }),
    ),
  )
}
