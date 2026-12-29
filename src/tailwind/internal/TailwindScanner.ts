import * as NFs from "node:fs"
import * as NFsPromises from "node:fs/promises"
import * as NPath from "node:path"
import * as Data from "effect/Data"
import * as Effect from "effect/Effect"
import * as IgnoreFile from "../../internal/IgnoreFile.ts"

export class TailwindError extends Data.TaggedError("TailwindError")<{
  reason: "SourceNotFound" | "FileSystem"
  path: string
  message: string
  cause?: unknown
}> {}

export const filesPattern = /\.(jsx?|tsx?|html|svelte|vue|astro)$/

interface CachedFile {
  mtimeMs: number
  size: number
  candidates: Set<string>
}

// Kept on globalThis so unchanged files are not read again after `bun --hot` re-evaluates modules.
const cacheKey = Symbol.for("effect-start/TailwindScanner")
const globals = globalThis as typeof globalThis & {
  [cacheKey]?: Map<string, CachedFile>
}
const cache = (globals[cacheKey] ??= new Map())

const fileSystemError = (path: string) => (cause: unknown) =>
  new TailwindError({
    reason: "FileSystem",
    path,
    message: `Could not read Tailwind source: ${path}`,
    cause,
  })

const stat = (path: string) =>
  Effect.try({
    try: () => NFs.statSync(path, { throwIfNoEntry: false }),
    catch: fileSystemError(path),
  })

/**
 * Directories are walked honoring `.gitignore` and skipping `node_modules`, keeping files that
 * match `pattern`. Files listed directly are always scanned. A file is read again only when its
 * size or modification time changes.
 */
export function scan(
  sources: ReadonlyArray<string>,
  pattern: RegExp = filesPattern,
): Effect.Effect<Set<string>, TailwindError> {
  return Effect.gen(function* () {
    const paths: Array<string> = []
    for (const source of sources) {
      const path = NPath.resolve(source)
      const sourceStat = yield* stat(path)
      if (!sourceStat) {
        return yield* new TailwindError({
          reason: "SourceNotFound",
          path,
          message: `Tailwind source does not exist: ${path}`,
        })
      }
      if (!sourceStat.isDirectory()) {
        paths.push(path)
        continue
      }
      yield* Effect.tryPromise({
        try: () =>
          IgnoreFile.walk(path, (item) => {
            if (item.entry.isDirectory()) {
              return item.entry.name === "node_modules" ? "pass" : undefined
            }
            if (pattern.test(item.path)) paths.push(item.path)
            return undefined
          }),
        catch: fileSystemError(path),
      })
    }

    const candidates = new Set<string>()
    for (const path of paths) {
      const fileStat = yield* stat(path)
      if (!fileStat?.isFile()) continue
      let file = cache.get(path)
      if (!file || file.mtimeMs !== fileStat.mtimeMs || file.size !== fileStat.size) {
        file = {
          mtimeMs: fileStat.mtimeMs,
          size: fileStat.size,
          candidates: extractClassNames(
            yield* Effect.tryPromise({
              try: () => NFsPromises.readFile(path, "utf8"),
              catch: fileSystemError(path),
            }),
          ),
        }
        cache.set(path, file)
      }
      for (const candidate of file.candidates) candidates.add(candidate)
    }
    return candidates
  })
}

/**
 * Extract Tailwind candidate class names from arbitrary source text.
 *
 * Mirrors Tailwind v4's plain-text scanning rules: the whole file is treated as text, tokens are
 * split on Tailwind's boundary characters, and any token shaped like a candidate is emitted. The
 * Tailwind compiler discards tokens that don't map to known utilities, so over-matching here is
 * expected.
 *
 * @see https://tailwindcss.com/docs/detecting-classes-in-source-files
 * @see https://github.com/tailwindlabs/tailwindcss/blob/main/crates/oxide/src/extractor/boundary.rs
 */
export function extractClassNames(source: string): Set<string> {
  const candidates = new Set<string>()
  const len = source.length
  let i = 0

  while (i < len) {
    if (!isBeforeBoundary(i === 0 ? "\0" : source[i - 1])) {
      i++
      continue
    }

    const token = readCandidate(source, i)

    if (token === null) {
      i++
      continue
    }

    const after = token.end >= len ? "\0" : source[token.end]
    if (!isAfterBoundary(after)) {
      i = token.end
      continue
    }

    candidates.add(token.value)

    // Datastar convention: data-class:<utility>="..." conditionally applies <utility>.
    if (token.value.startsWith("data-class:")) {
      const inner = token.value.slice("data-class:".length)
      if (inner.length > 0) candidates.add(inner)
    }

    i = token.end
  }

  return candidates
}

const BOUNDARY_COMMON = new Set([" ", "\t", "\n", "\r", "\f", '"', "'", "`", "\0"])
const BOUNDARY_BEFORE_ONLY = new Set([".", "}", ">"])
const BOUNDARY_AFTER_ONLY = new Set(["]", "{", "=", "\\", "<"])

function isBeforeBoundary(ch: string): boolean {
  return BOUNDARY_COMMON.has(ch) || BOUNDARY_BEFORE_ONLY.has(ch)
}

function isAfterBoundary(ch: string): boolean {
  return BOUNDARY_COMMON.has(ch) || BOUNDARY_AFTER_ONLY.has(ch)
}

function isLower(ch: string): boolean {
  return ch >= "a" && ch <= "z"
}

function isAlpha(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")
}

function isAlphaNum(ch: string): boolean {
  return isAlpha(ch) || (ch >= "0" && ch <= "9")
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9"
}

interface ReadResult {
  value: string
  end: number
}

/**
 * Read a single Tailwind candidate starting at `start`. Returns null when the position cannot begin
 * a valid candidate. The returned `end` is the index one past the last consumed character.
 */
function readCandidate(source: string, start: number): ReadResult | null {
  const len = source.length
  let i = start

  // Optional leading "!" (legacy important).
  let importantPrefix = false
  if (source[i] === "!") {
    importantPrefix = true
    i++
    if (i >= len) return null
  }

  // Read variant chain: <variant>:<variant>:...:<utility>
  // Each variant ends in ":". A variant can be a name (with same shape as a
  // utility minus arbitrary value), an arbitrary "[...]" expression, or the
  // child selectors "*" / "**". Variants may carry a "/name" group/peer
  // designator (e.g. "group-data-[x]/carousel:") before the trailing ":".
  while (true) {
    const variantStart = i
    const variantEnd = readVariantOrUtility(source, i)
    if (variantEnd === null) {
      return i === start || (importantPrefix && i === start + 1) ? null : null
    }
    let afterEnd = variantEnd
    if (source[afterEnd] === "/") {
      const modEnd = readModifier(source, afterEnd + 1)
      if (modEnd !== null && source[modEnd] === ":") {
        afterEnd = modEnd
      }
    }
    if (source[afterEnd] === ":") {
      i = afterEnd + 1
      if (i >= len) return null
      continue
    }
    i = variantEnd
    // Re-check: a variant that's just "*"/"**" without ":" is not a utility.
    if (variantStart === start && !importantPrefix) {
      const head = source[start]
      if (head === "*") return null
    }
    break
  }

  if (source[i] === "/") {
    const modEnd = readModifier(source, i + 1)
    if (modEnd !== null) i = modEnd
  }

  // Optional trailing "!" (modern important). Cannot combine with leading "!".
  if (!importantPrefix && source[i] === "!") {
    i++
  }

  if (i === start || (importantPrefix && i === start + 1)) return null

  return { value: source.slice(start, i), end: i }
}

/**
 * Read either a variant or a utility body starting at `i`. Returns the end index, or null if
 * nothing valid was consumed. The caller decides whether the next char (":") promotes this to a
 * variant.
 */
function readVariantOrUtility(source: string, start: number): number | null {
  const len = source.length
  let i = start
  if (i >= len) return null
  const head = source[i]

  if (head === "[") {
    const end = skipBracketed(source, i, "[", "]")
    return end === null ? null : end
  }

  if (head === "*") {
    i++
    if (source[i] === "*") i++
    return i
  }

  // "@" container queries (e.g. @container, @lg, @max-md)
  if (head === "@") {
    i++
    return readNameBody(source, i)
  }

  if (head === "-") {
    if (!source[i + 1] || !isLower(source[i + 1])) return null
    i++
    return readNameBody(source, i)
  }

  if (!isLower(head)) return null
  return readNameBody(source, i)
}

function readNameBody(source: string, start: number): number {
  const len = source.length
  let i = start

  while (i < len) {
    const ch = source[i]
    if (isAlphaNum(ch) || ch === "_") {
      i++
      continue
    }
    if (ch === "-") {
      const next = source[i + 1]
      if (next === undefined) break
      if (isAlphaNum(next) || next === "-" || next === "[" || next === "(") {
        i++
        continue
      }
      break
    }
    if (ch === ".") {
      const prev = source[i - 1]
      const next = source[i + 1]
      if (isDigit(prev) && isDigit(next)) {
        i++
        continue
      }
      break
    }
    if (ch === "%") {
      const prev = source[i - 1]
      if (isDigit(prev)) {
        i++
      }
      break
    }
    if (ch === "[") {
      const end = skipBracketed(source, i, "[", "]")
      if (end === null) break
      i = end
      continue
    }
    if (ch === "(" && source[i - 1] === "-") {
      const end = skipBracketed(source, i, "(", ")")
      if (end === null) break
      i = end
      continue
    }
    break
  }

  while (i > start) {
    const last = source[i - 1]
    if (last === "-" || last === "_" || last === ".") {
      i--
      continue
    }
    break
  }

  return i
}

/**
 * Consume a bracketed run starting at `start` (which must be `open`). Tracks nested brackets
 * (mixing of "[]" and "()" both supported via stack). Returns the index one past the matching
 * close, or null if unmatched / contains a disallowed boundary char (raw whitespace breaks the
 * candidate; Tailwind uses "_" as the in-bracket space).
 */
function skipBracketed(source: string, start: number, open: string, close: string): number | null {
  const len = source.length
  if (source[start] !== open) return null
  const stack: Array<string> = [close]
  let i = start + 1
  while (i < len) {
    const ch = source[i]
    if (ch === "[") {
      stack.push("]")
      i++
      continue
    }
    if (ch === "(") {
      stack.push(")")
      i++
      continue
    }
    if (ch === "]" || ch === ")") {
      const expected = stack[stack.length - 1]
      if (ch !== expected) return null
      stack.pop()
      i++
      if (stack.length === 0) return i
      continue
    }
    // Raw whitespace, "$", "`", "{", "}" break a candidate. Tailwind v4 uses
    // "_" as the in-bracket space placeholder, and template-literal "${...}"
    // interpolation invalidates the surrounding arbitrary value.
    if (
      ch === " " ||
      ch === "\t" ||
      ch === "\n" ||
      ch === "\r" ||
      ch === "\f" ||
      ch === "$" ||
      ch === "`" ||
      ch === "{" ||
      ch === "}"
    ) {
      return null
    }
    i++
  }
  return null
}

/**
 * Read a "/modifier" body. The modifier can be a name (alnum/_/-) optionally ending with "%", an
 * arbitrary "[...]", or a CSS variable "(...)". Returns the end index (one past the modifier) or
 * null if empty.
 */
function readModifier(source: string, start: number): number | null {
  const len = source.length
  if (start >= len) return null
  const head = source[start]
  if (head === "[") return skipBracketed(source, start, "[", "]")
  if (head === "(") return skipBracketed(source, start, "(", ")")

  let i = start
  while (i < len) {
    const ch = source[i]
    if (isAlphaNum(ch) || ch === "_" || ch === "-" || ch === ".") {
      i++
      continue
    }
    if (ch === "%") {
      i++
      break
    }
    break
  }
  return i === start ? null : i
}
