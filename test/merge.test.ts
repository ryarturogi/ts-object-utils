import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { deepClone, defaults, isEqual, mergeDeep, mergeDeepWith } from '../src/index.ts'

describe('mergeDeep', () => {
  it('merges every level and the last source wins', () => {
    const base = { server: { port: 80, host: 'a' }, tags: ['x', 'y'] }
    expect(mergeDeep(base, { server: { port: 443 } }, { tags: ['z'], debug: true })).toEqual({
      server: { port: 443, host: 'a' },
      tags: ['z'],
      debug: true,
    })
    expect(base).toEqual({ server: { port: 80, host: 'a' }, tags: ['x', 'y'] })
  })
  it('shares nothing with what it receives', () => {
    const source = { list: [{ a: 1 }] }
    const merged = mergeDeep({}, source)
    expect(merged.list).not.toBe(source.list)
    expect(merged.list[0]).not.toBe(source.list[0])
  })
  it('replaces a value with an object and an object with a value', () => {
    expect(mergeDeep({ a: 1 }, { a: { b: 1 } })).toEqual({ a: { b: 1 } })
    expect(mergeDeep({ a: { b: 1 } }, { a: null })).toEqual({ a: null })
  })
  it.each([
    '{"__proto__":{"bad":1}}',
    '{"a":{"__proto__":{"bad":1}}}',
    '{"constructor":{"prototype":{"bad":1}}}',
  ])('cannot be used to change every object: %s', (json) => {
    const merged = mergeDeep({ a: {} }, JSON.parse(json))
    expect('bad' in {}).toBe(false)
    expect('bad' in merged).toBe(false)
  })
  it('never changes its arguments', () => {
    fc.assert(
      fc.property(fc.object(), fc.object(), (a, b) => {
        const [before, after] = [deepClone(a), deepClone(b)]
        mergeDeep(a, b)
        expect(isEqual(a, before) && isEqual(b, after)).toBe(true)
      }),
    )
  })
})

describe('mergeDeepWith', () => {
  it('asks only when both sides have the property', () => {
    const asked: string[] = []
    const merged = mergeDeepWith(
      (current, next, key) => {
        asked.push(key)
        return Array.isArray(current) && Array.isArray(next) ? [...current, ...next] : next
      },
      { tags: ['a'], nested: { n: 1 } },
      { tags: ['b'], nested: { n: 2 }, extra: 1 },
    )
    expect(merged).toEqual({ tags: ['a', 'b'], nested: { n: 2 }, extra: 1 })
    expect(asked).toEqual(['tags', 'n'])
  })
})

describe('defaults', () => {
  it('fills what is missing or undefined', () => {
    const options: { a?: number | undefined; b: null } = { a: undefined, b: null }
    expect(defaults(options, { a: 1, b: 2, c: 3 })).toEqual({ a: 1, b: null, c: 3 })
    expect(options).toEqual({ a: undefined, b: null })
  })
  it('keeps an undefined property that has no default', () => {
    expect(Object.keys(defaults({ a: undefined }, {}))).toEqual(['a'])
  })
})
