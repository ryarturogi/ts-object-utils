import { isPlainObject, put } from './internal.ts'

// Every supported runtime has it, and the package should not ask for DOM or Node types.
declare function structuredClone<T>(value: T): T

/**
 * Copies plain objects, arrays, maps, sets, dates, regular expressions and
 * binary data at every level. Circular references are kept.
 *
 * Functions, class instances and anything else with hidden state are shared,
 * because a copy of their properties would not behave like the original.
 */
export function deepClone<T>(value: T): T {
  return clone(value, new Map()) as T
}

function clone(value: unknown, seen: Map<object, unknown>): unknown {
  if (typeof value !== 'object' || value === null) return value
  if (seen.has(value)) return seen.get(value)

  if (Array.isArray(value)) {
    const copy: unknown[] = new Array(value.length)
    seen.set(value, copy)
    // forEach skips the holes of a sparse array, so they stay holes.
    value.forEach((item, index) => {
      copy[index] = clone(item, seen)
    })
    return copy
  }
  if (isPlainObject(value)) {
    const copy: object = Object.create(Object.getPrototypeOf(value))
    seen.set(value, copy)
    for (const key of Object.keys(value)) put(copy, key, clone(value[key], seen))
    return copy
  }
  const prototype = Object.getPrototypeOf(value)
  if (prototype === Map.prototype) {
    const copy = new Map()
    seen.set(value, copy)
    for (const [key, item] of value as Map<unknown, unknown>) {
      copy.set(clone(key, seen), clone(item, seen))
    }
    return copy
  }
  if (prototype === Set.prototype) {
    const copy = new Set()
    seen.set(value, copy)
    for (const item of value as Set<unknown>) copy.add(clone(item, seen))
    return copy
  }
  if (
    prototype === Date.prototype ||
    prototype === RegExp.prototype ||
    prototype === ArrayBuffer.prototype ||
    ArrayBuffer.isView(value)
  ) {
    // A Node Buffer comes back as a Uint8Array, so it gets its own prototype again.
    const copy = Object.setPrototypeOf(structuredClone(value), prototype)
    seen.set(value, copy)
    return copy
  }
  return value
}
