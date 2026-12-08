import * as Effect from "effect/Effect"
import type * as FileSystem from "effect/FileSystem"
import * as HttpRouter from "effect/http/HttpRouter"
import type * as HttpServerError from "effect/http/HttpServerError"
import * as HttpServerRequest from "effect/http/HttpServerRequest"
import type * as Multipart from "effect/http/Multipart"
import type * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import type * as Scope from "effect/Scope"
import type * as Types from "effect/Types"
import * as Entity from "../Entity.ts"
import * as Route from "../Route.ts"
import * as RouteHook from "./RouteHook.ts"
import * as RouteMount from "./RouteMount.ts"

type SchemaOrFields = Schema.Constraint | Schema.Struct.Fields

function toSchema<I = unknown>(
  input: SchemaOrFields,
): Schema.ConstraintCodec<unknown, I, unknown, unknown> {
  return (
    Schema.isSchema(input) ? input : Schema.Struct(input as Schema.Struct.Fields)
  ) as Schema.ConstraintCodec<unknown, I, unknown, unknown>
}

function makeSchemaFilter(
  binding: "headers" | "cookies" | "searchParams" | "pathParams" | "body",
  decode: Effect.Effect<unknown, unknown, unknown>,
) {
  return RouteHook.filter((ctx: Partial<Record<typeof binding, object>>) =>
    Effect.map(decode, (parsed) => ({
      context: { [binding]: { ...ctx[binding], ...(parsed as object) } },
    })),
  )
}

export function schemaHeaders<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { headers: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaHeaders<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { headers: A },
      unknown,
      Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaHeaders(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "headers",
    HttpServerRequest.schemaHeaders(
      toSchema<Parameters<typeof HttpServerRequest.schemaHeaders>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaCookies<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { cookies: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaCookies<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { cookies: A },
      unknown,
      Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaCookies(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "cookies",
    HttpServerRequest.schemaCookies(
      toSchema<Parameters<typeof HttpServerRequest.schemaCookies>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaSearchParams<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { searchParams: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpServerRequest.ParsedSearchParams
    >,
  ]
>
export function schemaSearchParams<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { searchParams: A },
      unknown,
      Schema.SchemaError,
      R | HttpServerRequest.ParsedSearchParams
    >,
  ]
>
export function schemaSearchParams(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "searchParams",
    HttpServerRequest.schemaSearchParams(
      toSchema<Parameters<typeof HttpServerRequest.schemaSearchParams>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaPathParams<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { pathParams: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpRouter.RouteContext
    >,
  ]
>
export function schemaPathParams<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<{}, { pathParams: A }, unknown, Schema.SchemaError, R | HttpRouter.RouteContext>,
  ]
>
export function schemaPathParams(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "pathParams",
    HttpRouter.schemaPathParams(
      toSchema<Parameters<typeof HttpRouter.schemaPathParams>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaBodyJson<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      HttpServerError.HttpServerError | Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaBodyJson<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: A },
      unknown,
      HttpServerError.HttpServerError | Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaBodyJson(fields: SchemaOrFields) {
  return makeSchemaFilter("body", HttpServerRequest.schemaBodyJson(toSchema(fields)))
}

export function schemaBodyUrlParams<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      HttpServerError.HttpServerError | Schema.SchemaError,
      Schema.Struct.DecodingServices<F> | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaBodyUrlParams<A, R>(
  fields: Schema.ConstraintDecoder<A, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: A },
      unknown,
      HttpServerError.HttpServerError | Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest
    >,
  ]
>
export function schemaBodyUrlParams(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "body",
    HttpServerRequest.schemaBodyUrlParams(
      toSchema<Parameters<typeof HttpServerRequest.schemaBodyUrlParams>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaBodyMultipart<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      Multipart.MultipartError | Schema.SchemaError,
      | Schema.Struct.DecodingServices<F>
      | HttpServerRequest.HttpServerRequest
      | Scope.Scope
      | FileSystem.FileSystem
      | Path.Path
    >,
  ]
>
export function schemaBodyMultipart<
  A,
  I extends Partial<Record<string, ReadonlyArray<Multipart.PersistedFile | string> | string>>,
  R,
>(
  fields: Schema.ConstraintCodec<A, I, R, unknown>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: A },
      unknown,
      Multipart.MultipartError | Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest | Scope.Scope | FileSystem.FileSystem | Path.Path
    >,
  ]
>
export function schemaBodyMultipart(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "body",
    HttpServerRequest.schemaBodyMultipart(
      toSchema<Parameters<typeof HttpServerRequest.schemaBodyMultipart>[0]["Encoded"]>(fields),
    ),
  )
}

export function schemaBodyForm<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: Types.Simplify<Schema.Struct.Type<F>> },
      unknown,
      HttpServerError.HttpServerError | Multipart.MultipartError | Schema.SchemaError,
      | Schema.Struct.DecodingServices<F>
      | HttpServerRequest.HttpServerRequest
      | Scope.Scope
      | FileSystem.FileSystem
      | Path.Path
    >,
  ]
>
export function schemaBodyForm<
  A,
  I extends Partial<Record<string, ReadonlyArray<Multipart.PersistedFile | string> | string>>,
  R,
>(
  fields: Schema.ConstraintCodec<A, I, R, unknown>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      { body: A },
      unknown,
      HttpServerError.HttpServerError | Multipart.MultipartError | Schema.SchemaError,
      R | HttpServerRequest.HttpServerRequest | Scope.Scope | FileSystem.FileSystem | Path.Path
    >,
  ]
>
export function schemaBodyForm(fields: SchemaOrFields) {
  return makeSchemaFilter(
    "body",
    HttpServerRequest.schemaBodyForm(
      toSchema<Parameters<typeof HttpServerRequest.schemaBodyForm>[0]["Encoded"]>(fields),
    ),
  )
}

/**
 * Intercepts typed errors from downstream handlers, encodes them through the schema, and returns a
 * JSON response with the given status code.
 *
 * Without `schemaError`, handler errors fall through to global catch during execution of request.
 * `schemaError` short circuts error handling by return an error response immedietly.
 *
 * TODO: store the errors in runtime to enable generating OpenAPI and other goodies.
 */
export function schemaError<A, I, R>(
  schema: Schema.Schema<A> & Schema.ConstraintEncoder<I, R> & { readonly status: number },
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<D, SB, [...P, Route.Route<{}, {}, unknown, never, R>]>
export function schemaError<A, I, R>(
  schema: Schema.Schema<A> & Schema.ConstraintEncoder<I, R>,
  options: { readonly status: number },
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<D, SB, [...P, Route.Route<{}, {}, unknown, never, R>]>
export function schemaError<A, I, R>(
  schema: Schema.Schema<A> & Schema.ConstraintEncoder<I, R> & { readonly status?: number },
  options?: { readonly status: number },
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<D, SB, [...P, Route.Route<{}, {}, unknown, never, R>]> {
  const status = options?.status ?? schema.status
  if (typeof status !== "number") {
    throw new Error(
      "schemaError: status is required either via options or as a static property on the schema",
    )
  }
  const encode = Schema.encodeEffect(schema)
  const is = Schema.is(schema)
  return function <D, SB, P extends Route.Route.Tuple>(
    self: Route.RouteSet<D, SB, P>,
  ): Route.RouteSet<D, SB, [...P, Route.Route<{}, {}, unknown, never, R>]> {
    const route = RouteMount.fromHandler<{}, {}, unknown, never, R>((_context, next) =>
      Entity.resolve(next).pipe(
        Effect.catchIf(is, (error) =>
          Effect.map(Effect.orDie(encode(error)), (encoded) => Entity.make(encoded, { status })),
        ),
      ),
    )

    const items: [...P, Route.Route<{}, {}, unknown, never, R>] = [...Route.items(self), route]

    return Route.set(items, Route.descriptor(self))
  }
}

export function schemaSuccess<F extends Schema.Struct.Fields>(
  fields: F,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<
  D,
  SB,
  [
    ...P,
    Route.Route<
      {},
      {},
      Types.Simplify<Schema.Struct.Encoded<F>>,
      Schema.SchemaError,
      Schema.Struct.EncodingServices<F>
    >,
  ]
>
export function schemaSuccess<A, I, R>(
  schema: Schema.Schema<A> & Schema.ConstraintEncoder<I, R>,
): <D, SB, P extends Route.Route.Tuple>(
  self: Route.RouteSet<D, SB, P>,
) => Route.RouteSet<D, SB, [...P, Route.Route<{}, {}, I, Schema.SchemaError, R>]>
export function schemaSuccess(schema: SchemaOrFields): unknown {
  const s = toSchema(schema)
  const encode = Schema.encodeUnknownEffect(s)
  return function (self: Route.RouteSet<unknown, unknown, Route.Route.Tuple>) {
    const route = RouteMount.fromHandler((_context: unknown, next: Entity.Entity<unknown>) =>
      Effect.flatMap(Entity.resolve(next), (entity) =>
        Effect.map(encode(entity.body), (encoded) =>
          Entity.make(encoded, {
            status: entity.status,
            headers: entity.headers,
            url: entity.url,
          }),
        ),
      ),
    )

    const items = [...Route.items(self), route]

    return Route.set(items, Route.descriptor(self))
  }
}
