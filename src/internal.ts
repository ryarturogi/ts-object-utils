/** An object made by `{}`, `Object.create(null)` or `JSON.parse`. Class instances are not. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === null || prototype === Object.prototype
}

/**
 * Writes an own property. A plain assignment to `__proto__` would replace the
 * prototype instead, which is how merging untrusted data pollutes every object.
 */
export function put(target: object, key: PropertyKey, value: unknown): void {
  if (key === '__proto__') {
    Object.defineProperty(target, key, {
      value,
      configurable: true,
      enumerable: true,
      writable: true,
    })
  } else {
    ;(target as Record<PropertyKey, unknown>)[key] = value
  }
}
