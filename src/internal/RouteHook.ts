import * as Effect from "effect/Effect"
import type * as Entity from "../Entity.ts"
import * as Route from "../Route.ts"
import * as RouteMount from "./RouteMount.ts"

type FilterResult<BOut, E, R> = { context: BOut } | Effect.Effect<{ context: BOut }, E, R>

type FilterHandlerInput<BIn, BOut, E, R> =
  | FilterResult<BOut, E, R>
  | ((
      context: BIn,
    ) =>
      | FilterResult<BOut, E, R>
      | Generator<Effect.Effect<unknown, E, R>, { context: BOut }, unknown>)

// An annotated context declares what the filter needs from the list it is placed in.
export function filter<BOut extends Record<string, unknown>, E = never, R = never, N = unknown>(
  filterHandler: FilterHandlerInput<RouteMount.Given<N>, BOut, E, R>,
): Route.RouteSet<N, BOut, {}, [Route.Route<{}, BOut, unknown, E, R>]> {
  const normalized = normalizeFilterHandler(filterHandler)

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

function normalizeFilterHandler<BIn, BOut, E, R>(
  handler: FilterHandlerInput<BIn, BOut, E, R>,
): (context: BIn) => Effect.Effect<{ context: BOut }, E, R> {
  if (typeof handler === "function") {
    return (context: BIn): Effect.Effect<{ context: BOut }, E, R> => {
      const result = handler(context)

      if (Effect.isEffect(result)) {
        return result as Effect.Effect<{ context: BOut }, E, R>
      }

      if (isGenerator(result)) {
        return Effect.gen(function* () {
          return yield* result
        }) as Effect.Effect<{ context: BOut }, E, R>
      }

      return Effect.succeed(result)
    }
  }

  if (Effect.isEffect(handler)) {
    return (_context) => handler as Effect.Effect<{ context: BOut }, E, R>
  }

  return (_context) => Effect.succeed(handler as { context: BOut })
}
