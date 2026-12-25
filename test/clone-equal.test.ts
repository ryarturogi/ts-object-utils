import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { deepClone, isEmpty, isEqual, isPlainObject, isSubset } from '../src/index.ts'

class Point {
  x: number
  y: number
  constructor(x: number, y: number) {
    this.x = x
    this.y = y
  }
}

const samples = () => ({
  date: new Date(5),
  regexp: /a+/gi,
  map: new Map<unknown, unknown>([[{ id: 1 }, [1, 2]]]),
  set: new Set<unknown>([{ id: 1 }, 2]),
  bytes: new Uint8Array([1, 2, 3]),
  buffer: new Uint8Array([4, 5]).buffer,
  list: [1, [2, { deep: true }]],
  bare: Object.assign(Object.create(null), { a: 1 }),
})

describe('deepClone', () => {
  it('copies every kind of data', () => {
    const original = samples()
    const copy = deepClone(original)
    expect(copy).toEqual(original)
    for (const key of Object.keys(original) as (keyof typeof original)[]) {
      expect(copy[key], key).not.toBe(original[key])
    }
    expect(Object.getPrototypeOf(copy.bare)).toBeNull()
  })
  it('keeps a Buffer a Buffer', () => {
    expect(deepClone(Buffer.from('hola')).toString('utf8')).toBe('hola')
  })
  it('keeps circular references', () => {
    const node: { name: string; self?: unknown; all: Set<unknown> } = { name: 'a', all: new Set() }
    node.self = node
    node.all.add(node)
    const copy = deepClone(node)
    expect(copy.self).toBe(copy)
    expect(copy.all.has(copy)).toBe(true)
    expect(copy).not.toBe(node)
  })
  it('shares functions and class instances', () => {
    const point = new Point(1, 2)
    const fn = () => 1
    const copy = deepClone({ point, fn })
    expect(copy.point).toBe(point)
    expect(copy.fn).toBe(fn)
  })
  it('keeps the holes of a sparse array', () => {
    const sparse: number[] = []
    sparse[2] = 3
    const copy = deepClone(sparse)
    expect(copy).toHaveLength(3)
    expect(1 in copy).toBe(false)
  })
  it('copies an own __proto__ key as data', () => {
    const copy = deepClone(JSON.parse('{"__proto__":{"bad":1}}'))
    expect(Object.getPrototypeOf(copy)).toBe(Object.prototype)
    expect(copy.bad).toBeUndefined()
  })
  it('gives an equal value for any JSON', () => {
    fc.assert(fc.property(fc.jsonValue(), (value) => isEqual(deepClone(value), value)))
  })
})

describe('isEqual', () => {
  it('compares data by what it holds', () => {
    expect(isEqual(samples(), samples())).toBe(true)
    expect(isEqual(Number.NaN, Number.NaN)).toBe(true)
    expect(isEqual({ a: 1 }, Object.assign(Object.create(null), { a: 1 }))).toBe(true)
    expect(isEqual(new Point(1, 2), new Point(1, 2))).toBe(true)
    expect(isEqual(new Map([['a', [1]]]), new Map([['a', [1]]]))).toBe(true)
  })
  it.each([
    ['numbers', 1, 2],
    ['types', { a: 1 }, { a: '1' }],
    ['null and object', null, {}],
    ['object and null', {}, null],
    ['array and object', [], {}],
    ['object and array', {}, []],
    ['keys', { a: undefined }, { b: undefined }],
    ['key count', { a: 1 }, { a: 1, b: 2 }],
    ['array length', Array(1), Array(2)],
    ['classes', new Point(1, 2), { x: 1, y: 2 }],
    ['dates', new Date(1), new Date(2)],
    ['flags', /a/g, /a/i],
    ['bytes', new Uint8Array([1]), new Uint8Array([2])],
    ['byte length', new Uint8Array([1]), new Uint8Array([1, 2])],
    ['map size', new Map([[1, 1]]), new Map()],
    ['map values', new Map([[1, 1]]), new Map([[1, 2]])],
    ['map keys', new Map([[{ a: 1 }, 1]]), new Map([[{ a: 2 }, 1]])],
    ['set size', new Set([1]), new Set()],
    ['set items', new Set([1]), new Set([2])],
    ['promises', Promise.resolve(1), Promise.resolve(2)],
  ])('tells apart different %s', (_, a, b) => {
    expect(isEqual(a, b)).toBe(false)
  })
  it('compares circular objects', () => {
    const loop = (name: string) => {
      const node: Record<string, unknown> = { name }
      node.self = node
      return node
    }
    expect(isEqual(loop('a'), loop('a'))).toBe(true)
    expect(isEqual(loop('a'), loop('b'))).toBe(false)
  })
  it('is symmetric', () => {
    fc.assert(
      fc.property(fc.object({ withMap: true, withSet: true }), fc.object(), (a, b) => {
        expect(isEqual(a, b)).toBe(isEqual(b, a))
      }),
    )
  })
})

describe('isSubset', () => {
  it('looks inside plain objects', () => {
    const user = { name: 'Ana', address: { city: 'Baní', zip: '94000' }, tags: ['a'] }
    expect(isSubset(user, { address: { city: 'Baní' } })).toBe(true)
    expect(isSubset(user, { address: { city: 'Azua' } })).toBe(false)
    expect(isSubset(user, { tags: [] })).toBe(false)
    expect(isSubset(user, { email: undefined })).toBe(false)
    expect(isSubset(user, {})).toBe(true)
  })
})

describe('isEmpty and isPlainObject', () => {
  it('counts a property whatever its value', () => {
    expect(isEmpty({})).toBe(true)
    expect(isEmpty({ a: undefined })).toBe(false)
  })
  it('recognizes plain objects', () => {
    expect([{}, Object.create(null)].every(isPlainObject)).toBe(true)
    expect([null, [], new Point(1, 2), new Date(), 'a'].some(isPlainObject)).toBe(false)
  })
})
