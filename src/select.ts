import { put } from './internal.ts'
import type { KeyOf, ValueOf } from './types.ts'

type Entry<T> = [key: KeyOf<T>, value: ValueOf<T>]
type Test<T> = (value: ValueOf<T>, key: KeyOf<T>) => boolean

const entries = <T extends object>(obj: T): Entry<T>[] => Object.entries(obj) as Entry<T>[]

/** Keeps the listed properties. */
export function pick<T extends object, const K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Pick<T, K> {
  const picked = {} as Pick<T, K>
  for (const key of keys) if (Object.hasOwn(obj, key)) put(picked, key, obj[key])
  return picked
}

/** Drops the listed properties. */
export function omit<T extends object, const K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Omit<T, K> {
  const dropped = new Set<PropertyKey>(
    keys.map((key) => (typeof key === 'number' ? `${key}` : key)),
  )
  return pickBy(obj, (_, key) => !dropped.has(key)) as unknown as Omit<T, K>
}

/** Keeps the properties that pass a test. */
export function pickBy<T extends object>(obj: T, test: Test<T>): Partial<T> {
  const picked: Partial<T> = {}
  for (const [key, value] of entries(obj)) if (test(value, key)) put(picked, key, value)
  return picked
}

/** Drops the properties that pass a test. */
export function omitBy<T extends object>(obj: T, test: Test<T>): Partial<T> {
  return pickBy(obj, (value, key) => !test(value, key))
}

/** Drops the properties that are `null` or `undefined`. `0`, `''` and `false` stay. */
export function cleanObject<T extends object>(obj: T): { [K in keyof T]?: NonNullable<T[K]> } {
  return pickBy(obj, (value) => value !== null && value !== undefined) as {
    [K in keyof T]?: NonNullable<T[K]>
  }
}

/** The first key and value that pass a test. */
export function findEntry<T extends object>(obj: T, test: Test<T>): Entry<T> | undefined {
  return entries(obj).find(([key, value]) => test(value, key))
}

/** The first key whose value passes a test. */
export function findKey<T extends object>(obj: T, test: Test<T>): KeyOf<T> | undefined {
  return findEntry(obj, test)?.[0]
}

/** The first value that passes a test. */
export function findValue<T extends object>(obj: T, test: Test<T>): ValueOf<T> | undefined {
  return findEntry(obj, test)?.[1]
}

/** Whether at least one property passes a test. */
export function some<T extends object>(obj: T, test: Test<T>): boolean {
  return entries(obj).some(([key, value]) => test(value, key))
}

/** Whether all properties pass a test. */
export function every<T extends object>(obj: T, test: Test<T>): boolean {
  return entries(obj).every(([key, value]) => test(value, key))
}
