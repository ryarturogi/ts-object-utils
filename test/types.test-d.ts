import { describe, expectTypeOf, it } from 'vitest'
import {
  cleanObject,
  defaults,
  getPathValue,
  invert,
  mapValues,
  mergeDeep,
  omit,
  type Path,
  pick,
  renameProperties,
  setPathValue,
} from '../src/index.ts'

interface Order {
  id: number
  customer: { name: string; email?: string }
  lines: { sku: string; qty: number }[]
}
declare const order: Order

describe('paths', () => {
  it('lists every path', () => {
    expectTypeOf<Path<{ a: { b: Date } }>>().toEqualTypeOf<'a' | 'a.b'>()
    expectTypeOf<'lines.0.qty'>().toExtend<Path<Order>>()
    expectTypeOf<'customer.nmae'>().not.toExtend<Path<Order>>()
  })
  it('knows the type at a path', () => {
    expectTypeOf(getPathValue(order, 'customer.name')).toEqualTypeOf<string>()
    expectTypeOf(getPathValue(order, 'customer.email')).toEqualTypeOf<string | undefined>()
    expectTypeOf(getPathValue(order, 'lines.0.qty')).toEqualTypeOf<number | undefined>()
    expectTypeOf(getPathValue(order, 'customer.nmae')).toEqualTypeOf<unknown>()
    expectTypeOf(setPathValue(order, 'id', 2)).toEqualTypeOf<Order>()
  })
  it('stops at a type that contains itself', () => {
    interface Tree {
      name: string
      children: Tree[]
    }
    expectTypeOf(getPathValue({} as Tree, 'children.0.name')).toEqualTypeOf<string | undefined>()
  })
})

describe('results', () => {
  it('follows the shape of what goes in', () => {
    expectTypeOf(pick(order, ['id'])).toEqualTypeOf<Pick<Order, 'id'>>()
    expectTypeOf(omit(order, ['id'])).toEqualTypeOf<Omit<Order, 'id'>>()
    expectTypeOf(mapValues({ a: 1 }, String)).toEqualTypeOf<{ a: string }>()
    expectTypeOf(renameProperties({ a: 1, b: '' }, { a: 'x' })).toEqualTypeOf<{
      x: number
      b: string
    }>()
    expectTypeOf(invert({ yes: 'y' })).toEqualTypeOf<{ readonly y: 'yes' }>()
    expectTypeOf(cleanObject({ a: 1 as number | null }).a).toEqualTypeOf<number | undefined>()
    expectTypeOf(mergeDeep({ a: { b: 1 } }, { a: { c: '' } }).a.c).toEqualTypeOf<string>()
    expectTypeOf(defaults({} as { a?: number }, { a: 1 }).a).toEqualTypeOf<number>()
  })
})
