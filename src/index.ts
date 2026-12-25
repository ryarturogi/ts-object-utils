import { isObject } from './helpers'

export function deepClone(obj: any) {
  let copy: any

  // Handle the 3 simple types, and null or undefined
  if (obj === null || typeof obj !== 'object') return obj

  // Handle Date
  if (obj instanceof Date) {
    copy = new Date()
    copy.setTime(obj.getTime())
    return copy
  }

  // Handle Function
  if (typeof obj === 'function') {
    copy = obj.bind({})
    return copy
  }

  // Handle Array
  if (obj instanceof Array) {
    copy = []
    for (let i = 0, len = obj.length; i < len; i++) {
      copy[i] = deepClone(obj[i])
    }
    return copy
  }

  // Handle Object
  if (obj instanceof Object) {
    copy = {}
    for (let attr in obj) {
      if (obj.hasOwnProperty(attr)) copy[attr] = deepClone(obj[attr])
    }
    return copy
  }
}

export function getPathValue(obj: any, path: string): any {
  if (!obj) {
    return undefined
  }
  const parts = path.split('.')
  let current = obj
  for (let i = 0; i < parts.length; i++) {
    if (!current.hasOwnProperty(parts[i])) {
      return undefined
    }
    current = current[parts[i]]
  }
  return current
}

export function setPathValue(obj: any, path: string, value: any): any {
  if (!obj) return undefined
  const parts = path.split('.')
  let current = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current.hasOwnProperty(parts[i])) {
      current[parts[i]] = {}
    }
    current = current[parts[i]]
  }
  current[parts[parts.length - 1]] = value
  return obj
}

export function removePath(obj: any, path: string): any {
  if (!obj) {
    return undefined
  }
  const parts = path.split('.')
  let current = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current.hasOwnProperty(parts[i])) {
      return obj
    }
    current = current[parts[i]]
  }
  delete current[parts[parts.length - 1]]
  return obj
}

export function renameProperties(
  obj: any,
  renameMap: { [oldName: string]: string }
): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  const newObj = { ...obj }
  for (const oldName in renameMap) {
    if (
      renameMap.hasOwnProperty(oldName) &&
      newObj.hasOwnProperty(oldName) &&
      oldName !== renameMap[oldName]
    ) {
      newObj[renameMap[oldName]] = newObj[oldName]
      delete newObj[oldName]
    }
  }
  return newObj
}

export function renameProperty(
  obj: any,
  oldName: string,
  newName: string
): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  if (obj.hasOwnProperty(oldName) && oldName !== newName) {
    obj[newName] = obj[oldName]
    delete obj[oldName]
  }
  return obj
}

export function transformProperties(
  obj: any,
  transformFn: (value: any) => any
): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      obj[key] = transformFn(obj[key])
    }
  }
  return obj
}

export function transformProperty(
  obj: any,
  property: string,
  transformFn: (value: any) => any
): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  if (obj.hasOwnProperty(property)) {
    obj[property] = transformFn(obj[property])
  }
  return obj
}

export function extractProperties(obj: any, properties: string[]): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  const extracted: any = {}
  properties.forEach((property) => {
    if (obj.hasOwnProperty(property)) {
      extracted[property] = obj[property]
    }
  })
  return extracted
}

export function extractProperty(obj: any, property: string): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  if (obj.hasOwnProperty(property)) {
    const extracted = obj[property]
    delete obj[property]
    return extracted
  }
  return undefined
}

export function defaults(obj: any, defaultValues: any): any {
  if (
    obj === undefined ||
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return obj
  }
  for (const key in defaultValues) {
    if (defaultValues.hasOwnProperty(key) && !obj.hasOwnProperty(key)) {
      obj[key] = defaultValues[key]
    }
  }
  return obj
}

export function cleanObject(obj: any): any {
  if (obj === undefined) {
    return undefined
  }
  if (
    obj === null ||
    typeof obj !== 'object' ||
    Object.prototype.toString.call(obj) !== '[object Object]'
  ) {
    return {}
  }

  for (const key in obj) {
    if (
      obj.hasOwnProperty(key) &&
      (obj[key] === undefined || obj[key] === null)
    ) {
      delete obj[key]
    }
  }
  if (Object.keys(obj).length === 0) {
    return {}
  }
  return obj
}

export function transformKeys(
  obj: any,
  transformFn: (key: string) => string
): any {
  if (!obj) return obj
  const newObj: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      newObj[transformFn(key)] = obj[key]
    }
  }
  return newObj
}

export function transformKey(
  obj: any,
  key: string,
  transformFn: (key: string) => string
): any {
  if (!obj) return obj
  if (obj.hasOwnProperty(key)) {
    const newKey = transformFn(key)
    const result = { ...obj }
    result[newKey] = obj[key]
    delete result[key]
    return result
  }
  return obj
}

export function groupBy(obj: any, groupFn: (value: any) => any): any {
  if (!obj) return obj
  const grouped: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const group = groupFn(obj[key])
      if (!grouped[group]) {
        grouped[group] = []
      }
      grouped[group].push(obj[key])
    }
  }
  return grouped
}

export function countBy(obj: any, countFn: (value: any) => any): any {
  if (!obj) {
    return obj
  }
  const counted: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const count = countFn(obj[key])
      if (!counted[count]) {
        counted[count] = 0
      }
      counted[count]++
    }
  }
  return counted
}

export function sumBy(obj: any, sumFn: (value: any) => number): number {
  let sum = 0
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      sum += sumFn(obj[key])
    }
  }
  return sum
}

export function averageBy(obj: any, averageFn: (value: any) => number): number {
  if (!obj || Object.keys(obj).length === 0) return 0
  let sum = 0
  let count = 0
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      sum += averageFn(obj[key])
      count++
    }
  }
  return sum / count
}

export function minBy(
  obj: any,
  minFn: (value: any) => number
): number | undefined {
  if (!obj || isEmpty(obj)) {
    return undefined
  }

  let minValue = Infinity
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = minFn(obj[key])
      if (value < minValue) {
        minValue = value
      }
    }
  }
  return minValue
}

export function maxBy(
  obj: any,
  maxFn: (value: any) => number
): number | undefined {
  if (!obj || Object.keys(obj).length === 0) {
    return undefined
  }
  let maxValue = -Infinity
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = maxFn(obj[key])
      if (value > maxValue) {
        maxValue = value
      }
    }
  }
  return maxValue
}

export function pluck(obj: any | any[], prop: string): any[] {
  const values = []
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      if (obj[i].hasOwnProperty(prop)) {
        values.push(obj[i][prop])
      }
    }
  } else {
    for (const key in obj) {
      if (obj.hasOwnProperty(key) && obj[key].hasOwnProperty(prop)) {
        values.push(obj[key][prop])
      }
    }
  }
  return values
}

export function pickBy(
  obj: any,
  pickFn: (value: any, key: string) => boolean
): any {
  const picked: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && pickFn(obj[key], key)) {
      picked[key] = obj[key]
    }
  }
  return picked
}

export function omitBy(
  obj: any,
  omitFn: (value: any, key: string) => boolean
): any {
  const omitted: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && !omitFn(obj[key], key)) {
      omitted[key] = obj[key]
    }
  }
  return omitted
}

export function mapKeys(obj: any, mapFn: (key: string) => string): any {
  const mapped: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = mapFn(key)
      mapped[newKey] = obj[key]
    }
  }
  return mapped
}

export function mapValues(obj: any, mapFn: (value: any) => any): any {
  const mapped: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      mapped[key] = mapFn(obj[key])
    }
  }
  return mapped
}

export function keyBy(
  obj: any,
  keyFn: (value: any, key: string) => string
): any {
  const keyed: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = keyFn(obj[key], key)
      keyed[newKey] = obj[key]
    }
  }
  return keyed
}

export function invert(obj: any): any {
  const inverted: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      inverted[obj[key]] = key
    }
  }
  return inverted
}

export function pickDefined(obj: any): any {
  return pickBy(obj, (value) => value !== undefined)
}

export function pickFalsy(obj: any): any {
  return omitBy(obj, (value) => !value)
}

export function pickTruthy(obj: any): any {
  return omitBy(obj, (value) => !!value)
}

export function mergeDeep(target?: any, ...sources: any[]): any {
  if (!sources.length && !target) return {}
  if (!sources.length) return target
  const source = sources.shift()

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (key === '__proto__') continue
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} })
        mergeDeep(target[key], source[key])
      } else {
        Object.assign(target, { [key]: source[key] })
      }
    }
  }

  return mergeDeep(target, ...sources)
}

export function mergeDeepWith(
  merger: (objValue: any, srcValue: any) => any,
  target?: any,
  ...sources: any[]
): any {
  if (!target && !sources.length) return {}
  if (!sources.length) return target
  const source = sources.shift()

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (key === '__proto__') continue
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} })
        mergeDeepWith(merger, target[key], source[key])
      } else {
        Object.assign(target, { [key]: merger(target[key], source[key]) })
      }
    }
  }

  return mergeDeepWith(merger, target, ...sources)
}

export function mergeWith(
  merger: (objValue: any, srcValue: any) => any,
  target?: any,
  ...sources: any[]
): any {
  if (!sources.length && !target) return {}
  if (!sources.length) return target
  const source = sources.shift()

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (key === '__proto__') continue
      Object.assign(target, { [key]: merger(target[key], source[key]) })
    }
  }

  return mergeWith(merger, target, ...sources)
}

export function difference(obj: any, ...values: any[]): any {
  if (values.length === 0) return obj
  const result: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (!values.some((val) => val.hasOwnProperty(key))) {
        result[key] = obj[key]
      }
    }
  }
  return result
}

export function intersection(obj: any, ...values: any[]): any {
  if (values.length === 0) return {}

  const result: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (values.every((val) => val[key] === obj[key])) {
        result[key] = obj[key]
      }
    }
  }
  return result
}

export function isSubset(obj: any, subset?: any): boolean {
  if (!subset) return false

  for (const key in subset) {
    if (subset.hasOwnProperty(key) && obj[key] !== subset[key]) {
      return false
    }
  }
  return true
}

export function isEqual(obj1: any, obj2: any): boolean {
  const keys1 = Object.keys(obj1)
  const keys2 = Object.keys(obj2)
  if (keys1.length !== keys2.length) return false

  for (let i = 0; i < keys1.length; i++) {
    const key = keys1[i]
    if (obj1[key] !== obj2[key]) return false
  }
  return true
}

export function isEmpty(obj: any): boolean {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && obj[key]) {
      return false
    }
  }
  return true
}

export function count(obj: any) {
  if (typeof obj !== 'object') return 0
  return Object.keys(obj).length
}

export function fromPairs(pairs: Array<[string, any]>): any {
  const obj: any = {}
  for (let i = 0; i < pairs.length; i++) {
    obj[pairs[i][0]] = pairs[i][1]
  }
  return obj
}

export function toPairs(obj: any): Array<[string, any]> {
  const pairs: any = []
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      pairs.push([key, obj[key]])
    }
  }
  return pairs
}

export function sliceObject(obj: any, start: number, end: number): any {
  const keys: any[] = Object.keys(obj)
  if (start === keys.length && end === keys.length) {
    return obj
  }
  const sliced: any = {}
  for (let i = start; i < end; i++) {
    sliced[keys[i]] = obj[keys[i]]
  }
  return sliced
}

export function findKey(
  obj: any,
  predicate: (value: any, key: string) => boolean
): string | undefined {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && predicate(obj[key], key)) {
      return key
    }
  }
  return undefined
}

export function findValue(
  obj: any,
  predicate: (value: any, key: string) => boolean
): any | undefined {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && predicate(obj[key], key)) {
      return obj[key]
    }
  }
  return undefined
}

export function findEntry(
  obj: any,
  predicate: (value: any, key: string) => boolean
): [string, any] | undefined {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && predicate(obj[key], key)) {
      return [key, obj[key]]
    }
  }
  return undefined
}

export function some(
  obj: any,
  predicate: (value: any, key: string) => boolean
): boolean {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && predicate(obj[key], key)) {
      return true
    }
  }
  return false
}

export function every(
  obj: any,
  predicate: (value: any, key: string) => boolean
): boolean {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && !predicate(obj[key], key)) {
      return false
    }
  }
  return true
}

export function filterObject(
  obj: any,
  predicate: (value: any, key: string) => boolean
): any {
  const filtered: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && predicate(obj[key], key)) {
      filtered[key] = obj[key]
    }
  }
  return filtered
}

export function forEachObject(
  obj: any,
  iteratee: (value: any, key: string) => void
): void {
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      iteratee(obj[key], key)
    }
  }
}

export function flattenObject(obj: any, separator: string = '.'): any {
  if (typeof obj !== 'object') return {}
  const flattened: any = {}
  function step(currentObject: any, currentKey: string) {
    for (const key in currentObject) {
      if (currentObject.hasOwnProperty(key)) {
        const newKey = currentKey ? `${currentKey}${separator}${key}` : key
        if (typeof currentObject[key] === 'object') {
          step(currentObject[key], newKey)
        } else {
          flattened[newKey] = currentObject[key]
        }
      }
    }
  }
  step(obj, '')
  return flattened
}

export function getEnumKeys(obj: any): string[] {
  if (typeof obj !== 'object') return []

  const keys = Object.keys(obj)
  return keys.filter((key) => obj.propertyIsEnumerable(key))
}

export function getEnumValues(obj: any): any[] {
  if (typeof obj !== 'object') return []
  return getEnumKeys(obj).map((key) => obj[key])
}

export function getNested(obj: any, path: any): any {
  const keys = path.split('.')
  let value = obj
  for (let i = 0; i < keys.length; i++) {
    value = value[keys[i]]
    if (value === undefined) {
      break
    }
  }
  return value
}

export function getNonEnumKeys(obj: any): string[] {
  if (typeof obj !== 'object') return []

  const allKeys = Object.getOwnPropertyNames(obj)
  const enumKeys = Object.keys(obj)

  return allKeys.filter((key) => !enumKeys.includes(key))
}

export function getNonEnumValues(obj: any): any[] {
  if (typeof obj !== 'object') return []
  return Object.getOwnPropertyNames(obj)
    .filter((key) => !obj.propertyIsEnumerable(key))
    .map((key) => obj[key])
}

export function getObjectBranch(obj: any, path: any): any {
  const keys = path.split('.')
  let branch = obj
  for (let i = 0; i < keys.length; i++) {
    if (branch.hasOwnProperty(keys[i])) {
      branch = branch[keys[i]]
    } else {
      return {}
    }
  }
  return branch
}

export function getObjectChanges(obj1: any, obj2: any): any {
  if (
    obj1 === null ||
    obj1 === undefined ||
    obj2 === null ||
    obj2 === undefined
  )
    return {}
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return {}

  const result: any = {}
  const keys1 = Object.keys(obj1)
  const keys2 = Object.keys(obj2)

  keys1.forEach((key) => {
    if (!keys2.includes(key)) {
      result[key] = obj1[key]
    } else if (obj1[key] !== obj2[key]) {
      result[key] = obj2[key]
    }
  })

  keys2.forEach((key) => {
    if (!keys1.includes(key) && obj2[key] !== undefined) {
      result[key] = obj2[key]
    }
  })
  return result
}

export function getObjectDifference(obj1: any, obj2: any): any {
  const difference: any = {}
  for (const key in obj1) {
    if (obj1.hasOwnProperty(key) && !obj2.hasOwnProperty(key)) {
      difference[key] = obj1[key]
    }
  }
  return difference
}

export function getObjectEntries(obj: any): Array<[string, any]> {
  if (typeof obj !== 'object' || obj === null) return []
  return Object.entries(obj)
}

export function getObjectInherited(obj: any): any {
  const inherited: any = {}
  for (const key in obj) {
    if (!obj.hasOwnProperty(key)) {
      inherited[key] = obj[key]
    }
  }
  return inherited
}

export function getObjectKeys(obj: any): string[] {
  if (typeof obj !== 'object' || obj === null) return []
  return Object.keys(obj)
}

export function getObjectLeaves(obj: any): any[] {
  const leaves: any[] = []
  if (typeof obj !== 'object' || obj === null) return leaves
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (typeof obj[key] === 'object') {
        leaves.push(...getObjectLeaves(obj[key]))
      } else {
        leaves.push(obj[key])
      }
    }
  }
  return leaves
}

export function getObjectMatching(obj: any, fn: (val: any) => boolean): object {
  if (typeof obj !== 'object' || obj === null) return {}
  const result: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && fn(obj[key])) {
      result[key] = obj[key]
    }
  }
  return result
}

export function getObjectMismatches(
  obj: any,
  fn: (val: any) => boolean
): object {
  if (typeof obj !== 'object' || obj === null) return {}

  const mismatches: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && !fn(obj[key])) {
      mismatches[key] = obj[key]
    }
  }
  return mismatches
}

export function getObjectNonInherited(obj: any): any {
  if (typeof obj !== 'object' || obj === null) return {}

  const nonInherited: any = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      nonInherited[key] = obj[key]
    }
  }
  return nonInherited
}

export function getObjectPaths(
  obj: any,
  path: string = '',
  cache: any[] = []
): string[] {
  if (typeof obj !== 'object' || obj === null) return []
  const paths: string[] = []
  if (cache.includes(obj)) return paths
  cache.push(obj)
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const currentPath = path ? `${path}.${key}` : key
      if (typeof obj[key] === 'object') {
        paths.push(...getObjectPaths(obj[key], currentPath, cache))
      } else {
        paths.push(currentPath)
      }
    }
  }
  return paths
}

export function getObjectPrototype(obj: any): any | null {
  if (typeof obj !== 'object') {
    return null
  }
  return Object.getPrototypeOf(obj)
}

export function getObjectSize(obj: any): number {
  return typeof obj === 'object' && obj !== null ? Object.keys(obj).length : 0
}

export function getObjectValues(obj: any): any[] {
  return Object.values(obj)
}

export function removeObjectCircularReferences(
  obj: any,
  cache: any[] = []
): any {
  if (obj && typeof obj === 'object') {
    if (cache.includes(obj)) {
      return undefined
    }
    cache.push(obj)
    Object.keys(obj).forEach((key) => {
      obj[key] = removeObjectCircularReferences(obj[key], cache)
    })
  }
  return obj
}

export function setNested(obj: any, path: any, value: any): any {
  const pathArray = path.split('.')
  let current = obj
  for (let i = 0; i < pathArray.length - 1; i++) {
    if (!Object.prototype.hasOwnProperty.call(current, pathArray[i])) {
      current[pathArray[i]] = {}
    }
    current = current[pathArray[i]]
  }
  current[pathArray[pathArray.length - 1]] = value
  return obj
}

export function setObjectPrototype(obj: any, proto: any): any {
  return Object.setPrototypeOf(obj, proto)
}
