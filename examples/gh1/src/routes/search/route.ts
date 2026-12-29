import { h, Route } from "effect-start"
import * as Github from "../../Github.ts"
import * as EmptyState from "../../ui/EmptyState.ts"
import * as Layout from "../../ui/Layout.ts"
import * as Repo from "../../ui/Repo.ts"
import * as User from "../../ui/User.ts"

export default Route.get(
  Route.html(function* () {
    const request = yield* Route.Request
    const url = new URL(request.url)
    const q = url.searchParams.get("q") ?? ""
    const type = url.searchParams.get("type") ?? "repositories"
    const page = parseInt(url.searchParams.get("page") ?? "1", 10)

    if (!q) {
      return Layout.Layout(
        h.div.class("pt-12").children(
          EmptyState.EmptyState({
            title: "Search GitHub",
            description: "Enter a query in the search bar above",
          }),
        ),
      )
    }

    if (type === "users") {
      const results = yield* Github.searchUsers(q, { per_page: 30, page })
      const users = results.items
      return Layout.Layout(
        h.div
          .class("pt-6 pb-4")
          .children(
            h.h2
              .class("mb-4 text-xl font-semibold")
              .children(
                h.span
                  .class("text-[#8b949e]")
                  .children(Github.num(results.total_count), " users matching"),
                ' "',
                q,
                '"',
              ),
            SearchTabs({ q, active: "users" }),
          ),
        h.div
          .class("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3")
          .children(
            users.map((u) => User.UserCard({ login: u.login, avatar: u.avatar_url, type: u.type })),
          ),
        users.length === 30 && Pagination({ q, type, page }),
      )
    }

    const results = yield* Github.searchRepos(q, { per_page: 30, page })
    const repos = results.items
    return Layout.Layout(
      h.div
        .class("pt-6 pb-4")
        .children(
          h.h2
            .class("mb-4 text-xl font-semibold")
            .children(
              h.span
                .class("text-[#8b949e]")
                .children(Github.num(results.total_count), " results matching"),
              ' "',
              q,
              '"',
            ),
          SearchTabs({ q, active: "repositories" }),
        ),
      h.div(
        repos.map((r) =>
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
      repos.length === 0 &&
        EmptyState.EmptyState({ title: "No results", description: `Nothing matched "${q}"` }),
      repos.length === 30 && Pagination({ q, type, page }),
    )
  }),
)

function SearchTabs(props: { q: string; active: string }) {
  return h.div.class("mb-4 flex gap-0 border-b border-[#21262d]").children(
    h.a
      .attrs({
        href: `/search?q=${encodeURIComponent(props.q)}&type=repositories`,
        class: `border-b-2 px-4 py-2 text-sm ${
          props.active === "repositories"
            ? "border-[#f78166] font-semibold text-[#e6edf3]"
            : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
        }`,
      })
      .children("Repositories"),
    h.a
      .attrs({
        href: `/search?q=${encodeURIComponent(props.q)}&type=users`,
        class: `border-b-2 px-4 py-2 text-sm ${
          props.active === "users"
            ? "border-[#f78166] font-semibold text-[#e6edf3]"
            : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
        }`,
      })
      .children("Users"),
  )
}

function Pagination(props: { q: string; type: string; page: number }) {
  return h.div.class("flex justify-center gap-2 py-8").children(
    props.page > 1 &&
      h.a
        .attrs({
          href: `/search?q=${encodeURIComponent(props.q)}&type=${props.type}&page=${props.page - 1}`,
          class:
            "rounded-md border border-[#30363d] px-4 py-2 text-sm text-[#58a6ff] hover:bg-[#21262d]",
        })
        .children("Previous"),
    h.a
      .attrs({
        href: `/search?q=${encodeURIComponent(props.q)}&type=${props.type}&page=${props.page + 1}`,
        class:
          "rounded-md border border-[#30363d] px-4 py-2 text-sm text-[#58a6ff] hover:bg-[#21262d]",
      })
      .children("Next"),
  )
}
