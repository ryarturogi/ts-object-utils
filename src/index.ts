export { deepClone } from './clone.ts'
export { averageBy, countBy, groupBy, keyBy, maxBy, minBy, sumBy } from './collect.ts'
export { type Change, diff } from './diff.ts'
export { isEmpty, isEqual, isSubset } from './equal.ts'
export { isPlainObject } from './internal.ts'
export { defaults, mergeDeep, mergeDeepWith } from './merge.ts'
export {
  flattenObject,
  getObjectPaths,
  getPathValue,
  hasPath,
  removePath,
  setPathValue,
  unflattenObject,
} from './path.ts'
export {
  cleanObject,
  every,
  findEntry,
  findKey,
  findValue,
  omit,
  omitBy,
  pick,
  pickBy,
  some,
} from './select.ts'
export { invert, mapKeys, mapValues, renameProperties } from './transform.ts'
export type { KeyOf, Path, PathSegments, PathValue, ValueOf } from './types.ts'
