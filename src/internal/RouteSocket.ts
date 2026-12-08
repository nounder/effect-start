import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import * as HttpServerRequest from "effect/http/HttpServerRequest"
import type * as Scope from "effect/Scope"
import * as Socket from "effect/socket/Socket"
import * as Entity from "../Entity.ts"
import type * as Route from "../Route.ts"
import * as RouteMount from "./RouteMount.ts"
import type * as Values from "./Values.ts"

export const HandlerScope = Context.Reference<Scope.Scope | undefined>(
  "effect-start/RouteSocket/HandlerScope",
  { defaultValue: () => undefined },
)

type YieldError<T> = T extends Effect.Effect<unknown, infer E, unknown> ? E : never
type YieldContext<T> = T extends Effect.Effect<unknown, unknown, infer R> ? R : never

type WsContext<N> = Values.Simplify<RouteMount.Given<N> & { protocol: "ws"; socket: Socket.Socket }>

type WsRoute<E, R> = Route.Route<
  { protocol: "ws" },
  {},
  void,
  E,
  Exclude<R, Scope.Scope> | HttpServerRequest.HttpServerRequest
>

export function ws<Y extends Effect.Effect<unknown, unknown, unknown>, N = unknown>(
  handler: (context: WsContext<N>) => Generator<Y, void, unknown>,
): Route.RouteSet<N, {}, {}, [WsRoute<YieldError<Y>, YieldContext<Y>>]>
export function ws<E = never, R = never, N = unknown>(
  handler: (context: WsContext<N>) => Effect.Effect<void, E, R | Scope.Scope>,
): Route.RouteSet<N, {}, {}, [WsRoute<E, R>]>
export function ws<E = never, R = never, N = unknown>(
  handler: (
    context: WsContext<N>,
  ) =>
    | Effect.Effect<void, E, R | Scope.Scope>
    | Generator<Effect.Effect<unknown, E, R | Scope.Scope>, void, unknown>,
): Route.RouteSet<N, {}, {}, [WsRoute<E, R>]> {
  const handle = (context: WsContext<N>): Effect.Effect<void, E, R | Scope.Scope> => {
    const result = handler(context)
    const effect = Effect.isEffect(result)
      ? result
      : Effect.gen(function* () {
          return yield* result
        })
    return effect as Effect.Effect<void, E, R | Scope.Scope>
  }

  const route: WsRoute<E, R> = RouteMount.fromHandler(
    (context) =>
      Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest
        const socket = yield* request.upgrade
        const handlerScope = yield* HandlerScope
        const handlerEffect = handle({ ...context, socket } as unknown as WsContext<N>).pipe(
          Effect.catchIf(
            (error) =>
              Socket.isSocketError(error) &&
              error.reason._tag === "SocketCloseError" &&
              [1000, 1001, 1005, 1006].includes(error.reason.code),
            () => Effect.void,
          ),
          Effect.catchCause((cause) => Effect.logError(cause)),
        )
        yield* handlerScope === undefined
          ? handlerEffect
          : Effect.forkIn(handlerEffect, handlerScope).pipe(Effect.flatMap(Fiber.join))

        return Entity.make("", { status: 200 })
      }).pipe(
        Effect.catch((_) =>
          Effect.succeed(
            Entity.make("", {
              status: 426,
              headers: { upgrade: "websocket" },
            }),
          ),
        ),
      ) as unknown as Effect.Effect<
        Entity.Entity<void>,
        E,
        Exclude<R, Scope.Scope> | HttpServerRequest.HttpServerRequest
      >,
    { protocol: "ws" },
  )
  return route
}
