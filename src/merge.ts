import { deepClone } from './clone.ts'
import { isPlainObject, put } from './internal.ts'

type Merge<A, B> =
  A extends Record<PropertyKey, unknown>
    ? B extends Record<PropertyKey, unknown>
      ? {
          [K in keyof A | keyof B]: K extends keyof B
            ? K extends keyof A
              ? Merge<A[K], B[K]>
              : B[K]
            : K extends keyof A
              ? A[K]
              : never
        }
      : B
    : B

type MergeAll<T, Sources extends readonly unknown[]> = Sources extends readonly [
  infer First,
  ...infer Rest,
]
  ? MergeAll<Merge<T, First>, Rest>
  : T

/**
 * Merges plain objects at every level into a new one. Later sources win, and
 * arrays are replaced whole. Nothing passed in is changed or shared.
 *
 * The key `__proto__` is ignored, so parsed JSON from a request is safe to merge.
 */
export function mergeDeep<T extends object, Sources extends readonly object[]>(
  target: T,
  ...sources: Sources
): MergeAll<T, Sources> {
  return mergeDeepWith((_, next) => next, target, ...sources) as MergeAll<T, Sources>
}

/**
 * Merges like `mergeDeep`, and asks `resolve` for the value when a property
 * is in both objects and at least one side is not a plain object.
 */
export function mergeDeepWith<T extends object>(
  resolve: (current: unknown, next: unknown, key: string) => unknown,
  target: T,
  ...sources: readonly object[]
): T & Record<string, unknown> {
  let merged = combine(resolve, {}, target as Record<string, unknown>)
  for (const source of sources) {
    merged = combine(resolve, merged, source as Record<string, unknown>)
  }
  return merged as T & Record<string, unknown>
}

function combine(
  resolve: (current: unknown, next: unknown, key: string) => unknown,
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  for (const [key, next] of Object.entries(source)) {
    if (key === '__proto__') continue
    const exists = Object.hasOwn(target, key)
    const current = target[key]
    if (isPlainObject(next) && (!exists || isPlainObject(current))) {
      target[key] = combine(resolve, exists ? (current as Record<string, unknown>) : {}, next)
    } else {
      target[key] = deepClone(exists ? resolve(current, next, key) : next)
    }
  }
  return target
}

type WithDefaults<T, D> = {
  [K in keyof T | keyof D]: K extends keyof T
    ? K extends keyof D
      ? Exclude<T[K], undefined> | D[K]
      : T[K]
    : K extends keyof D
      ? D[K]
      : never
}

/** Fills in the properties that are missing or `undefined`. `null` counts as set. */
export function defaults<T extends object, D extends object>(
  obj: T,
  values: D,
): WithDefaults<T, D> {
  const filled = {}
  for (const [key, value] of Object.entries(values)) put(filled, key, value)
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined || !Object.hasOwn(filled, key)) put(filled, key, value)
  }
  return filled as WithDefaults<T, D>
}
