import * as NUrl from "node:url"
import * as Context from "effect/Context"
import * as Digest from "effect/crypto/Digest"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as BunProjectRoot from "../bun/internal/BunProjectRoot.ts"
import * as Development from "../Development.ts"
import * as Entity from "../Entity.ts"
import type * as PathPattern from "../internal/PathPattern.ts"
import * as Route from "../Route.ts"
import * as TailwindEngine from "./internal/TailwindEngine.ts"
import * as TailwindScanner from "./internal/TailwindScanner.ts"

export { TailwindError } from "./internal/TailwindScanner.ts"

export class Tailwind extends Context.Service<
  Tailwind,
  {
    // Carries a version query that changes with the stylesheet's content.
    readonly path: string
  }
>()("effect-start/Tailwind") {}

export interface Options extends TailwindEngine.Options {
  /**
   * Files and directories to scan. Defaults to the nearest directory with a `package.json`,
   * starting from the working directory.
   */
  readonly sources?: ReadonlyArray<string>
  readonly path?: PathPattern.PathPattern
}

/**
 * Sources are scanned once when the layer is built. When `Development` is available they are
 * scanned again on every stylesheet request.
 */
export function layer(
  options: Options = {},
): Layer.Layer<Tailwind | Route.Routes, TailwindScanner.TailwindError> {
  const path = options.path ?? "/_tailwind.css"

  return Layer.unwrap(
    Effect.gen(function* () {
      const engine = TailwindEngine.make(options)
      const digest = yield* Digest.Digest
      const sources = options.sources?.map((source) =>
        source.startsWith("file://") ? NUrl.fileURLToPath(source) : source,
      ) ?? [(yield* Effect.promise(() => BunProjectRoot.find(process.cwd()))) ?? process.cwd()]
      let css = ""
      let version = ""

      const refresh = Effect.gen(function* () {
        const generated = engine.generate(yield* TailwindScanner.scan(sources))
        if (generated === css) return
        css = generated
        version = (yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(css))).slice(
          0,
          12,
        )
      })
      yield* refresh

      return Layer.merge(
        Layer.succeed(
          Tailwind,
          Tailwind.of({
            get path() {
              return `${path}?v=${version}`
            },
          }),
        ),
        Route.layerMerge({
          [path]: Route.get(
            Route.handle(function* () {
              const request = yield* Route.Request
              const development = Option.isSome(yield* Development.option)
              if (development) yield* refresh

              return Entity.make(css, {
                headers: {
                  "content-type": "text/css; charset=utf-8",
                  // A URL without the current version must not be cached as if it were that version.
                  "cache-control":
                    !development && new URL(request.url).searchParams.get("v") === version
                      ? "public, max-age=31536000, immutable"
                      : "no-cache",
                },
              })
            }),
          ),
        }),
      )
    }),
  ).pipe(Layer.provide(Digest.layerWebCrypto))
}
