import { isPlainObject } from './internal.ts'

/**
 * Compares two values at every level. `NaN` equals `NaN`, and a `Date`, `Map`,
 * `Set`, `RegExp` or typed array is compared by what it holds.
 */
export function isEqual(a: unknown, b: unknown): boolean {
  return equal(a, b, new Map())
}

/** Whether `value` has everything in `subset`, at every level of its plain objects. */
export function isSubset(value: unknown, subset: unknown): boolean {
  if (!isPlainObject(value) || !isPlainObject(subset)) return isEqual(value, subset)
  return Object.keys(subset).every(
    (key) => Object.hasOwn(value, key) && isSubset(value[key], subset[key]),
  )
}

/** Whether an object has no enumerable properties of its own. */
export function isEmpty(obj: object): boolean {
  return Object.keys(obj).length === 0
}

function equal(a: unknown, b: unknown, seen: Map<object, unknown>): boolean {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    // `{}` and `Object.create(null)` hold the same data.
    if (!isPlainObject(a) || !isPlainObject(b)) return false
  }
  // A pair already being compared further up closes the same cycle on both sides.
  if (seen.has(a)) return seen.get(a) === b
  seen.set(a, b)
  const result = sameContents(a, b, seen)
  seen.delete(a)
  return result
}

function sameContents(a: object, b: object, seen: Map<object, unknown>): boolean {
  if (a instanceof Date) return equal(a.getTime(), (b as Date).getTime(), seen)
  if (a instanceof RegExp) return String(a) === String(b)
  if (a instanceof ArrayBuffer) {
    return sameBytes(new Uint8Array(a), new Uint8Array(b as ArrayBuffer))
  }
  if (ArrayBuffer.isView(a)) return sameBytes(bytes(a), bytes(b as ArrayBufferView))
  if (a instanceof Map) return sameMap(a, b as Map<unknown, unknown>, seen)
  if (a instanceof Set) return sameSet(a, b as Set<unknown>, seen)

  const keys = Object.keys(a)
  if (keys.length !== Object.keys(b).length) return false
  if (Array.isArray(a)) {
    if (a.length !== (b as unknown[]).length) return false
  } else if (keys.length === 0 && !isPlainObject(a)) {
    // Two promises, or two objects with private fields, look alike and are not.
    return false
  }
  return keys.every(
    (key) =>
      Object.hasOwn(b, key) &&
      equal((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], seen),
  )
}

const bytes = (view: ArrayBufferView): Uint8Array =>
  new Uint8Array(view.buffer, view.byteOffset, view.byteLength)

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((byte, index) => byte === b[index])
}

function sameMap(
  a: Map<unknown, unknown>,
  b: Map<unknown, unknown>,
  seen: Map<object, unknown>,
): boolean {
  if (a.size !== b.size) return false
  const rest = new Map(b)
  for (const [key, value] of a) {
    if (rest.has(key)) {
      if (!equal(value, rest.get(key), seen)) return false
      rest.delete(key)
      continue
    }
    const match = [...rest].find(([k, v]) => equal(key, k, seen) && equal(value, v, seen))
    if (!match) return false
    rest.delete(match[0])
  }
  return true
}

function sameSet(a: Set<unknown>, b: Set<unknown>, seen: Map<object, unknown>): boolean {
  if (a.size !== b.size) return false
  const rest = new Set(b)
  for (const item of a) {
    if (rest.delete(item)) continue
    const match = [...rest].find((other) => equal(item, other, seen))
    if (match === undefined) return false
    rest.delete(match)
  }
  return true
}
