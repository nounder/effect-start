import { h, Route } from "effect-start"
import * as Github from "../Github.ts"
import * as Layout from "../ui/Layout.ts"
import * as Repo from "../ui/Repo.ts"

export default Route.get(
  Route.html(function* () {
    const trending = yield* Github.getTrending({ since: "weekly" })
    const repos = trending.items

    return Layout.Layout(
      h.div
        .class("mb-8 pt-8 pb-4")
        .children(
          h.h1.class("mb-1 text-3xl font-bold").children("Explore"),
          h.p.class("text-base text-[#8b949e]").children("Trending repositories this week"),
        ),
      h.div.class("mb-6 flex gap-2 text-sm").children(
        h.a
          .attrs({
            href: "/",
            class: "rounded-md bg-[#21262d] px-3 py-1 font-medium text-[#e6edf3]",
          })
          .children("Weekly"),
        h.a
          .attrs({
            href: "/?since=daily",
            class: "rounded-md px-3 py-1 text-[#8b949e] hover:bg-[#21262d] hover:text-[#e6edf3]",
          })
          .children("Daily"),
        h.a
          .attrs({
            href: "/?since=monthly",
            class: "rounded-md px-3 py-1 text-[#8b949e] hover:bg-[#21262d] hover:text-[#e6edf3]",
          })
          .children("Monthly"),
      ),
      h.div(
        repos.map((r, i) =>
          h.div.class("flex items-start gap-3").children(
            h.span.class("mt-7 w-6 shrink-0 text-right text-sm text-[#8b949e]").children(i + 1),
            h.div.class("flex-1").children(
              Repo.RepoListItem({
                owner: r.owner.login,
                repo: r.name,
                description: r.description,
                language: r.language,
                stars: r.stargazers_count,
                forks: r.forks_count,
                updated: r.updated_at,
                topics: r.topics ? [...r.topics] : undefined,
              }),
            ),
          ),
        ),
      ),
    )
  }),
)
