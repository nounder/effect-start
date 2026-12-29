import * as test from "bun:test"
import * as NFs from "node:fs"
import * as NOs from "node:os"
import * as NPath from "node:path"
import * as TailwindScanner from "effect-start/tailwind/internal/TailwindScanner"
import * as Effect from "effect/Effect"

/**
 * Tailwind v4 scans source files as plain text and extracts every token that looks like a
 * candidate. The compiler later discards tokens that don't map to a real utility, so over-matching
 * here is expected. These tests verify that intended class names ARE present in the result; we
 * don't assert exact equality because incidental tokens (attribute names, identifiers, words in
 * comments, etc.) will also be picked up by design.
 *
 * @see https://tailwindcss.com/docs/detecting-classes-in-source-files
 */

const containsAll = (set: Set<string>, names: ReadonlyArray<string>) => {
  for (const name of names) {
    test.expect(set.has(name)).toBe(true)
  }
}

const containsNone = (set: Set<string>, names: ReadonlyArray<string>) => {
  for (const name of names) {
    test.expect(set.has(name)).toBe(false)
  }
}

test.describe(`${TailwindScanner.extractClassNames.name}`, () => {
  test.it("scans builder classes, conditional tokens and attributes", () => {
    const source = `h.div.class("flex", active && "text-blue-600").children(
      h.p.class("font-bold").children("Hello"),
      h.button.attrs({ class: "px-4", "data-class:opacity-50": "$saving" })
    )`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["flex", "text-blue-600", "font-bold", "px-4", "opacity-50"])
  })

  test.it("Basic HTML class attributes", () => {
    const source = `<div class="bg-red-500 text-white">Hello</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["bg-red-500", "text-white"])
  })

  test.it("Basic JSX className attributes", () => {
    const source = `<div className="flex items-center justify-between">Content</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["flex", "items-center", "justify-between"])
  })

  test.it("Single quotes", () => {
    const source = `<div class='bg-blue-500 hover:bg-blue-600'>Button</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["bg-blue-500", "hover:bg-blue-600"])
  })

  test.it("Template literals in JSX", () => {
    const source = `<div className={\`bg-\${color} text-lg\`}>Dynamic</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["text-lg"])
    containsNone(result, ["bg-"])
  })

  test.it("JSX with quoted strings", () => {
    const source = `<div className={"p-4 m-2"}>Static in braces</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["p-4", "m-2"])
  })

  test.it("Multi-line attributes", () => {
    const source = `<div
      className="
        grid
        grid-cols-3
        gap-4
      "
    >Grid</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["grid", "grid-cols-3", "gap-4"])
  })

  test.it("Whitespace variations around equals", () => {
    const cases: Array<readonly [string, string]> = [
      [`<div class="text-sm">Normal</div>`, "text-sm"],
      [`<div class ="text-md">Space before</div>`, "text-md"],
      [`<div class= "text-lg">Space after</div>`, "text-lg"],
      [`<div class = "text-xl">Spaces both</div>`, "text-xl"],
    ]

    for (const [source, expected] of cases) {
      const result = TailwindScanner.extractClassNames(source)

      test.expect(result.has(expected)).toBe(true)
    }
  })

  test.it("Arbitrary value classes", () => {
    const source = `<div className="w-[32px] bg-[#ff0000] text-[1.5rem]">Arbitrary</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["w-[32px]", "bg-[#ff0000]", "text-[1.5rem]"])
  })

  test.it("Fraction classes", () => {
    const source = `<div className="w-1/2 h-3/4">Fractions</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["w-1/2", "h-3/4"])
  })

  test.it("Complex Tailwind classes", () => {
    const source = `<div className="sm:w-1/2 md:w-1/3 lg:w-1/4 hover:bg-gray-100 focus:ring-2">Responsive</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["sm:w-1/2", "md:w-1/3", "lg:w-1/4", "hover:bg-gray-100", "focus:ring-2"])
  })

  test.it("Negative utilities", () => {
    const source = `<div class="-mt-4 -inset-x-2">Negative</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["-mt-4", "-inset-x-2"])
  })

  test.it("Important prefix and suffix", () => {
    const source = `<div class="!flex bg-red-500! [color:red]!">Important</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["!flex", "bg-red-500!", "[color:red]!"])
  })

  test.it("Child variants * and **", () => {
    const source = `<div class="*:flex **:underline">Children</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["*:flex", "**:underline"])
  })

  test.it("Arbitrary variants with selectors", () => {
    const source = `<div class="[&>div]:flex [&[data-state=open]]:hidden">Arbitrary variants</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["[&>div]:flex", "[&[data-state=open]]:hidden"])
  })

  test.it("Container queries with @", () => {
    const source = `<div class="@container @lg:flex @max-md:hidden">Container</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["@container", "@lg:flex", "@max-md:hidden"])
  })

  test.it("Modifiers with /", () => {
    const source = `<div class="bg-red-500/20 bg-red-500/[20%] bg-red-500/(--opacity)">Modifiers</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["bg-red-500/20", "bg-red-500/[20%]", "bg-red-500/(--opacity)"])
  })

  test.it("CSS variable arbitrary values", () => {
    const source = `<div class="bg-(--my-color) text-(--text,red,blue)">Vars</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["bg-(--my-color)", "text-(--text,red,blue)"])
  })

  test.it("Empty class attributes", () => {
    const source = `<div class="" className=''>Empty</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsNone(result, [""])
  })

  test.it("Classes with special characters", () => {
    const source = `<div className="group-hover:text-blue-500 peer-focus:ring-2">Special chars</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["group-hover:text-blue-500", "peer-focus:ring-2"])
  })

  test.it("Classes inside HTML comments are extracted (v4 plain-text scan)", () => {
    const source = `
      <!-- <div class="commented-out">Should still be scanned</div> -->
      <div class="real-class">Should match</div>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["commented-out", "real-class"])
  })

  test.it("Classes inside JS string literals are extracted (v4 plain-text scan)", () => {
    const source = `
      const message = "This class='fake-class' should be picked up";
      <div class="real-class">Real element</div>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["fake-class", "real-class"])
  })

  test.it("Conditional JSX expressions are scanned", () => {
    const source = `
      <div className={condition ? "conditional-class" : "other-class"}>Conditional</div>
      <div className={\`template-\${variable}\`}>Template</div>
      <div className={getClasses()}>Function call</div>
      <div className="static-class">Static</div>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["conditional-class", "other-class", "static-class"])
    containsNone(result, ["template-"])
  })

  test.it("Vue.js bindings are scanned as plain text", () => {
    const source = `
      <div :class="{ 'active': isActive }">Vue object</div>
      <div :class="['base', condition && 'active']">Vue array</div>
      <div class="static-vue-class">Static Vue</div>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["active", "base", "static-vue-class"])
  })

  test.it("Svelte directives are scanned as plain text", () => {
    const source = `
      <div class:active={condition}>Svelte directive</div>
      <div class="static-svelte-class">Static Svelte</div>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["static-svelte-class"])
  })

  test.it("Escaped quotes inside arbitrary values", () => {
    const source = `<div class="text-sm before:content-['Hello']">Escaped quotes</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["text-sm", "before:content-['Hello']"])
  })

  test.it("Component names with dots", () => {
    const source = `<Toast.Toast class="toast toast-top toast-center fixed top-8 z-10">Content</Toast.Toast>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["toast", "toast-top", "toast-center", "fixed", "top-8", "z-10"])
  })

  test.it("Complex component names and attributes", () => {
    const source = `
      <My.Component.Name className="flex items-center">Content</My.Component.Name>
      <Component-with-dashes class="bg-red-500">Content</Component-with-dashes>
      <Component123 className="text-lg">Content</Component123>
      <namespace:element class="border-2">XML style</namespace:element>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["flex", "items-center", "bg-red-500", "text-lg", "border-2"])
  })

  test.it("Conditional JSX with Toast component", () => {
    const source = `{toastParam !== undefined && (
          <Toast.Toast class="toast toast-top toast-center fixed top-8 z-10">
            <div class="alert alert-success">
              <span>
                {toastParam}
              </span>
            </div>
          </Toast.Toast>
        )}`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, [
      "toast",
      "toast-top",
      "toast-center",
      "fixed",
      "top-8",
      "z-10",
      "alert",
      "alert-success",
    ])
  })

  test.it("Template literals with expressions", () => {
    const source = `<div class={\`toast \${props.class ?? ""}\`}>Content</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["toast"])
  })

  test.it("Handles class after JSX arrow-function attributes", () => {
    const source = `
      <button
        id="mic-btn"
        type="button"
        data-on:click={(e) => {
          if (!e.signals.listening) {
            e.window?.["__startListening"]()
            e.signals.listening = true
          }
        }}
        class="btn btn-outline"
        data-attr:class="$listening ? 'hidden' : 'btn btn-outline'"
      >
        Start listening
      </button>
    `
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["btn", "btn-outline"])
  })

  test.it("data-class: extracts the utility part of the attribute name", () => {
    const source = `<div data-class:underline="$active">Link</div>`
    const result = TailwindScanner.extractClassNames(source)

    test.expect(result.has("underline")).toBe(true)
  })

  test.it("data-class: extracts multiple utilities from separate attributes", () => {
    const source = `<div data-class:underline="$active" data-class:font-bold="$important">Text</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["underline", "font-bold"])
  })

  test.it("data-class: handles modifier prefixes", () => {
    const source = `<div data-class:hover:text-blue-500="$hovered">Hover me</div>`
    const result = TailwindScanner.extractClassNames(source)

    test.expect(result.has("hover:text-blue-500")).toBe(true)
  })

  test.it("data-class: handles arbitrary values", () => {
    const source = `<div data-class:w-[200px]="$wide">Wide</div>`
    const result = TailwindScanner.extractClassNames(source)

    test.expect(result.has("w-[200px]")).toBe(true)
  })

  test.it("data-class: combined with regular class attribute", () => {
    const source = `<div class="flex items-center" data-class:hidden="$isHidden">Content</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, ["flex", "items-center", "hidden"])
  })

  test.it("Named group/peer designators on variants", () => {
    const source = `<div class="group-hover/carousel:text-blue-500 peer-focus/form:ring-2 group-data-[x]/sidebar:hidden">Named groups</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsAll(result, [
      "group-hover/carousel:text-blue-500",
      "peer-focus/form:ring-2",
      "group-data-[x]/sidebar:hidden",
    ])
  })

  test.it("Template-literal interpolation invalidates surrounding bracket content", () => {
    const source = `<div class={\`bg-[\${color}]\`}>Bad</div>`
    const result = TailwindScanner.extractClassNames(source)

    containsNone(result, ["bg-[${color}]"])
  })
})

test.describe(`${TailwindScanner.scan.name}`, () => {
  const directories: Array<string> = []
  const makeDirectory = (files: Record<string, string>) => {
    const directory = NFs.mkdtempSync(NPath.join(NOs.tmpdir(), "effect-start-"))
    directories.push(directory)
    for (const [path, content] of Object.entries(files)) {
      NFs.mkdirSync(NPath.dirname(NPath.join(directory, path)), { recursive: true })
      NFs.writeFileSync(NPath.join(directory, path), content)
    }
    return directory
  }

  test.afterAll(() => {
    for (const directory of directories) NFs.rmSync(directory, { recursive: true, force: true })
  })

  test.it("walks directories for files matching the pattern", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "page.tsx": `<div class="flex p-4" />`,
        "nested/card.html": `<div class="rounded-lg"></div>`,
        "notes.txt": `mt-8`,
      })
      const result = yield* TailwindScanner.scan([directory])

      containsAll(result, ["flex", "p-4", "rounded-lg"])
      containsNone(result, ["mt-8"])
    }).pipe(Effect.runPromise),
  )

  test.it("skips node_modules and paths ignored by .gitignore", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        ".gitignore": "dist/\n",
        "page.tsx": `<div class="flex" />`,
        "dist/page.js": `"underline"`,
        "node_modules/pkg/index.js": `"italic"`,
      })
      const result = yield* TailwindScanner.scan([directory])

      containsAll(result, ["flex"])
      containsNone(result, ["underline", "italic"])
    }).pipe(Effect.runPromise),
  )

  test.it("scans files listed directly regardless of the pattern", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "page.tsx": `<div class="flex" />`,
        "notes.txt": `mt-8`,
      })
      const result = yield* TailwindScanner.scan([NPath.join(directory, "notes.txt")])

      containsAll(result, ["mt-8"])
      containsNone(result, ["flex"])
    }).pipe(Effect.runPromise),
  )

  test.it("limits the scan to the given sources", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "admin/page.tsx": `<div class="flex" />`,
        "site/page.tsx": `<div class="grid" />`,
      })
      const result = yield* TailwindScanner.scan([NPath.join(directory, "admin")])

      containsAll(result, ["flex"])
      containsNone(result, ["grid"])
    }).pipe(Effect.runPromise),
  )

  test.it("uses a custom pattern", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "page.tsx": `<div class="flex" />`,
        "post.md": `mt-8`,
      })
      const result = yield* TailwindScanner.scan([directory], /\.md$/)

      containsAll(result, ["mt-8"])
      containsNone(result, ["flex"])
    }).pipe(Effect.runPromise),
  )

  test.it("reads a file again after it changes", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({ "page.tsx": `<div class="flex" />` })
      const first = yield* TailwindScanner.scan([directory])
      NFs.writeFileSync(NPath.join(directory, "page.tsx"), `<div class="inline-grid" />`)
      const second = yield* TailwindScanner.scan([directory])

      containsAll(first, ["flex"])
      containsAll(second, ["inline-grid"])
      containsNone(second, ["flex"])
    }).pipe(Effect.runPromise),
  )

  test.it("drops candidates of deleted files", () =>
    Effect.gen(function* () {
      const directory = makeDirectory({
        "page.tsx": `<div class="flex" />`,
        "card.tsx": `<div class="grid" />`,
      })
      yield* TailwindScanner.scan([directory])
      NFs.rmSync(NPath.join(directory, "card.tsx"))
      const result = yield* TailwindScanner.scan([directory])

      containsAll(result, ["flex"])
      containsNone(result, ["grid"])
    }).pipe(Effect.runPromise),
  )

  test.it("fails when a source does not exist", () =>
    Effect.gen(function* () {
      const missing = NPath.join(makeDirectory({}), "missing")
      const error = yield* Effect.flip(TailwindScanner.scan([missing]))

      test.expect(error).toBeInstanceOf(TailwindScanner.TailwindError)
      test.expect(error.reason).toBe("SourceNotFound")
      test.expect(error.path).toBe(missing)
    }).pipe(Effect.runPromise),
  )
})
