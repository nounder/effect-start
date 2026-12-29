import { Schema } from "effect"
import { h, Route } from "effect-start"
import * as Github from "../../../../Github.ts"
import * as Commit from "../../../../ui/Commit.ts"
import * as EmptyState from "../../../../ui/EmptyState.ts"
import * as Layout from "../../../../ui/Layout.ts"
import * as Tabs from "../../../../ui/Tabs.ts"

export default Route.get(
  Route.schemaPathParams({ owner: Schema.String, repo: Schema.String }),
  Route.html(function* (ctx) {
    const { owner, repo } = ctx.pathParams
    const commits = yield* Github.getRepoCommits(owner, repo, { per_page: 40 })

    const grouped: Record<string, Array<(typeof commits)[number]>> = {}
    for (const c of commits) {
      const date = new Date(c.commit.author.date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
      if (!grouped[date]) grouped[date] = []
      grouped[date].push(c)
    }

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
        commits.length === 0
          ? EmptyState.EmptyState({
              title: "No commits",
              description: "This repository has no commits",
            })
          : h.div(
              Object.entries(grouped).map(([date, dayCommits]) =>
                h.div.class("mb-4").children(
                  h.h3
                    .class("mb-2 flex items-center gap-2 text-sm font-semibold text-[#8b949e]")
                    .children(
                      h.svg
                        .attrs({
                          width: "16",
                          height: "16",
                          viewBox: "0 0 16 16",
                          fill: "currentColor",
                        })
                        .children(
                          h.path.attrs({
                            d: "M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z",
                          }),
                        ),
                      "Commits on ",
                      date,
                    ),
                  h.div
                    .class("divide-y divide-[#21262d] rounded-md border border-[#21262d]")
                    .children(
                      dayCommits.map((c) =>
                        Commit.CommitRow({
                          sha: c.sha,
                          message: c.commit.message,
                          author: c.author?.login ?? c.commit.author.name,
                          avatar: c.author?.avatar_url,
                          date: c.commit.author.date,
                          owner,
                          repo,
                        }),
                      ),
                    ),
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
