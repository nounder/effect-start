import * as NPath from "node:path"
import type { BunPlugin } from "bun"
import * as Effect from "effect/Effect"
import * as BunProjectRoot from "../bun/internal/BunProjectRoot.ts"
import * as TailwindScanner from "./internal/TailwindScanner.ts"

/**
 * Bun plugin that compiles stylesheets importing `tailwindcss` with the official `tailwindcss`
 * package, which has to be installed separately.
 */
export const make = (opts?: {
  /**
   * Directory scanned for class names when the stylesheet has no `source(...)`. Defaults to the
   * nearest directory with a `package.json`, starting from the stylesheet.
   */
  dir?: string

  // Pattern to match component and HTML files for class name extraction.
  filesPattern?: RegExp

  // Pattern to match CSS files that import Tailwind.
  cssPattern?: RegExp

  target?: "browser" | "bun" | "node"
}): BunPlugin => {
  const filesPattern = opts?.filesPattern ?? TailwindScanner.filesPattern

  return {
    name: "Tailwind.css plugin",
    target: opts?.target ?? "browser",
    async setup(builder) {
      const importAncestors = new Map<string, Set<string>>()
      const importDescendants = new Map<string, Set<string>>()

      // Intercepting bare specifiers breaks HTML bundles served by Bun 1.3.
      // @see https://github.com/oven-sh/bun/issues/20877
      builder.onResolve(
        {
          filter: /^[./]/,
        },
        (args) => {
          let fullPath: string
          try {
            fullPath = Bun.resolveSync(args.path, args.resolveDir)
          } catch {
            return undefined
          }
          const importer = args.importer

          if (fullPath.includes("/node_modules/")) {
            return undefined
          }

          {
            if (!importAncestors.has(fullPath)) {
              importAncestors.set(fullPath, new Set())
            }

            if (!importDescendants.has(fullPath)) {
              importDescendants.set(fullPath, new Set())
            }

            if (!importAncestors.has(importer)) {
              importAncestors.set(args.importer, new Set())
            }

            if (!importDescendants.has(importer)) {
              importDescendants.set(importer, new Set())
            }
          }

          importAncestors.get(fullPath)!.add(importer)
          importDescendants.get(importer)!.add(fullPath)

          return undefined
        },
      )

      builder.onLoad(
        {
          filter: opts?.cssPattern ?? /\.css$/,
        },
        async (args) => {
          const source = await Bun.file(args.path).text()

          if (!hasCssImport(source, "tailwindcss")) {
            return undefined
          }

          // Loaded lazily so this module can be imported without `tailwindcss` installed.
          const Compile = await import("./compile.ts")
          const compiler = await Compile.compile(source, {
            base: NPath.dirname(args.path),
            onDependency: () => {},
          })

          // wait for other files to be loaded so the import graph is complete
          await args.defer()

          // Walk the import graph: scan every module transitively imported by this CSS
          // entrypoint's importers.
          const sources: Array<string> = []
          const pendingModules = [...(importAncestors.get(args.path) ?? [])]
          const visitedModules = new Set<string>()

          while (pendingModules.length > 0) {
            const currentPath = pendingModules.shift()!

            if (visitedModules.has(currentPath)) continue

            importDescendants.get(currentPath)?.forEach((moduleImport) => {
              if (filesPattern.test(moduleImport)) sources.push(moduleImport)
              pendingModules.push(moduleImport)
            })

            visitedModules.add(currentPath)
          }

          // - `@import "tailwindcss" source("...")` → `compiler.root`
          // - `@source "..."` directives → `compiler.sources`
          // When `source(...)` is omitted, default to `dir` or the project root. Only
          // `source(none)` opts out and relies solely on the module graph.
          const defaultRoot =
            compiler.root === null
              ? (opts?.dir ?? (await BunProjectRoot.find(NPath.dirname(args.path))))
              : undefined
          if (defaultRoot) sources.push(defaultRoot)
          if (compiler.root && compiler.root !== "none") sources.push(compiler.root.base)
          for (const s of compiler.sources) {
            if (!s.negated) sources.push(s.base)
          }

          const candidates = await Effect.runPromise(TailwindScanner.scan(sources, filesPattern))

          return {
            contents: compiler.build([...candidates]),
            loader: "css",
          }
        },
      )
    },
  }
}

const CSS_IMPORT_REGEX = /@import\s+(?:url\()?["']?([^"')]+)["']?\)?\s*[^;]*;/

function hasCssImport(css: string, specifier?: string): boolean {
  const [, importPath] = css.match(CSS_IMPORT_REGEX) ?? []

  if (!importPath) return false

  return specifier === undefined || importPath.includes(specifier)
}
