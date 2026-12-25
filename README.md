# ts-object-utilities

Object utilities for TypeScript. Your editor completes the paths, nothing you pass in is changed, and merging data from a request is safe.

[![npm](https://img.shields.io/npm/v/ts-object-utilities)](https://www.npmjs.com/package/ts-object-utilities) [![CI](https://github.com/ryarturogi/ts-object-utils/actions/workflows/ci.yml/badge.svg)](https://github.com/ryarturogi/ts-object-utils/actions/workflows/ci.yml)

```sh
npm install ts-object-utilities
```

```ts
import { diff, getPathValue, mergeDeep, setPathValue } from 'ts-object-utilities'

const order = { id: 7, customer: { name: 'Ana' }, lines: [{ sku: 'A1', qty: 2 }] }

getPathValue(order, 'lines.0.qty') // => 2

const next = setPathValue(order, 'customer.name', 'Luis')
order.customer.name // => 'Ana'

diff(order, next) // => [{ type: 'changed', path: ['customer', 'name'], before: 'Ana', after: 'Luis' }]

mergeDeep({ server: { port: 80, host: 'a' } }, { server: { port: 443 } }) // => { server: { port: 443, host: 'a' } }
```

- **Typed paths.** `getPathValue(order, 'lines.0.qty')` is a `number | undefined`, and the editor suggests every path as you type.
- **No mutation.** Every function returns a new object. `setPathValue` copies only what is on the path.
- **Safe with untrusted data.** No function can write to `Object.prototype`.
- **No dependencies.** Import one function and your bundler drops the rest.

It needs Node 22.12 or later, or any current browser. It is an ES module, and `require()` works too on those versions of Node.

## Functions

### Paths

| Function                            | What it does                                                   |
| ----------------------------------- | -------------------------------------------------------------- |
| `getPathValue(obj, path)`           | Reads the value at a path. `undefined` when a step is missing. |
| `hasPath(obj, path)`                | Whether the path exists, even if its value is `undefined`.     |
| `setPathValue(obj, path, value)`    | Returns a copy with that value. Creates the missing steps.     |
| `removePath(obj, path)`             | Returns a copy without that property or array item.            |
| `flattenObject(obj, separator?)`    | Turns nested data into one level, with paths as keys.          |
| `unflattenObject(flat, separator?)` | Undoes `flattenObject`.                                        |
| `getObjectPaths(obj, separator?)`   | Lists every path that leads to a value.                        |

A path is a string with dots, or a list when a key contains a dot:

```ts
import { flattenObject, getPathValue } from 'ts-object-utilities'

getPathValue({ 'example.com': { visits: 3 } }, ['example.com', 'visits']) // => 3

flattenObject({ user: { name: 'Ana', tags: ['a', 'b'] } }) // => { 'user.name': 'Ana', 'user.tags.0': 'a', 'user.tags.1': 'b' }
```

### Clone, compare and merge

| Function                                     | What it does                                                          |
| -------------------------------------------- | --------------------------------------------------------------------- |
| `deepClone(value)`                           | Copies data at every level, circular references included.             |
| `isEqual(a, b)`                              | Compares at every level, including dates, maps, sets and binary data. |
| `isSubset(value, subset)`                    | Whether `value` has everything in `subset`.                           |
| `diff(before, after)`                        | Lists what was added, removed and changed, with its path.             |
| `mergeDeep(target, ...sources)`              | Merges plain objects at every level. Arrays are replaced.             |
| `mergeDeepWith(resolve, target, ...sources)` | The same, and you decide each conflict.                               |
| `defaults(obj, values)`                      | Fills in what is missing or `undefined`.                              |

`deepClone` copies plain objects, arrays, maps, sets, dates, regular expressions and binary data. It shares functions and class instances, because a copy of their properties would not work like the original.

```ts
import { mergeDeepWith } from 'ts-object-utilities'

const join = (a: unknown, b: unknown) => (Array.isArray(a) && Array.isArray(b) ? [...a, ...b] : b)

mergeDeepWith(join, { tags: ['a'] }, { tags: ['b'] }) // => { tags: ['a', 'b'] }
```

### Select and transform

| Function                                  | What it does                                               |
| ----------------------------------------- | ---------------------------------------------------------- |
| `pick(obj, keys)` / `omit(obj, keys)`     | Keeps or drops properties by name.                         |
| `pickBy(obj, test)` / `omitBy(obj, test)` | Keeps or drops properties by a test.                       |
| `cleanObject(obj)`                        | Drops `null` and `undefined`. Keeps `0`, `''` and `false`. |
| `mapValues(obj, fn)` / `mapKeys(obj, fn)` | Replaces every value or every key.                         |
| `renameProperties(obj, names)`            | Renames properties and keeps their order.                  |
| `invert(obj)`                             | Swaps keys and values.                                     |
| `findKey`, `findValue`, `findEntry`       | The first property that passes a test.                     |
| `some`, `every`                           | Whether one or all properties pass a test.                 |

### Collect

`groupBy`, `countBy`, `keyBy`, `sumBy`, `averageBy`, `minBy` and `maxBy` take an object and a function that reads each value:

```ts
import { countBy, sumBy } from 'ts-object-utilities'

const stock = { apples: 3, pears: 0, plums: 5 }

sumBy(stock, (units) => units) // => 8

countBy(stock, (units) => (units > 0 ? 'available' : 'sold out')) // => { available: 2, 'sold out': 1 }
```

`isEmpty(obj)` and `isPlainObject(value)` are there too.

## Coming from version 1

Version 2 fixes a security hole in `mergeDeep` and no longer changes the objects you pass in. [MIGRATION.md](MIGRATION.md) lists every change with its replacement.

## Contributing

`pnpm install`, then `pnpm check` runs what CI runs: lint, types, tests at 100% coverage and a check of the package. The examples on this page are tests as well.

## License

[MIT](LICENSE)
