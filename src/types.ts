/** The keys that `Object.keys` returns for `T`. */
export type KeyOf<T> = `${Extract<keyof T, string | number>}`

/** The values that `Object.values` returns for `T`. */
export type ValueOf<T> = T[keyof T]

type Atom =
  | string
  | number
  | bigint
  | boolean
  | symbol
  | null
  | undefined
  | Date
  | RegExp
  | ReadonlyMap<unknown, unknown>
  | ReadonlySet<unknown>
  | ((...args: never[]) => unknown)

/** How many levels `Path` completes. Deeper paths still work, typed as `unknown`. */
type Depth = [never, 0, 1, 2, 3, 4, 5]

/**
 * Every dotted path into `T`: `Path<{ a: { b: number }[] }>` is
 * `'a' | `a.${number}` | `a.${number}.b``.
 */
export type Path<T, D extends number = 6> = [D] extends [never]
  ? never
  : T extends Atom
    ? never
    : T extends readonly (infer Item)[]
      ? `${number}` | `${number}.${Path<Item, Depth[D]>}`
      : {
          [K in Extract<keyof T, string | number>]:
            | `${K}`
            | `${K}.${Path<NonNullable<T[K]>, Depth[D]>}`
        }[Extract<keyof T, string | number>]

type At<T, K extends string> = T extends null | undefined
  ? undefined
  : T extends readonly (infer Item)[]
    ? K extends `${number}`
      ? Item | undefined
      : undefined
    : K extends keyof T
      ? T[K]
      : K extends `${infer N extends number}`
        ? N extends keyof T
          ? T[N]
          : undefined
        : undefined

/** The type found at a dotted path. `undefined` is included when a step may be missing. */
export type PathValue<T, P extends string> = P extends `${infer Head}.${infer Rest}`
  ? PathValue<At<T, Head>, Rest>
  : At<T, P>

/** A path given as a list, for keys that contain a dot. */
export type PathSegments = readonly (string | number)[]
