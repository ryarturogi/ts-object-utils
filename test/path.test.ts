import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  flattenObject,
  getObjectPaths,
  getPathValue,
  hasPath,
  removePath,
  setPathValue,
  unflattenObject,
} from '../src/index.ts'

const order = { id: 7, customer: { name: 'Ana' }, lines: [{ sku: 'A1', qty: 2 }] }

describe('getPathValue', () => {
  it('reads objects and array items', () => {
    expect(getPathValue(order, 'customer.name')).toBe('Ana')
    expect(getPathValue(order, 'lines.0.qty')).toBe(2)
  })
  it('returns undefined when a step is missing, null or a primitive', () => {
    expect(getPathValue(order, 'lines.4.qty')).toBeUndefined()
    expect(getPathValue({ a: null }, 'a.b')).toBeUndefined()
    expect(getPathValue(null, 'a')).toBeUndefined()
    expect(getPathValue({ a: 'text' }, 'a.length')).toBeUndefined()
  })
  it('never reads the prototype', () => {
    expect(getPathValue({}, 'constructor')).toBeUndefined()
    expect(getPathValue({}, '__proto__.toString')).toBeUndefined()
  })
  it('takes a list when a key has a dot', () => {
    expect(getPathValue({ 'a.b': { c: 1 } }, ['a.b', 'c'])).toBe(1)
  })
})

describe('hasPath', () => {
  it('tells a missing property from an undefined one', () => {
    expect(hasPath({ a: { b: undefined } }, 'a.b')).toBe(true)
    expect(hasPath({ a: {} }, 'a.b')).toBe(false)
    expect(hasPath({ a: 1 }, 'a')).toBe(true)
    expect(hasPath({ a: 1 }, 'a.b')).toBe(false)
    expect(hasPath(null, 'a')).toBe(false)
  })
})

describe('setPathValue', () => {
  it('copies only what is on the path', () => {
    const next = setPathValue(order, 'customer.name', 'Luis')
    expect(next.customer.name).toBe('Luis')
    expect(order.customer.name).toBe('Ana')
    expect(next.lines).toBe(order.lines)
  })
  it('updates an array item and keeps the array', () => {
    const next = setPathValue(order, 'lines.0.qty', 5)
    expect(next.lines).toEqual([{ sku: 'A1', qty: 5 }])
    expect(order.lines[0]?.qty).toBe(2)
  })
  it('creates the missing steps', () => {
    expect(setPathValue({}, 'a.0.b', 1)).toEqual({ a: [{ b: 1 }] })
    expect(setPathValue({ a: 1 }, 'a.b', 2)).toEqual({ a: { b: 2 } })
  })
  it('does not follow inherited properties', () => {
    expect(setPathValue({}, 'constructor.prototype.bad', 1)).toEqual({
      constructor: { prototype: { bad: 1 } },
    })
    expect('bad' in {}).toBe(false)
  })
  it('refuses __proto__', () => {
    expect(() => setPathValue({}, '__proto__.bad', 1)).toThrow(TypeError)
    expect('bad' in {}).toBe(false)
  })
})

describe('removePath', () => {
  it('returns a copy without the property', () => {
    expect(removePath(order, 'customer.name')).toEqual({ ...order, customer: {} })
    expect(order.customer.name).toBe('Ana')
  })
  it('closes the gap in an array', () => {
    expect(removePath({ a: [1, 2, 3] }, 'a.1')).toEqual({ a: [1, 3] })
  })
  it('returns the same object when nothing is there', () => {
    expect(removePath(order, 'customer.email.home')).toBe(order)
  })
})

describe('flattenObject', () => {
  it('uses paths as keys', () => {
    expect(flattenObject(order)).toEqual({
      id: 7,
      'customer.name': 'Ana',
      'lines.0.sku': 'A1',
      'lines.0.qty': 2,
    })
    expect(flattenObject({ a: { b: 1 } }, '/')).toEqual({ 'a/b': 1 })
  })
  it('keeps null, dates and empty containers', () => {
    const at = new Date(0)
    expect(flattenObject({ a: null, b: at, c: {}, d: [] })).toEqual({
      a: null,
      b: at,
      c: {},
      d: [],
    })
  })
  it('allows a shared object and rejects a circular one', () => {
    const shared = { x: 1 }
    expect(flattenObject({ a: shared, b: shared })).toEqual({ 'a.x': 1, 'b.x': 1 })
    const loop: Record<string, unknown> = {}
    loop.self = { loop }
    expect(() => flattenObject(loop)).toThrow('Circular reference at "self.loop"')
  })
  it('is undone by unflattenObject', () => {
    const key = fc.stringMatching(/^[a-z]{1,4}$/)
    const { tree } = fc.letrec<{ tree: Record<string, unknown> }>((tie) => ({
      tree: fc.dictionary(
        key,
        fc.oneof(
          { maxDepth: 3 },
          fc.integer(),
          fc.array(fc.integer(), { maxLength: 4 }),
          tie('tree'),
        ),
        { noNullPrototype: true },
      ),
    }))
    fc.assert(
      fc.property(tree, (obj) => {
        expect(unflattenObject(flattenObject(obj))).toEqual(obj)
      }),
    )
  })
})

describe('getObjectPaths', () => {
  it('lists the paths that lead to a value', () => {
    expect(getObjectPaths(order)).toEqual(['id', 'customer.name', 'lines.0.sku', 'lines.0.qty'])
  })
})
