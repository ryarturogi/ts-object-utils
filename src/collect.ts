import { put } from './internal.ts'
import type { KeyOf, ValueOf } from './types.ts'

type Read<T, R> = (value: ValueOf<T>, key: KeyOf<T>) => R

function read<T extends object, R>(obj: T, fn: Read<T, R>): R[] {
  return Object.entries(obj).map(([key, value]) => fn(value, key as KeyOf<T>))
}

/** Lists the values under the name that `fn` gives each one. */
export function groupBy<T extends object, K extends PropertyKey>(
  obj: T,
  fn: Read<T, K>,
): Partial<Record<K, ValueOf<T>[]>> {
  const groups = new Map<K, ValueOf<T>[]>()
  for (const [group, value] of read(obj, (v, k) => [fn(v, k), v] as const)) {
    const list = groups.get(group)
    if (list) list.push(value)
    else groups.set(group, [value])
  }
  return fromMap(groups)
}

/** Counts the values under the name that `fn` gives each one. */
export function countBy<T extends object, K extends PropertyKey>(
  obj: T,
  fn: Read<T, K>,
): Partial<Record<K, number>> {
  const counts = new Map<K, number>()
  for (const group of read(obj, fn)) counts.set(group, (counts.get(group) ?? 0) + 1)
  return fromMap(counts)
}

/** Files each value under a new key. When two get the same key, the last wins. */
export function keyBy<T extends object, K extends PropertyKey>(
  obj: T,
  fn: Read<T, K>,
): Partial<Record<K, ValueOf<T>>> {
  return fromMap(new Map(read(obj, (value, key) => [fn(value, key), value] as const)))
}

/** Adds the numbers that `fn` returns. */
export function sumBy<T extends object>(obj: T, fn: Read<T, number>): number {
  return read(obj, fn).reduce((sum, value) => sum + value, 0)
}

/** The mean of the numbers that `fn` returns, or `0` for an empty object. */
export function averageBy<T extends object>(obj: T, fn: Read<T, number>): number {
  return sumBy(obj, fn) / (Object.keys(obj).length || 1)
}

/** The smallest number that `fn` returns, or `undefined` for an empty object. */
export function minBy<T extends object>(obj: T, fn: Read<T, number>): number | undefined {
  const values = read(obj, fn)
  return values.length > 0 ? values.reduce((a, b) => Math.min(a, b)) : undefined
}

/** The largest number that `fn` returns, or `undefined` for an empty object. */
export function maxBy<T extends object>(obj: T, fn: Read<T, number>): number | undefined {
  const values = read(obj, fn)
  return values.length > 0 ? values.reduce((a, b) => Math.max(a, b)) : undefined
}

function fromMap<K extends PropertyKey, V>(map: Map<K, V>): Partial<Record<K, V>> {
  const obj: Partial<Record<K, V>> = {}
  for (const [key, value] of map) put(obj, key, value)
  return obj
}
