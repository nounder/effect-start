import { Effect, Schema } from "effect"
import { h, Route } from "effect-start"
import * as Github from "../../../../../Github.ts"
import * as Layout from "../../../../../ui/Layout.ts"
import * as Tabs from "../../../../../ui/Tabs.ts"

export default Route.get(
  Route.schemaPathParams({
    owner: Schema.String,
    repo: Schema.String,
    number: Schema.FiniteFromString,
  }),
  Route.html(function* (ctx) {
    const { owner, repo, number } = ctx.pathParams

    const [pr, comments] = yield* Effect.all([
      Github.getPull(owner, repo, number),
      Github.getIssueComments(owner, repo, number),
    ])

    const isOpen = pr.state === "open"
    const isMerged = !!pr.merged_at

    return Layout.Layout(
      h.div.class("pt-4").children(
        RepoHeader({ owner, repo }),
        Tabs.Tabs({
          items: [
            {
              label: "Code",
              href: Route.link("/:owner/:repo", { owner, repo }),
            },
            {
              label: "Issues",
              href: Route.link("/:owner/:repo/issues", { owner, repo }),
            },
            {
              label: "Pull requests",
              href: Route.link("/:owner/:repo/pulls", { owner, repo }),
              active: true,
            },
            {
              label: "Commits",
              href: Route.link("/:owner/:repo/commits", { owner, repo }),
            },
            {
              label: "Contributors",
              href: Route.link("/:owner/:repo/contributors", { owner, repo }),
            },
          ],
        }),
        h.div.class("max-w-[960px]").children(
          h.h1
            .class("mb-2 text-2xl font-normal")
            .children(
              h.span(pr.title),
              h.span.class("font-light text-[#8b949e]").children("#", number),
            ),
          h.div.class("mb-6 flex items-center gap-2 border-b border-[#21262d] pb-4").children(
            h.span
              .class(
                `inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                  isMerged
                    ? "bg-[#8957e5] text-white"
                    : isOpen
                      ? "bg-[#238636] text-white"
                      : "bg-[#da3633] text-white"
                }`,
              )
              .children(isMerged ? "Merged" : isOpen ? "Open" : "Closed"),
            h.span.class("text-sm text-[#8b949e]").children(
              pr.user &&
                h.a
                  .attrs({
                    href: Route.link("/:owner", { owner: pr.user.login }),
                    class: "font-semibold text-[#e6edf3] hover:text-[#58a6ff]",
                  })
                  .children(pr.user.login),
              " ",
              "wants to merge into",
              " ",
              h.code
                .class("rounded bg-[#388bfd1a] px-1.5 py-0.5 text-xs text-[#58a6ff]")
                .children(pr.base?.label),
              " ",
              "from",
              " ",
              h.code
                .class("rounded bg-[#388bfd1a] px-1.5 py-0.5 text-xs text-[#58a6ff]")
                .children(pr.head?.label),
            ),
          ),
          h.div
            .class("mb-6 flex items-center gap-4 text-sm text-[#8b949e]")
            .children(
              pr.commits !== undefined && h.span(pr.commits, " commits"),
              pr.changed_files !== undefined && h.span(pr.changed_files, " files changed"),
              pr.additions !== undefined &&
                h.span.class("text-[#3fb950]").children("+", pr.additions),
              pr.deletions !== undefined &&
                h.span.class("text-[#f85149]").children("-", pr.deletions),
            ),
          pr.labels.length > 0 &&
            h.div
              .class("mb-4 flex flex-wrap gap-1")
              .children(
                pr.labels.map((l) =>
                  h.span
                    .class("rounded-full border px-2.5 py-0.5 text-xs font-medium")
                    .attr(
                      "style",
                      `color: #${l.color}; border-color: #${l.color}40; background-color: #${l.color}18`,
                    )
                    .children(l.name),
                ),
              ),
          Comment({
            login: pr.user?.login ?? "ghost",
            avatar: pr.user?.avatar_url ?? "",
            date: pr.created_at,
            body: pr.body,
            isAuthor: true,
          }),
          comments.map((c) =>
            Comment({
              login: c.user?.login ?? "ghost",
              avatar: c.user?.avatar_url ?? "",
              date: c.created_at,
              body: c.body,
            }),
          ),
        ),
      ),
    )
  }),
)

function Comment(props: {
  login: string
  avatar: string
  date: string
  body?: string | null
  isAuthor?: boolean
}) {
  return h.div.class("mb-4").children(
    h.div.class("rounded-md border border-[#21262d]").children(
      h.div
        .class(
          "flex items-center gap-2 rounded-t-md border-b border-[#21262d] bg-[#161b22] px-4 py-2",
        )
        .children(
          h.img.attrs({ src: props.avatar, class: "h-5 w-5 rounded-full" }),
          h.a
            .attrs({
              href: Route.link("/:owner", { owner: props.login }),
              class: "text-sm font-semibold text-[#e6edf3] hover:text-[#58a6ff]",
            })
            .children(props.login),
          h.span.class("text-xs text-[#8b949e]").children("commented ", Github.timeAgo(props.date)),
          props.isAuthor &&
            h.span
              .class("rounded-full border border-[#30363d] px-2 py-0.5 text-xs text-[#8b949e]")
              .children("Author"),
        ),
      h.div
        .class("markdown-body p-4 text-sm")
        .children(
          props.body
            ? h.div
                .attr("style", "white-space: pre-wrap; word-break: break-word;")
                .children(props.body)
            : h.p.class("text-[#8b949e] italic").children("No description provided."),
        ),
    ),
  )
}

function RepoHeader(props: { owner: string; repo: string }) {
  return h.div.class("mb-4 flex items-center gap-2 text-xl").children(
    h.svg.attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "#8b949e" }).children(
      h.path.attrs({
        d: "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z",
      }),
    ),
    h.a
      .attrs({
        href: Route.link("/:owner", { owner: props.owner }),
        class: "text-[#58a6ff] hover:underline",
      })
      .children(props.owner),
    h.span.class("text-[#8b949e]").children("/"),
    h.a
      .attrs({
        href: Route.link("/:owner/:repo", {
          owner: props.owner,
          repo: props.repo,
        }),
        class: "font-bold text-[#58a6ff] hover:underline",
      })
      .children(props.repo),
  )
}
