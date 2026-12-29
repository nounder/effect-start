import * as Effect from "effect/Effect"
import type * as Entity from "../Entity.ts"
import * as Route from "../Route.ts"
import * as RouteMount from "./RouteMount.ts"

type Result<A, E, R> = A | Effect.Effect<A, E, R>

export type Input<B, A, E, R> =
  | Result<A, E, R>
  | ((context: B) => Result<A, E, R> | Generator<Effect.Effect<unknown, E, R>, A, unknown>)

// An annotated context declares what the filter needs from the list it is placed in.
export function filter<BOut extends Record<string, unknown>, E = never, R = never, N = unknown>(
  filterHandler: Input<RouteMount.Given<N>, { context: BOut }, E, R>,
): Route.RouteSet<N, BOut, {}, [Route.Route<{}, BOut, unknown, E, R>]> {
  const normalized = normalize(filterHandler)

  return RouteMount.fromHandler<{}, BOut, unknown, E, R>(
    (context: BOut, next: Entity.Entity<unknown, never>) =>
      Effect.gen(function* () {
        const filterResult = yield* normalized(context as unknown as RouteMount.Given<N>)
        if (!filterResult) return yield* next
        const ref = yield* Route.RouteContext
        ref.context = { ...context, ...filterResult.context }
        return yield* next
      }),
  )
}

function isGenerator(value: unknown): value is Generator {
  return (
    typeof value === "object" &&
    value !== null &&
    Symbol.iterator in value &&
    typeof (value as Generator).next === "function"
  )
}

export function normalize<B, A extends object, E, R>(
  handler: Input<B, A, E, R>,
): (context: B) => Effect.Effect<A, E, R> {
  return (context) => {
    const result = typeof handler === "function" ? handler(context) : handler
    if (Effect.isEffect(result)) return result as Effect.Effect<A, E, R>
    if (isGenerator(result)) return Effect.gen(() => result) as Effect.Effect<A, E, R>
    return Effect.succeed(result as A)
  }
}
