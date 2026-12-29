import { h, type Html } from "effect-start"

export function Layout(...children: Array<Html.Element>) {
  return h.div.class("min-h-screen bg-[#0d1117] text-[#e6edf3]").children(
    Nav(),
    h.main.class("mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8").children(...children),
    h.footer
      .class("mt-12 border-t border-[#21262d] py-8 text-center text-xs text-[#8b949e]")
      .children(
        h.div.class("mx-auto max-w-[1280px] px-4").children(
          "Built with ",
          h.a
            .attrs({
              href: "https://github.com/effect-ts/effect",
              class: "text-[#58a6ff] hover:underline",
            })
            .children("Effect"),
          " + ",
          h.a
            .attrs({
              href: "https://github.com/nikitavoloboev/effect-start",
              class: "text-[#58a6ff] hover:underline",
            })
            .children("effect-start"),
        ),
      ),
  )
}

function Nav() {
  return h.nav.class("border-b border-[#21262d] bg-[#161b22] px-4 py-3 sm:px-6 lg:px-8").children(
    h.div.class("mx-auto flex max-w-[1280px] items-center gap-4").children(
      h.a.attrs({ href: "/", class: "text-white hover:text-[#e6edf3]" }).children(
        h.svg
          .attrs({ height: "32", viewBox: "0 0 16 16", width: "32", fill: "currentColor" })
          .children(
            h.path.attrs({
              d: "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z",
            }),
          ),
      ),
      h.form.attrs({ action: "/search", method: "get", class: "max-w-[540px] flex-1" }).children(
        h.input.attrs({
          type: "text",
          name: "q",
          placeholder: "Search GitHub...",
          class:
            "w-full rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-1.5 text-sm text-[#e6edf3] placeholder-[#8b949e] focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff] focus:outline-none",
        }),
      ),
      h.div
        .class("flex items-center gap-4 text-sm")
        .children(
          h.a.attrs({ href: "/", class: "text-[#e6edf3] hover:text-white" }).children("Explore"),
        ),
    ),
  )
}
