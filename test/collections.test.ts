import { describe, expect, it } from 'vitest'
import {
  averageBy,
  cleanObject,
  countBy,
  diff,
  every,
  findEntry,
  findKey,
  findValue,
  groupBy,
  invert,
  keyBy,
  mapKeys,
  mapValues,
  maxBy,
  minBy,
  omit,
  omitBy,
  pick,
  pickBy,
  renameProperties,
  some,
  sumBy,
} from '../src/index.ts'

const stock = { apples: 3, pears: 0, plums: 5 }

describe('selecting', () => {
  it('picks and omits by name', () => {
    expect(pick(stock, ['apples'])).toEqual({ apples: 3 })
    expect(pick({} as { a?: number }, ['a'])).toEqual({})
    expect(omit(stock, ['apples'])).toEqual({ pears: 0, plums: 5 })
    expect(omit({ 1: 'a', 2: 'b' }, [1])).toEqual({ 2: 'b' })
  })
  it('picks and omits by test', () => {
    expect(pickBy(stock, (n) => n > 0)).toEqual({ apples: 3, plums: 5 })
    expect(omitBy(stock, (_, key) => key === 'plums')).toEqual({ apples: 3, pears: 0 })
  })
  it('cleans null and undefined and nothing else', () => {
    const messy = { a: 0, b: '', c: false, d: null, e: undefined }
    expect(cleanObject(messy)).toEqual({ a: 0, b: '', c: false })
    expect(Object.keys(messy)).toHaveLength(5)
  })
  it('finds the first match', () => {
    expect(findEntry(stock, (n) => n > 3)).toEqual(['plums', 5])
    expect(findKey(stock, (n) => n === 0)).toBe('pears')
    expect(findValue(stock, (_, key) => key === 'plums')).toBe(5)
    expect(findKey(stock, (n) => n > 9)).toBeUndefined()
    expect(findValue(stock, (n) => n > 9)).toBeUndefined()
  })
  it('tests some and every', () => {
    expect(some(stock, (n) => n === 0)).toBe(true)
    expect(every(stock, (n) => n > 0)).toBe(false)
  })
})

describe('transforming', () => {
  it('maps values and keys', () => {
    expect(mapValues(stock, (n, key) => `${key}:${n}`).plums).toBe('plums:5')
    expect(mapKeys(stock, (key) => key.toUpperCase())).toEqual({ APPLES: 3, PEARS: 0, PLUMS: 5 })
  })
  it('renames in place, even when two names are swapped', () => {
    const renamed = renameProperties({ a: 1, b: 2, c: 3 }, { a: 'b', b: 'a' })
    expect(renamed).toEqual({ b: 1, a: 2, c: 3 })
    expect(Object.keys(renamed)).toEqual(['b', 'a', 'c'])
  })
  it('inverts', () => {
    expect(invert({ yes: 'y', no: 'n' })).toEqual({ y: 'yes', n: 'no' })
  })
})

describe('collecting', () => {
  const level = (n: number) => (n > 0 ? 'in' : 'out')
  it('groups, counts and files', () => {
    expect(groupBy(stock, level)).toEqual({ in: [3, 5], out: [0] })
    expect(countBy(stock, level)).toEqual({ in: 2, out: 1 })
    expect(keyBy(stock, (_, key) => key.charAt(0))).toEqual({ a: 3, p: 5 })
  })
  it('groups under names that every object already has', () => {
    expect(
      Object.hasOwn(
        groupBy({ a: 1 }, () => 'constructor'),
        'constructor',
      ),
    ).toBe(true)
    expect(
      Object.hasOwn(
        countBy({ a: 1 }, () => '__proto__'),
        '__proto__',
      ),
    ).toBe(true)
  })
  it('summarizes numbers', () => {
    const same = (n: number) => n
    expect(sumBy(stock, same)).toBe(8)
    expect(averageBy({ a: 1, b: 3 }, same)).toBe(2)
    expect([minBy(stock, same), maxBy(stock, same)]).toEqual([0, 5])
  })
  it('has an answer for an empty object', () => {
    expect([sumBy({}, Number), averageBy({}, Number)]).toEqual([0, 0])
    expect([minBy({}, Number), maxBy({}, Number)]).toEqual([undefined, undefined])
  })
})

describe('diff', () => {
  it('lists additions, removals and changes with their path', () => {
    const before = { name: 'a', size: { w: 1, h: 2 }, tags: ['x'], old: true, same: [1] }
    const after = { name: 'b', size: { w: 1, h: 3 }, tags: ['x', 'y'], new: true, same: [1] }
    expect(diff(before, after)).toEqual([
      { type: 'changed', path: ['name'], before: 'a', after: 'b' },
      { type: 'changed', path: ['size', 'h'], before: 2, after: 3 },
      { type: 'changed', path: ['tags'], before: ['x'], after: ['x', 'y'] },
      { type: 'removed', path: ['old'], before: true },
      { type: 'added', path: ['new'], after: true },
    ])
    expect(diff(before, before)).toEqual([])
  })
})
