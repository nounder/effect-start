import { Effect, Schema } from "effect"
import { h, Route } from "effect-start"
import * as Github from "../../../Github.ts"
import * as Layout from "../../../ui/Layout.ts"
import * as Repo from "../../../ui/Repo.ts"
import * as Tabs from "../../../ui/Tabs.ts"
import * as User from "../../../ui/User.ts"

export default Route.get(
  Route.schemaPathParams({ org: Schema.String }),
  Route.schemaSearchParams({ tab: Schema.optional(Schema.String) }),
  Route.html(function* (ctx) {
    const { org } = ctx.pathParams
    const tab = ctx.searchParams.tab ?? "repositories"

    const [orgInfo, repos, members] = yield* Effect.all([
      Github.getOrg(org),
      Github.getOrgRepos(org, { per_page: 30 }),
      tab === "people" ? Github.getOrgMembers(org, { per_page: 100 }) : Effect.succeed([]),
    ])

    return Layout.Layout(
      h.div.class("pt-6").children(
        h.div.class("mb-6 flex items-center gap-4 border-b border-[#21262d] pb-6").children(
          h.img.attrs({
            src: orgInfo.avatar_url,
            class: "h-20 w-20 rounded-md border border-[#21262d]",
          }),
          h.div(
            h.h1.class("text-2xl font-bold").children(orgInfo.name ?? orgInfo.login),
            orgInfo.description &&
              h.p.class("mt-1 text-sm text-[#8b949e]").children(orgInfo.description),
            h.div.class("mt-2 flex flex-wrap items-center gap-4 text-sm text-[#8b949e]").children(
              orgInfo.location &&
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
                        d: "m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192 0ZM8 1a5 5 0 0 0-3.536 8.536l3.536 3.536 3.536-3.536A5 5 0 0 0 8 1Zm0 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
                      }),
                    ),
                  orgInfo.location,
                ),
              orgInfo.blog &&
                h.a
                  .attrs({
                    href: orgInfo.blog.startsWith("http")
                      ? orgInfo.blog
                      : `https://${orgInfo.blog}`,
                    class: "flex items-center gap-1 text-[#58a6ff] hover:underline",
                  })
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
                          d: "m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 1.998 1.998 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-4.69 9.64a1.998 1.998 0 0 0 2.83 0l1.25-1.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-1.25 1.25a3.5 3.5 0 1 1-4.95-4.95l2.5-2.5a3.5 3.5 0 0 1 4.95 0 .751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018 1.998 1.998 0 0 0-2.83 0l-2.5 2.5a1.998 1.998 0 0 0 0 2.83Z",
                        }),
                      ),
                    orgInfo.blog,
                  ),
              h.span(Github.num(orgInfo.public_repos), " repositories"),
            ),
          ),
        ),
        Tabs.Tabs({
          items: [
            {
              label: "Repositories",
              href: Route.link("/orgs/:org", { org }),
              count: orgInfo.public_repos,
              active: tab === "repositories",
            },
            {
              label: "People",
              href: `${Route.link("/orgs/:org", { org })}?tab=people`,
              active: tab === "people",
            },
          ],
        }),
        tab === "people"
          ? h.div
              .class("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3")
              .children(
                members.map((m) =>
                  User.UserCard({ login: m.login, avatar: m.avatar_url, type: "User" }),
                ),
              )
          : h.div.class("grid grid-cols-1 gap-4 md:grid-cols-2").children(
              repos.map((r) =>
                Repo.RepoCard({
                  owner: r.owner.login,
                  name: r.name,
                  description: r.description,
                  language: r.language,
                  stars: r.stargazers_count,
                  forks: r.forks_count,
                  updated: r.updated_at,
                  topics: r.topics,
                }),
              ),
            ),
      ),
    )
  }),
)
