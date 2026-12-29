import * as Data from "effect/Data"
import * as Effect from "effect/Effect"
import * as Effectable from "effect/Effectable"
import * as Predicate from "effect/Predicate"
import * as Schema from "effect/Schema"
import * as SchemaIssue from "effect/SchemaIssue"
import * as Stream from "effect/Stream"
import * as Html from "./Html.ts"
import * as StreamExtra from "./internal/StreamExtra.ts"
import * as Values from "./internal/Values.ts"

export const TypeId = "~effect-start/Entity" as const

const textDecoder = new TextDecoder()
const textEncoder = new TextEncoder()

function isBinary(v: unknown): v is Uint8Array | ArrayBuffer {
  return v instanceof Uint8Array || v instanceof ArrayBuffer
}

class BlobReadError extends Data.TaggedError("BlobReadError")<{
  cause: unknown
}> {}

function readBlob(blob: Blob): Effect.Effect<Uint8Array, BlobReadError> {
  return Effect.tryPromise({
    try: () => blob.arrayBuffer().then((buffer) => new Uint8Array(buffer)),
    catch: (cause) => new BlobReadError({ cause }),
  })
}

/** Header keys are guaranteed to be lowercase. */
export type Headers = {
  // `set-cookie` is the only header that supports multiple values, per RFC 6265
  readonly "set-cookie"?: string | ReadonlyArray<string> | null
  readonly [header: string]: string | ReadonlyArray<string> | null | undefined
}

export interface Entity<T = unknown, E = never> extends Effect.Effect<Entity<T, E>, E> {
  readonly [TypeId]: typeof TypeId
  readonly body: T
  readonly headers: Headers
  /**
   * Accepts any valid URI, including URLs (http://, https://, file://), URNs (urn:isbn:...), S3
   * URIs (s3://bucket/key), and other schemes. While commonly called 'URL' in many APIs, this
   * property handles URIs,
   */
  readonly url: string | undefined
  readonly status: number | undefined
  readonly text: T extends string
    ? Effect.Effect<T, Schema.SchemaError | E>
    : Effect.Effect<string, Schema.SchemaError | E>
  readonly html: Effect.Effect<Html.TrustedHtml, Schema.SchemaError | E>
  readonly json: [T] extends [Effect.Effect<infer A, unknown, unknown>]
    ? Effect.Effect<
        A extends string | Uint8Array | ArrayBuffer ? unknown : A,
        Schema.SchemaError | E
      >
    : [T] extends [Stream.Stream<unknown, unknown, unknown>]
      ? Effect.Effect<unknown, Schema.SchemaError | E>
      : [T] extends [string | Uint8Array | ArrayBuffer]
        ? Effect.Effect<unknown, Schema.SchemaError | E>
        : [T] extends [Values.Json]
          ? Effect.Effect<T, Schema.SchemaError | E>
          : Effect.Effect<unknown, Schema.SchemaError | E>
  readonly schemaJson: <S extends Schema.ConstraintDecoder<unknown>>(
    schema: S,
  ) => Effect.Effect<S["Type"], Schema.SchemaError | E, S["DecodingServices"]>
  readonly bytes: Effect.Effect<Uint8Array, Schema.SchemaError | E>
  readonly stream: T extends Stream.Stream<infer A, infer E1, unknown>
    ? Stream.Stream<A, Schema.SchemaError | E | E1>
    : Stream.Stream<Uint8Array, Schema.SchemaError | E>
}

export interface Proto extends Effect.Effect<Entity, never> {
  readonly [TypeId]: typeof TypeId
}

function parseJson(s: string): Effect.Effect<unknown, Schema.SchemaError> {
  try {
    return Effect.succeed(JSON.parse(s))
  } catch {
    return Effect.fail(new Schema.SchemaError(new SchemaIssue.InvalidType(Schema.Unknown.ast, s)))
  }
}

// TODO: could we use Values module here? or move it to there?
function isDirectJson(value: unknown): value is Exclude<Values.Json, string> {
  return (
    value === null ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    Array.isArray(value) ||
    Values.isPlainObject(value)
  )
}

// Route handlers can stream strings (including rendered HTML) as well as bytes.
function byteChunks(stream: Stream.Stream<unknown, unknown, unknown>) {
  return Stream.map(stream as Stream.Stream<string | Uint8Array, unknown>, (chunk) =>
    typeof chunk === "string" ? textEncoder.encode(chunk) : chunk,
  )
}

function getText(
  self: Entity<unknown, unknown>,
): Effect.Effect<string, Schema.SchemaError | unknown> {
  const v = self.body
  if (StreamExtra.isStream(v)) {
    return Stream.mkString(Stream.decodeText(byteChunks(v)))
  }
  if (Effect.isEffect(v)) {
    return Effect.flatMap(
      v as Effect.Effect<unknown, unknown, never>,
      (inner): Effect.Effect<string, Schema.SchemaError | unknown> => {
        if (isEntity(inner)) {
          return inner.text
        }
        if (typeof inner === "string") {
          return Effect.succeed(inner)
        }
        if (isBinary(inner)) {
          return Effect.succeed(textDecoder.decode(inner))
        }
        return Effect.fail(mismatch(Schema.String, inner))
      },
    )
  }
  if (typeof v === "string") {
    return Effect.succeed(v)
  }
  if (isBinary(v)) {
    return Effect.succeed(textDecoder.decode(v))
  }
  if (v instanceof Blob) {
    return Effect.map(readBlob(v), (bytes) => textDecoder.decode(bytes))
  }
  return Effect.fail(mismatch(Schema.String, v))
}

// TODO: could we use getText here without noticable performance penelty? json is already a text.
// maybe text could use getBytes, tto osince we need to decode it.
function getJson(
  self: Entity<unknown, unknown>,
): Effect.Effect<unknown, Schema.SchemaError | unknown> {
  const v = self.body
  if (StreamExtra.isStream(v)) {
    return Effect.flatMap(getText(self), parseJson)
  }
  if (Effect.isEffect(v)) {
    return Effect.flatMap(
      v as Effect.Effect<unknown, unknown, never>,
      (inner): Effect.Effect<unknown, Schema.SchemaError | unknown> => {
        if (isEntity(inner)) {
          return inner.json
        }
        if (isDirectJson(inner)) {
          return Effect.succeed(inner)
        }
        if (typeof inner === "string") {
          return parseJson(inner)
        }
        if (isBinary(inner)) {
          return parseJson(textDecoder.decode(inner))
        }
        return Effect.fail(mismatch(Schema.Unknown, inner))
      },
    )
  }
  if (isDirectJson(v)) {
    return Effect.succeed(v)
  }
  if (typeof v === "string") {
    return parseJson(v)
  }
  if (isBinary(v)) {
    return parseJson(textDecoder.decode(v))
  }
  if (v instanceof Blob) {
    return Effect.flatMap(getText(self), parseJson)
  }
  return Effect.fail(mismatch(Schema.Unknown, v))
}

function getBytes(
  self: Entity<unknown, unknown>,
): Effect.Effect<Uint8Array, Schema.SchemaError | unknown> {
  const v = self.body
  if (StreamExtra.isStream(v)) {
    return Stream.runFold(byteChunks(v), () => new Uint8Array(0), Values.concatBytes)
  }
  if (Effect.isEffect(v)) {
    return Effect.flatMap(
      v as Effect.Effect<unknown, unknown, never>,
      (inner): Effect.Effect<Uint8Array, Schema.SchemaError | unknown> => {
        if (isEntity(inner)) {
          return inner.bytes
        }
        if (inner instanceof Uint8Array) {
          return Effect.succeed(inner)
        }
        if (inner instanceof ArrayBuffer) {
          return Effect.succeed(new Uint8Array(inner))
        }
        if (typeof inner === "string") {
          return Effect.succeed(textEncoder.encode(inner))
        }
        return Effect.fail(mismatch(Schema.Uint8Array, inner))
      },
    )
  }
  if (v instanceof Uint8Array) {
    return Effect.succeed(v)
  }
  if (v instanceof ArrayBuffer) {
    return Effect.succeed(new Uint8Array(v))
  }
  if (typeof v === "string") {
    return Effect.succeed(textEncoder.encode(v))
  }
  if (v instanceof Blob) {
    return readBlob(v)
  }
  // Allows entity.stream to work when body is a JSON value.
  if (isDirectJson(v)) {
    return Effect.succeed(textEncoder.encode(JSON.stringify(v)))
  }
  return Effect.fail(mismatch(Schema.Uint8Array, v))
}

function getStream<A, E1, E2>(
  self: Entity<Stream.Stream<A, E1, never>, E2>,
): Stream.Stream<A, Schema.SchemaError | E1 | E2>
function getStream<T, E>(self: Entity<T, E>): Stream.Stream<Uint8Array, Schema.SchemaError | E>
function getStream(self: Entity<unknown, unknown>): Stream.Stream<unknown, unknown> {
  const v = self.body
  if (StreamExtra.isStream(v)) {
    return v as Stream.Stream<unknown, unknown, never>
  }
  if (Effect.isEffect(v)) {
    return Stream.unwrap(
      Effect.map(v as Effect.Effect<unknown, unknown, never>, (inner) => {
        if (isEntity(inner)) {
          return inner.stream
        }
        return Stream.fromEffect(getBytes(make(inner)))
      }),
    )
  }
  return Stream.fromEffect(getBytes(self))
}

const Proto: Proto = Object.defineProperties(
  Object.create(
    Effectable.Prototype<Entity>({
      label: TypeId,
      evaluate() {
        return resolve(this)
      },
    }),
  ),
  {
    [TypeId]: { value: TypeId },
    text: {
      get(this: Entity<unknown, unknown>) {
        return getText(this)
      },
    },
    html: {
      get(this: Entity<unknown, unknown>) {
        return Effect.map(getText(this), Html.unsafe)
      },
    },
    json: {
      get(this: Entity<unknown, unknown>) {
        return getJson(this)
      },
    },
    schemaJson: {
      value(this: Entity<unknown, unknown>, schema: Schema.ConstraintDecoder<unknown>) {
        return schemaJson(this, schema)
      },
    },
    bytes: {
      get(this: Entity<unknown, unknown>) {
        return getBytes(this)
      },
    },
    stream: {
      get(this: Entity<unknown, unknown>) {
        return getStream(this)
      },
    },
  },
)

export function schemaJson<T, E, S extends Schema.ConstraintDecoder<unknown>>(
  self: Entity<T, E>,
  schema: S,
): Effect.Effect<S["Type"], Schema.SchemaError | E, S["DecodingServices"]> {
  return Effect.flatMap(self.json, Schema.decodeUnknownEffect(schema))
}

export function isEntity(input: unknown): input is Entity {
  return Predicate.hasProperty(input, TypeId)
}

interface Options {
  readonly headers?: Headers
  readonly url?: string
  readonly status?: number
}

export function make<A, E>(
  body: Effect.Effect<A, E, never>,
  options?: Options,
): Entity<Effect.Effect<A, E, never>, E>
export function make<A extends Uint8Array | string, E>(
  body: Stream.Stream<A, E, never>,
  options?: Options,
): Entity<Stream.Stream<A, E, never>, E>
export function make<T>(body: T, options?: Options): Entity<T, never>
export function make(body: unknown, options?: Options): Entity<unknown, unknown> {
  return Object.assign(Object.create(Proto), {
    body,
    headers: options?.headers ?? {},
    url: options?.url,
    status: options?.status,
  })
}

export function effect<A, E, R>(body: Effect.Effect<Entity<A> | A, E, R>): Entity<A, E> {
  return make(body) as unknown as Entity<A, E>
}

function mergeSetCookie(
  existing: string | ReadonlyArray<string> | null | undefined,
  incoming: string | ReadonlyArray<string> | null | undefined,
): string | ReadonlyArray<string> | undefined {
  if (incoming == null) return existing ?? undefined
  if (existing == null) return incoming
  const a = Array.isArray(existing) ? existing : [existing]
  const b = Array.isArray(incoming) ? incoming : [incoming]
  return [...a, ...b]
}

export function merge<T, E>(entity: Entity<T, E>, options: Options): Entity<T, E> {
  const headers: Headers = options.headers
    ? {
        ...entity.headers,
        ...options.headers,
        "set-cookie": mergeSetCookie(entity.headers["set-cookie"], options.headers["set-cookie"]),
      }
    : entity.headers
  return make(entity.body, {
    headers,
    status: options.status ?? entity.status,
    url: options.url ?? entity.url,
  }) as Entity<T, E>
}

export function resolve<A, E>(entity: Entity<A, E>): Effect.Effect<Entity<A, E>, E, never> {
  const body = entity.body
  if (Effect.isEffect(body)) {
    return Effect.map(body as Effect.Effect<Entity<A> | A, E, never>, (inner) =>
      isEntity(inner)
        ? (inner as Entity<A, E>)
        : (make(inner as A, {
            status: entity.status,
            headers: entity.headers,
            url: entity.url,
          }) as Entity<A, E>),
    )
  }
  return Effect.succeed(entity)
}

export function type(self: Entity): string {
  const h = self.headers
  if (h["content-type"]) {
    return h["content-type"] as string
  }
  const v = self.body
  if (typeof v === "string") {
    return "text/plain"
  }
  if (isDirectJson(v)) {
    return "application/json"
  }
  if (v instanceof Blob && v.type) {
    return v.type
  }
  return "application/octet-stream"
}

export function length(self: Entity): number | undefined {
  const h = self.headers
  if (h["content-length"]) {
    return parseInt(h["content-length"] as string, 10)
  }
  const v = self.body
  if (typeof v === "string") {
    return textEncoder.encode(v).byteLength
  }
  if (isBinary(v)) {
    return v.byteLength
  }
  if (v instanceof Blob) {
    return v.size
  }
  return undefined
}

export function fromResponse<E extends Error = Error>(
  response: Response,
  request?: Request,
): Entity<Stream.Stream<Uint8Array, E, never>, E> {
  const body = response.body
    ? Stream.fromReadableStream({
        evaluate: () => response.body!,
        onError: (e) => (e instanceof Error ? e : new Error(String(e))) as E,
      })
    : Stream.fromEffect(
        Effect.tryPromise({
          try: () => response.arrayBuffer().then((buf) => new Uint8Array(buf)),
          catch: (e) => (e instanceof Error ? e : new Error(String(e))) as E,
        }),
      )

  return make(body, {
    headers: Object.fromEntries(response.headers.entries()),
    status: response.status,
    url: response.url || request?.url,
  })
}

function mismatch(expected: Schema.Top, actual: unknown): Schema.SchemaError {
  return new Schema.SchemaError(new SchemaIssue.InvalidType(expected.ast, actual))
}
