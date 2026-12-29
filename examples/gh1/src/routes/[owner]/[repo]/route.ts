import { Effect, Schema } from "effect"
import { h, Html, Route } from "effect-start"
import * as Github from "../../../Github.ts"
import * as Layout from "../../../ui/Layout.ts"
import * as Repo from "../../../ui/Repo.ts"
import * as Tabs from "../../../ui/Tabs.ts"

export default Route.get(
  Route.schemaPathParams({ owner: Schema.String, repo: Schema.String }),
  Route.html(function* (ctx) {
    const { owner, repo } = ctx.pathParams
    const r = { owner, repo }

    const [repoInfo, readme, languages] = yield* Effect.all([
      Github.getRepo(owner, repo),
      Github.getRepoReadme(owner, repo),
      Github.getRepoLanguages(owner, repo),
    ])

    return Layout.Layout(
      h.div.class("pt-4").children(
        h.div.class("mb-2 flex items-center gap-2 text-xl").children(
          h.svg
            .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "#8b949e" })
            .children(
              h.path.attrs({
                d: "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z",
              }),
            ),
          h.a
            .attrs({
              href: Route.link("/:owner", { owner }),
              class: "text-[#58a6ff] hover:underline",
            })
            .children(owner),
          h.span.class("text-[#8b949e]").children("/"),
          h.a
            .attrs({
              href: Route.link("/:owner/:repo", r),
              class: "font-bold text-[#58a6ff] hover:underline",
            })
            .children(repo),
          h.span
            .class("ml-1 rounded-full border border-[#30363d] px-2 py-0.5 text-xs text-[#8b949e]")
            .children(repoInfo.visibility ?? "Public"),
        ),
        repoInfo.description &&
          h.p.class("mb-4 text-sm text-[#8b949e]").children(repoInfo.description),
        repoInfo.topics &&
          repoInfo.topics.length > 0 &&
          h.div.class("mb-4 flex flex-wrap gap-1").children(
            [...repoInfo.topics].map((t) =>
              h.a
                .attrs({
                  href: `/search?q=topic:${t}`,
                  class:
                    "rounded-full bg-[#388bfd1a] px-2.5 py-0.5 text-xs text-[#58a6ff] transition-colors hover:bg-[#58a6ff] hover:text-white",
                })
                .children(t),
            ),
          ),
        h.div.class("mb-4 flex flex-wrap items-center gap-4 text-sm").children(
          h.span.class("flex items-center gap-1 text-[#8b949e]").children(
            h.svg
              .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
              .children(
                h.path.attrs({
                  d: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z",
                }),
              ),
            h.span
              .class("font-semibold text-[#e6edf3]")
              .children(Github.num(repoInfo.stargazers_count)),
            " ",
            "stars",
          ),
          h.span.class("flex items-center gap-1 text-[#8b949e]").children(
            h.svg
              .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
              .children(
                h.path.attrs({
                  d: "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 0-1.5 0v.878H6.75v-.878a2.25 2.25 0 1 0-1.5 0ZM8 14.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z",
                }),
              ),
            h.span.class("font-semibold text-[#e6edf3]").children(Github.num(repoInfo.forks_count)),
            " ",
            "forks",
          ),
          h.span.class("flex items-center gap-1 text-[#8b949e]").children(
            h.svg
              .attrs({ width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor" })
              .children(
                h.path.attrs({
                  d: "M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.83.88 9.576.43 8.898a1.62 1.62 0 0 1 0-1.798c.45-.677 1.367-1.931 2.637-3.022C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.622 1.241 1.75 2.366 2.717C5.176 11.758 6.527 12.5 8 12.5c1.473 0 2.825-.742 3.955-1.715 1.124-.967 1.954-2.096 2.366-2.717a.12.12 0 0 0 0-.136c-.412-.621-1.242-1.75-2.366-2.717C10.824 4.242 9.473 3.5 8 3.5c-1.473 0-2.824.742-3.955 1.715-1.124.967-1.954 2.096-2.366 2.717ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z",
                }),
              ),
            h.span
              .class("font-semibold text-[#e6edf3]")
              .children(Github.num(repoInfo.watchers_count)),
            " ",
            "watching",
          ),
          repoInfo.license &&
            h.span.class("flex items-center gap-1 text-[#8b949e]").children(
              h.svg
                .attrs({
                  width: "16",
                  height: "16",
                  viewBox: "0 0 16 16",
                  fill: "currentColor",
                })
                .children(
                  h.path.attrs({
                    d: "M8.75.75V2h.985c.304 0 .603.08.867.231l1.29.736c.038.022.08.033.124.033h2.234a.75.75 0 0 1 0 1.5h-.427l2.111 4.692a.75.75 0 0 1-.154.838l-.53-.53.529.531-.001.002-.002.002-.007.007-.014.012a2.3 2.3 0 0 1-.207.166 2.853 2.853 0 0 1-.63.34c-.264.112-.643.231-1.14.231-.5 0-.877-.12-1.14-.231a2.856 2.856 0 0 1-.63-.34 2.282 2.282 0 0 1-.222-.178l-.014-.013-.007-.006-.002-.003-.001-.001-.531.532.53-.532a.75.75 0 0 1-.154-.838L13.823 5h-.427a.75.75 0 0 1-.124-.033l-1.29-.736A.516.516 0 0 0 11.735 4H8.75v8.5h2.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5h2.5V4H5.515a.516.516 0 0 0-.133.017l-1.29.736A.75.75 0 0 1 3.968 5h-.427L5.653 9.692a.75.75 0 0 1-.154.838l-.531-.532.53.532-.001.002-.002.002-.007.007-.014.012a1.455 1.455 0 0 1-.207.166 2.853 2.853 0 0 1-.63.34c-.264.112-.643.231-1.14.231-.5 0-.877-.12-1.14-.231a2.856 2.856 0 0 1-.63-.34 1.459 1.459 0 0 1-.222-.178l-.014-.013-.007-.006-.002-.003L2 10.53l-.531.533a.75.75 0 0 1-.154-.838L3.427 5H3a.75.75 0 0 1 0-1.5h2.234a.249.249 0 0 0 .124-.033l1.29-.736A1.51 1.51 0 0 1 7.515 2H8.5V.75a.75.75 0 0 1 .25 0Z",
                  }),
                ),
              repoInfo.license.spdx_id ?? repoInfo.license.name,
            ),
        ),
        Tabs.Tabs({
          items: [
            {
              label: "Code",
              href: Route.link("/:owner/:repo", r),
              active: true,
            },
            {
              label: "Issues",
              href: Route.link("/:owner/:repo/issues", r),
              count: repoInfo.open_issues_count,
            },
            {
              label: "Pull requests",
              href: Route.link("/:owner/:repo/pulls", r),
            },
            {
              label: "Commits",
              href: Route.link("/:owner/:repo/commits", r),
            },
            {
              label: "Contributors",
              href: Route.link("/:owner/:repo/contributors", r),
            },
          ],
        }),
        h.div.class("flex flex-col gap-8 lg:flex-row").children(
          h.div
            .class("min-w-0 flex-1")
            .children(
              readme &&
                h.div
                  .class("rounded-md border border-[#21262d]")
                  .children(
                    h.div
                      .class("rounded-t-md border-b border-[#21262d] bg-[#161b22] px-4 py-3")
                      .children(h.span.class("text-sm font-semibold").children("README.md")),
                    h.div.class("markdown-body p-6").children(Html.unsafe(readme)),
                  ),
            ),
          h.aside.class("shrink-0 lg:w-[296px]").children(
            repoInfo.description &&
              h.div.class("mb-4 border-b border-[#21262d] pb-4").children(
                h.h3.class("mb-2 text-sm font-semibold").children("About"),
                h.p.class("text-sm text-[#8b949e]").children(repoInfo.description),
                repoInfo.homepage &&
                  h.a
                    .attrs({
                      href: repoInfo.homepage,
                      class: "mt-2 flex items-center gap-1 text-sm text-[#58a6ff] hover:underline",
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
                      repoInfo.homepage,
                    ),
              ),
            repoInfo.topics &&
              repoInfo.topics.length > 0 &&
              h.div.class("mb-4 border-b border-[#21262d] pb-4").children(
                h.h3.class("mb-2 text-sm font-semibold").children("Topics"),
                h.div.class("flex flex-wrap gap-1").children(
                  [...repoInfo.topics].map((t) =>
                    h.a
                      .attrs({
                        href: `/search?q=topic:${t}`,
                        class:
                          "rounded-full bg-[#388bfd1a] px-2.5 py-0.5 text-xs text-[#58a6ff] transition-colors hover:bg-[#58a6ff] hover:text-white",
                      })
                      .children(t),
                  ),
                ),
              ),
            languages &&
              Object.keys(languages).length > 0 &&
              h.div
                .class("mb-4 border-b border-[#21262d] pb-4")
                .children(
                  h.h3.class("mb-3 text-sm font-semibold").children("Languages"),
                  Repo.LanguageBar({ languages }),
                ),
            h.div.class("space-y-2 text-sm text-[#8b949e]").children(
              repoInfo.has_issues &&
                h.a
                  .attrs({
                    href: Route.link("/:owner/:repo/issues", r),
                    class: "flex items-center gap-2 hover:text-[#58a6ff]",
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
                        h.path.attrs({ d: "M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" }),
                        h.path.attrs({
                          d: "M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z",
                        }),
                      ),
                    Github.num(repoInfo.open_issues_count),
                    " issues",
                  ),
            ),
          ),
        ),
      ),
    )
  }),
)
