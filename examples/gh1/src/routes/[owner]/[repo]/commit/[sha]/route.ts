import { Schema } from "effect"
import { h, Route } from "effect-start"
import * as Github from "../../../../../Github.ts"
import * as Layout from "../../../../../ui/Layout.ts"
import * as Tabs from "../../../../../ui/Tabs.ts"

export default Route.get(
  Route.schemaPathParams({
    owner: Schema.String,
    repo: Schema.String,
    sha: Schema.String,
  }),
  Route.html(function* (ctx) {
    const { owner, repo, sha } = ctx.pathParams

    const commit = yield* Github.getCommit(owner, repo, sha)

    const message = commit.commit.message
    const firstLine = message.split("\n")[0]
    const restLines = message.split("\n").slice(1).join("\n").trim()
    const author = commit.author?.login ?? commit.commit.author.name
    const date = commit.commit.author.date
    const stats = commit.stats
    const files = commit.files ?? []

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
            },
            {
              label: "Commits",
              href: Route.link("/:owner/:repo/commits", { owner, repo }),
              active: true,
            },
            {
              label: "Contributors",
              href: Route.link("/:owner/:repo/contributors", { owner, repo }),
            },
          ],
        }),
        h.div.class("mb-6 rounded-md border border-[#21262d]").children(
          h.div
            .class("rounded-t-md bg-[#161b22] p-4")
            .children(
              h.h1.class("mb-1 text-lg font-semibold").children(firstLine),
              restLines &&
                h.pre.class("mt-2 text-sm whitespace-pre-wrap text-[#8b949e]").children(restLines),
            ),
          h.div
            .class("flex items-center gap-3 border-t border-[#21262d] px-4 py-3 text-sm")
            .children(
              commit.author?.avatar_url &&
                h.img.attrs({ src: commit.author.avatar_url, class: "h-5 w-5 rounded-full" }),
              h.a
                .attrs({
                  href: Route.link("/:owner", { owner: author }),
                  class: "font-semibold text-[#e6edf3] hover:text-[#58a6ff]",
                })
                .children(author),
              h.span.class("text-[#8b949e]").children("committed ", Github.timeAgo(date)),
              h.code.class("ml-auto font-mono text-xs text-[#8b949e]").children(commit.sha),
            ),
        ),
        h.div
          .class("mb-4 flex items-center gap-4 border-b border-[#21262d] pb-4 text-sm")
          .children(
            h.span
              .class("text-[#8b949e]")
              .children(
                "Showing ",
                h.span.class("font-semibold text-[#e6edf3]").children(files.length),
                " changed files",
              ),
            stats && h.span.class("text-[#3fb950]").children("+", stats.additions),
            stats && h.span.class("text-[#f85149]").children("-", stats.deletions),
          ),
        h.div
          .class("space-y-3")
          .children(
            files.map((f) =>
              h.div
                .class("rounded-md border border-[#21262d]")
                .children(
                  h.div
                    .class(
                      "flex items-center gap-2 rounded-t-md border-b border-[#21262d] bg-[#161b22] px-4 py-2 text-sm",
                    )
                    .children(
                      h.span
                        .class(
                          `rounded px-1.5 py-0.5 font-mono text-xs ${
                            f.status === "added"
                              ? "bg-[#238636] text-white"
                              : f.status === "removed"
                                ? "bg-[#da3633] text-white"
                                : f.status === "renamed"
                                  ? "bg-[#8957e5] text-white"
                                  : "bg-[#d29922] text-white"
                          }`,
                        )
                        .children(
                          f.status === "added"
                            ? "A"
                            : f.status === "removed"
                              ? "D"
                              : f.status === "renamed"
                                ? "R"
                                : "M",
                        ),
                      h.span.class("font-mono text-[#e6edf3]").children(f.filename),
                      h.span
                        .class("ml-auto text-[#8b949e]")
                        .children(
                          f.additions > 0 &&
                            h.span.class("text-[#3fb950]").children("+", f.additions),
                          f.deletions > 0 &&
                            h.span.class("text-[#f85149]").children("-", f.deletions),
                        ),
                    ),
                  f.patch &&
                    h.pre
                      .class(
                        "overflow-x-auto p-3 font-mono text-xs leading-5 whitespace-pre text-[#8b949e]",
                      )
                      .children(f.patch),
                ),
            ),
          ),
      ),
    )
  }),
)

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
