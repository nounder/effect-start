import { h, Route } from "effect-start"
import * as Github from "../Github.ts"

function IssueIcon(open: boolean, pull = false) {
  const d = pull
    ? open
      ? "M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354Z"
      : "M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218Z"
    : open
      ? "M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
      : "M11.28 6.78a.75.75 0 0 0-1.06-1.06L8 7.94 5.78 5.72a.75.75 0 0 0-1.06 1.06L6.94 9l-2.22 2.22a.75.75 0 1 0 1.06 1.06L8 10.06l2.22 2.22a.75.75 0 1 0 1.06-1.06L9.06 9l2.22-2.22Z"
  return h.svg
    .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: open ? "#3fb950" : "#a371f7" })
    .children(
      h.path.attrs({ d }),
      !pull &&
        h.path.attrs({
          d: "M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z",
        }),
    )
}

export function IssueRow(props: {
  number: number
  title: string
  state: string
  user: string
  comments: number
  created: string
  labels?: ReadonlyArray<{ readonly name: string; readonly color: string }>
  isPr?: boolean
  owner: string
  repo: string
}) {
  return h.div.class("flex items-start gap-2 rounded px-3 py-2 hover:bg-[#161b22]").children(
    h.span.class("mt-1 shrink-0").children(IssueIcon(props.state === "open", props.isPr)),
    h.div.class("min-w-0 flex-1").children(
      h.div.class("flex flex-wrap items-center gap-2").children(
        h.a
          .attrs({
            href: Route.link("/:owner/:repo/issues/:number", {
              owner: props.owner,
              repo: props.repo,
              number: props.number,
            }),
            class: "text-sm font-semibold text-[#e6edf3] hover:text-[#58a6ff]",
          })
          .children(props.title),
        props.labels?.map((l) =>
          h.span
            .class("rounded-full border px-2 py-0.5 text-xs font-medium")
            .attr(
              "style",
              `color: #${l.color}; border-color: #${l.color}40; background-color: #${l.color}18`,
            )
            .children(l.name),
        ),
      ),
      h.div
        .class("mt-0.5 text-xs text-[#8b949e]")
        .children("#", props.number, " opened ", Github.timeAgo(props.created), " by ", props.user),
    ),
    props.comments > 0 &&
      h.span.class("mt-1 flex shrink-0 items-center gap-1 text-xs text-[#8b949e]").children(
        h.svg
          .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
          .children(
            h.path.attrs({
              d: "M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z",
            }),
          ),
        props.comments,
      ),
  )
}

export function StateFilter(props: {
  current: string
  openHref: string
  closedHref: string
  counts?: { open?: number; closed?: number }
}) {
  return h.div.class("mb-4 flex gap-2 text-sm").children(
    h.a
      .attrs({
        href: props.openHref,
        class: `flex items-center gap-1 ${
          props.current === "open"
            ? "font-semibold text-[#e6edf3]"
            : "text-[#8b949e] hover:text-[#e6edf3]"
        }`,
      })
      .children(
        IssueIcon(true),
        props.counts?.open !== undefined ? `${Github.num(props.counts.open)} Open` : "Open",
      ),
    h.a
      .attrs({
        href: props.closedHref,
        class: `flex items-center gap-1 ${
          props.current === "closed"
            ? "font-semibold text-[#e6edf3]"
            : "text-[#8b949e] hover:text-[#e6edf3]"
        }`,
      })
      .children(
        IssueIcon(false),
        props.counts?.closed !== undefined ? `${Github.num(props.counts.closed)} Closed` : "Closed",
      ),
  )
}
