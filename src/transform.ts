import { put } from './internal.ts'
import type { KeyOf, ValueOf } from './types.ts'

/** Replaces every value. */
export function mapValues<T extends object, R>(
  obj: T,
  fn: (value: ValueOf<T>, key: KeyOf<T>) => R,
): { [K in keyof T]: R } {
  const mapped = {} as { [K in keyof T]: R }
  for (const [key, value] of Object.entries(obj)) put(mapped, key, fn(value, key as KeyOf<T>))
  return mapped
}

/** Replaces every key. When two keys become the same one, the last wins. */
export function mapKeys<T extends object, K extends string>(
  obj: T,
  fn: (key: KeyOf<T>, value: ValueOf<T>) => K,
): Partial<Record<K, ValueOf<T>>> {
  const mapped: Partial<Record<K, ValueOf<T>>> = {}
  for (const [key, value] of Object.entries(obj)) put(mapped, fn(key as KeyOf<T>, value), value)
  return mapped
}

type Renamed<T, Names extends Partial<Record<keyof T, string>>> = {
  [K in keyof T as K extends keyof Names ? Extract<Names[K], string> : K]: T[K]
}

/** Renames properties and keeps their order. All names change at once, so two can be swapped. */
export function renameProperties<
  T extends object,
  const Names extends Partial<Record<keyof T, string>>,
>(obj: T, names: Names): Renamed<T, Names> {
  return mapKeys(obj, (key) =>
    Object.hasOwn(names, key) ? ((names as Record<string, string>)[key] as string) : key,
  ) as Renamed<T, Names>
}

/** Swaps keys and values. */
export function invert<const T extends Record<PropertyKey, PropertyKey>>(
  obj: T,
): { [K in keyof T as T[K]]: K extends number ? `${K}` : K } {
  const inverted = {}
  for (const [key, value] of Object.entries(obj)) put(inverted, value as PropertyKey, key)
  return inverted as { [K in keyof T as T[K]]: K extends number ? `${K}` : K }
}
