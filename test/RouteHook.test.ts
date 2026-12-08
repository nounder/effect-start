import * as test from "bun:test"
import { Effect } from "effect"
import * as Route from "effect-start/Route"

test.it("passes bindings", () => {
  const headers = {
    origin: "nounder.org",
  }
  const filterResult = {
    context: {
      headers,
    },
  }

  const routes = Route.make(
    Route.filter(() => Effect.succeed(filterResult)),
    Route.text((context) => {
      test.expectTypeOf(context).toExtend<typeof filterResult.context>()

      return Effect.succeed(`Origin: ${context.headers.origin}`)
    }),
  )

  test
    .expectTypeOf(routes)
    .toExtend<
      Route.RouteSet<
        unknown,
        typeof filterResult.context,
        {},
        [
          Route.Route<{}, typeof filterResult.context, unknown>,
          Route.Route<{ format: "text" }, {}, string>,
        ]
      >
    >()

  test.expect(Route.items(routes)).toHaveLength(2)
})
