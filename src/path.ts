import { isPlainObject, put } from './internal.ts'
import type { Path, PathSegments, PathValue } from './types.ts'

const ARRAY_INDEX = /^(?:0|[1-9]\d*)$/

function segments(path: string | PathSegments): string[] {
  return typeof path === 'string' ? path.split('.') : path.map(String)
}

/**
 * Reads the value at a path, or `undefined` when a step is missing.
 * Only own properties are read, so `'constructor'` never finds one by accident.
 */
export function getPathValue<T extends object, P extends Path<T>>(obj: T, path: P): PathValue<T, P>
export function getPathValue(obj: unknown, path: string | PathSegments): unknown
export function getPathValue(obj: unknown, path: string | PathSegments): unknown {
  let current = obj
  for (const key of segments(path)) {
    if (typeof current !== 'object' || current === null || !Object.hasOwn(current, key)) {
      return undefined
    }
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

/** Whether every step of a path exists, even if the value there is `undefined`. */
export function hasPath(obj: unknown, path: string | PathSegments): boolean {
  const keys = segments(path)
  const last = keys.pop() as string
  const parent = keys.length === 0 ? obj : getPathValue(obj, keys)
  return typeof parent === 'object' && parent !== null && Object.hasOwn(parent, last)
}

/**
 * Returns a copy with the value at a path replaced. Only the objects along the
 * path are copied. Missing steps are created: an array before an index, an
 * object before anything else.
 *
 * @throws {TypeError} if the path contains `__proto__`.
 */
export function setPathValue<T extends object, P extends Path<T>>(
  obj: T,
  path: P,
  value: PathValue<T, P>,
): T
export function setPathValue<T extends object>(
  obj: T,
  path: string | PathSegments,
  value: unknown,
): T
export function setPathValue(obj: object, path: string | PathSegments, value: unknown): object {
  const keys = segments(path)
  if (keys.includes('__proto__')) throw new TypeError('A path cannot contain "__proto__"')
  return write(obj, keys, value) as object
}

function write(current: unknown, [key, ...rest]: string[], value: unknown): unknown {
  if (key === undefined) return value
  const copy = shallowCopy(current) ?? (ARRAY_INDEX.test(key) ? [] : {})
  const child = Object.hasOwn(copy, key) ? (copy as Record<string, unknown>)[key] : undefined
  put(copy, key, write(child, rest, value))
  return copy
}

function shallowCopy(value: unknown): object | undefined {
  if (Array.isArray(value)) return value.slice()
  if (typeof value !== 'object' || value === null) return undefined
  return Object.assign(Object.create(Object.getPrototypeOf(value)), value)
}

/**
 * Returns a copy without the property at a path. Array items after a removed
 * one move up. A path that does not exist returns the same object.
 */
export function removePath<T extends object>(obj: T, path: Path<T> | PathSegments): T
export function removePath<T extends object>(obj: T, path: string | PathSegments): T
export function removePath(obj: object, path: string | PathSegments): object {
  return hasPath(obj, path) ? remove(obj, segments(path)) : obj
}

function remove(current: object, [key, ...rest]: string[]): object {
  const copy = shallowCopy(current) as Record<string, unknown>
  const name = key as string
  if (rest.length > 0) copy[name] = remove(copy[name] as object, rest)
  else if (Array.isArray(copy)) copy.splice(Number(name), 1)
  else delete copy[name]
  return copy
}

/** Every path that leads to a value. Empty objects and arrays count as values. */
export function getObjectPaths(obj: object, separator = '.'): string[] {
  return Object.keys(flattenObject(obj, separator))
}

/**
 * Turns nested plain objects and arrays into one level, with paths as keys:
 * `{ a: { b: [1] } }` becomes `{ 'a.b.0': 1 }`.
 *
 * @throws {TypeError} if the object contains itself.
 */
export function flattenObject(obj: object, separator = '.'): Record<string, unknown> {
  const flat: Record<string, unknown> = {}
  const parents = new Set<object>()
  const visit = (value: unknown, path: string | undefined): void => {
    const nested = Array.isArray(value) || isPlainObject(value)
    const keys = nested ? Object.keys(value) : []
    if (path !== undefined && keys.length === 0) {
      put(flat, path, value)
      return
    }
    if (parents.has(value as object)) throw new TypeError(`Circular reference at "${path}"`)
    parents.add(value as object)
    for (const key of keys) {
      visit(
        (value as Record<string, unknown>)[key],
        path === undefined ? key : `${path}${separator}${key}`,
      )
    }
    parents.delete(value as object)
  }
  visit(obj, undefined)
  return flat
}

/** Undoes `flattenObject`: `{ 'a.b.0': 1 }` becomes `{ a: { b: [1] } }`. */
export function unflattenObject(
  flat: Readonly<Record<string, unknown>>,
  separator = '.',
): Record<string, unknown> {
  let result: Record<string, unknown> = {}
  for (const [path, value] of Object.entries(flat)) {
    result = setPathValue(result, path.split(separator), value)
  }
  return result
}
