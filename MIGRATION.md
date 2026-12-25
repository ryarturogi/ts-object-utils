# From version 1 to version 2

## Update for the security fix

In version 1, `mergeDeep` and `mergeDeepWith` could change every object in your program when they merged parsed JSON with a `__proto__` key. This is known as prototype pollution. Version 2 ignores that key. If you cannot move to version 2 yet, install 1.1.2, which has only this fix.

## What works differently

| In version 1                                                        | In version 2                                                   |
| ------------------------------------------------------------------- | -------------------------------------------------------------- |
| Many functions changed the object you passed in                     | Every function returns a new one, so use the result            |
| `isEqual` and `isSubset` compared only the first level              | They compare every level                                       |
| `isEmpty({ a: 0 })` was `true`                                      | It is `false`: the object has a property                       |
| `cleanObject` changed your object                                   | It returns a clean copy                                        |
| `flattenObject` lost dates, `null` and empty objects                | It keeps them                                                  |
| `deepClone` failed on circular references and emptied maps and sets | It copies them                                                 |
| Functions accepted `undefined` instead of an object                 | They throw a `TypeError`. Use `obj ?? {}` if it can be missing |
| `getObjectPaths` skipped circular references                        | It throws and names the path                                   |
| `require('ts-object-utilities')` on any Node                        | Needs Node 22.12 or later                                      |

## What to use instead

Version 2 drops the functions that JavaScript already has and the ones that were repeated.

| Removed                                         | Use                                                               |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| `getNested`, `getObjectBranch`                  | `getPathValue`                                                    |
| `setNested`                                     | `setPathValue`                                                    |
| `extractProperties(obj, keys)`                  | `pick(obj, keys)`                                                 |
| `extractProperty(obj, key)`                     | `const { key, ...rest } = obj`                                    |
| `renameProperty(obj, a, b)`                     | `renameProperties(obj, { [a]: b })`                               |
| `transformProperties(obj, fn)`                  | `mapValues(obj, fn)`                                              |
| `transformProperty(obj, key, fn)`               | `{ ...obj, [key]: fn(obj[key]) }`                                 |
| `transformKeys(obj, fn)`                        | `mapKeys(obj, fn)`                                                |
| `transformKey(obj, key, fn)`                    | `renameProperties(obj, { [key]: fn(key) })`                       |
| `getObjectMatching`, `filterObject`             | `pickBy`                                                          |
| `getObjectMismatches`                           | `omitBy`                                                          |
| `pickDefined(obj)`                              | `omitBy(obj, (value) => value === undefined)`                     |
| `pickFalsy(obj)`, which kept the truthy values  | `pickBy(obj, Boolean)`                                            |
| `pickTruthy(obj)`, which kept the falsy values  | `omitBy(obj, Boolean)`                                            |
| `mergeWith`                                     | `mergeDeepWith`                                                   |
| `getObjectChanges(a, b)`                        | `diff(a, b)`                                                      |
| `difference(a, b)`, `getObjectDifference(a, b)` | `omitBy(a, (_, key) => key in b)`                                 |
| `intersection(a, b)`                            | `pickBy(a, (value, key) => b[key] === value)`                     |
| `pluck(list, key)`                              | `list.map((item) => item[key])`                                   |
| `getObjectLeaves(obj)`                          | `Object.values(flattenObject(obj))`                               |
| `toPairs`, `getObjectEntries`                   | `Object.entries`                                                  |
| `fromPairs`                                     | `Object.fromEntries`                                              |
| `getObjectKeys`, `getEnumKeys`                  | `Object.keys`                                                     |
| `getObjectValues`, `getEnumValues`              | `Object.values`                                                   |
| `getNonEnumKeys`, `getNonEnumValues`            | `Object.getOwnPropertyNames`                                      |
| `count`, `getObjectSize`                        | `Object.keys(obj).length`                                         |
| `sliceObject(obj, start, end)`                  | `Object.fromEntries(Object.entries(obj).slice(start, end))`       |
| `forEachObject(obj, fn)`                        | `for (const [key, value] of Object.entries(obj))`                 |
| `getObjectPrototype`, `setObjectPrototype`      | `Object.getPrototypeOf`, `Object.setPrototypeOf`                  |
| `getObjectInherited`, `getObjectNonInherited`   | `Object.hasOwn` in a loop, or `{ ...obj }`                        |
| `removeObjectCircularReferences`                | `deepClone` keeps them. For JSON, remove them where they are made |
