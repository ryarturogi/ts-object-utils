import {
  averageBy,
  cleanObject,
  count,
  countBy,
  deepClone,
  defaults,
  difference,
  every,
  extractProperties,
  extractProperty,
  findEntry,
  findKey,
  findValue,
  flattenObject,
  fromPairs,
  getEnumKeys,
  getEnumValues,
  getNested,
  getNonEnumKeys,
  getNonEnumValues,
  getObjectBranch,
  getObjectChanges,
  getObjectDifference,
  getObjectEntries,
  getObjectInherited,
  getObjectKeys,
  getObjectLeaves,
  getObjectMatching,
  getObjectMismatches,
  getObjectNonInherited,
  getObjectPaths,
  getObjectPrototype,
  getObjectSize,
  getObjectValues,
  groupBy,
  intersection,
  invert,
  isEmpty,
  isEqual,
  isSubset,
  keyBy,
  mapKeys,
  mapValues,
  maxBy,
  mergeDeep,
  mergeDeepWith,
  mergeWith,
  minBy,
  omitBy,
  pickBy,
  pickDefined,
  pickFalsy,
  pickTruthy,
  pluck,
  removeObjectCircularReferences,
  removePath,
  renameProperties,
  renameProperty,
  setNested,
  setObjectPrototype,
  setPathValue,
  sliceObject,
  some,
  sumBy,
  toPairs,
  transformKey,
  transformKeys,
  transformProperties,
  transformProperty,
} from '../src/index'

describe('deepClone', () => {
  it('should create a deep copy of an object', () => {
    const obj = { a: 1, b: { c: 2 } }
    const clone = deepClone(obj)
    expect(clone).toEqual(obj)
    expect(clone).not.toBe(obj)
    expect(clone.b).not.toBe(obj.b)
  })

  it('should create a deep copy of an array', () => {
    const arr = [{ a: 1 }, { b: 2 }]
    const clone = deepClone(arr)
    expect(clone).toEqual(arr)
    expect(clone).not.toBe(arr)
    expect(clone[0]).not.toBe(arr[0])
  })

  it('should return the original value if the value is not an object or array', () => {
    const value = 1
    const clone = deepClone(value)
    expect(clone).toEqual(value)
    expect(clone).toBe(value)
  })
})

describe('setPathValue', () => {
  it('should set the value at a specific path in an object', () => {
    const obj = { a: { b: { c: 1 } } }
    const newObj = setPathValue(obj, 'a.b.c', 2)
    expect(newObj).toEqual({ a: { b: { c: 2 } } })
  })

  it('should create nested objects if the path does not exist in the object', () => {
    const obj = { a: { b: { c: 1 } } }
    const newObj = setPathValue(obj, 'a.b.d.e', 2)
    expect(newObj).toEqual({ a: { b: { c: 1, d: { e: 2 } } } })
  })

  it('should return the original object if the object is undefined', () => {
    expect(setPathValue(undefined, 'a.b.c', 2)).toBe(undefined)
  })
})

describe('removePath', () => {
  it('should remove a specific path from an object', () => {
    const obj = { a: { b: { c: 1 } } }
    const newObj = removePath(obj, 'a.b.c')
    expect(newObj).toEqual({ a: { b: {} } })
  })

  it('should return the original object if the path does not exist in the object', () => {
    const obj = { a: { b: { c: 1 } } }
    const newObj = removePath(obj, 'a.b.d')
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(removePath(undefined, 'a.b.c')).toBe(undefined)
  })
})

describe('renameProperties', () => {
  it('should rename the properties of an object', () => {
    const obj = { a: 1, b: 2 }
    const newObj = renameProperties(obj, { a: 'x', b: 'y' })
    expect(newObj).toEqual({ x: 1, y: 2 })
  })

  it('should return the original object if no properties need to be renamed', () => {
    const obj = { a: 1, b: 2 }
    const newObj = renameProperties(obj, {})
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(renameProperties(undefined, { a: 'x', b: 'y' })).toBe(undefined)
  })
})

describe('renameProperty', () => {
  it('should rename a specific property of an object', () => {
    const obj = { a: 1, b: 2 }
    const newObj = renameProperty(obj, 'a', 'x')
    expect(newObj).toEqual({ x: 1, b: 2 })
  })

  it('should return the original object if the property does not exist in the object', () => {
    const obj = { a: 1, b: 2 }
    const newObj = renameProperty(obj, 'c', 'x')
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(renameProperty(undefined, 'a', 'x')).toBe(undefined)
  })
})

describe('transformProperties', () => {
  it('should transform the properties of an object using a provided function', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformProperties(obj, (val) => val * 2)
    expect(newObj).toEqual({ a: 2, b: 4 })
  })

  it('should return the original object if the function returns the same value', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformProperties(obj, (val) => val)
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(transformProperties(undefined, (val) => val * 2)).toBe(undefined)
  })
})

describe('transformProperty', () => {
  it('should transform a specific property of an object using a provided function', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformProperty(obj, 'a', (val) => val * 2)
    expect(newObj).toEqual({ a: 2, b: 2 })
  })

  it('should return the original object if the property does not exist in the object', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformProperty(obj, 'c', (val) => val * 2)
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(transformProperty(undefined, 'a', (val) => val * 2)).toBe(undefined)
  })
})

describe('extractProperties', () => {
  it("should create a new object with a subset of an object's properties", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const newObj = extractProperties(obj, ['a', 'c'])
    expect(newObj).toEqual({ a: 1, c: 3 })
  })

  it('should return an empty object if no properties are provided', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const newObj = extractProperties(obj, [])
    expect(newObj).toEqual({})
  })

  it('should return the original object if the object is undefined', () => {
    expect(extractProperties(undefined, ['a', 'c'])).toBe(undefined)
  })
})

describe('extractProperty', () => {
  it('should retrieve the value of a specific property in an object and remove it from the original object', () => {
    const obj = { a: 1, b: 2 }
    const value = extractProperty(obj, 'a')
    expect(value).toBe(1)
    expect(obj).toEqual({ b: 2 })
  })

  it('should return undefined if the property does not exist in the object', () => {
    const obj = { a: 1, b: 2 }
    const value = extractProperty(obj, 'c')
    expect(value).toBe(undefined)
  })

  it('should return the original object if the object is undefined', () => {
    expect(extractProperty(undefined, 'a')).toBe(undefined)
  })
})

describe('defaults', () => {
  it('should fill in any missing properties in an object with provided default values', () => {
    const obj = { a: 1 }
    const defaultsObj = { a: 2, b: 3 }
    const newObj = defaults(obj, defaultsObj)
    expect(newObj).toEqual({ a: 1, b: 3 })
  })

  it('should return the original object if no default values are provided', () => {
    const obj = { a: 1 }
    const newObj = defaults(obj, {})
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(defaults(undefined, { a: 1, b: 2 })).toBe(undefined)
  })
})

describe('cleanObject', () => {
  it('should remove any properties with undefined or null values from an object', () => {
    const obj = { a: 1, b: undefined, c: null, d: 4 }
    const newObj = cleanObject(obj)
    expect(newObj).toEqual({ a: 1, d: 4 })
  })

  it('should return an empty object if all properties have undefined or null values', () => {
    const obj = { a: undefined, b: null }
    const newObj = cleanObject(obj)
    expect(newObj).toEqual({})
  })

  it('should return the original object if the object is undefined', () => {
    expect(cleanObject(undefined)).toBe(undefined)
  })
})

describe('transformKeys', () => {
  it('should transform the keys of an object using a provided function', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformKeys(obj, (key) => key.toUpperCase())
    expect(newObj).toEqual({ A: 1, B: 2 })
  })

  it('should return the original object if the function returns the same key', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformKeys(obj, (key) => key)
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(transformKeys(undefined, (key) => key.toUpperCase())).toBe(undefined)
  })
})

describe('transformKey', () => {
  it('should transform a specific key of an object using a provided function', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformKey(obj, 'a', (key) => key.toUpperCase())
    expect(newObj).toEqual({ A: 1, b: 2 })
  })

  it('should return the original object if the property does not exist in the object', () => {
    const obj = { a: 1, b: 2 }
    const newObj = transformKey(obj, 'c', (key) => key.toUpperCase())
    expect(newObj).toEqual(obj)
  })

  it('should return the original object if the object is undefined', () => {
    expect(transformKey(undefined, 'a', (key) => key.toUpperCase())).toBe(
      undefined
    )
  })
})

describe('groupBy', () => {
  it("should group an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const grouped = groupBy(obj, (val) => val > 1)
    expect(grouped).toEqual({
      false: [1],
      true: [2, 3],
    })
  })

  it('should return an empty object if the object is empty', () => {
    expect(groupBy({}, (val) => val > 1)).toEqual({})
  })

  it('should return the original object if the object is undefined', () => {
    expect(groupBy(undefined, (val) => val > 1)).toBe(undefined)
  })
})

describe('countBy', () => {
  it("should count an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const counted = countBy(obj, (val) => val > 1)
    expect(counted).toEqual({
      false: 1,
      true: 2,
    })
  })

  it('should return an empty object if the object is empty', () => {
    expect(countBy({}, (val) => val > 1)).toEqual({})
  })

  it('should return the original object if the object is undefined', () => {
    expect(countBy(undefined, (val) => val > 1)).toBe(undefined)
  })
})

describe('sumBy', () => {
  it("should sum an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const summed = sumBy(obj, (val) => val)
    expect(summed).toEqual(6)
  })

  it('should return 0 if the object is empty', () => {
    expect(sumBy({}, (val) => val)).toEqual(0)
  })

  it('should return 0 if the object is undefined', () => {
    expect(sumBy(undefined, (val) => val)).toEqual(0)
  })
})

describe('averageBy', () => {
  it("should calculate the average of an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const avg = averageBy(obj, (val) => val)
    expect(avg).toEqual(2)
  })

  it('should return 0 if the object is empty', () => {
    expect(averageBy({}, (val) => val)).toEqual(0)
  })

  it('should return 0 if the object is undefined', () => {
    expect(averageBy(undefined, (val) => val)).toEqual(0)
  })
})

describe('minBy', () => {
  it("should find the minimum value of an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const min = minBy(obj, (val) => val)
    expect(min).toEqual(1)
  })

  it('should return undefined if the object is empty', () => {
    expect(minBy({}, (val) => val)).toBe(undefined)
  })

  it('should return undefined if the object is undefined', () => {
    expect(minBy(undefined, (val) => val)).toBe(undefined)
  })
})

describe('maxBy', () => {
  it("should find the maximum value of an object's properties by the result of a provided function", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const max = maxBy(obj, (val) => val)
    expect(max).toEqual(3)
  })

  it('should return undefined if the object is empty', () => {
    expect(maxBy({}, (val) => val)).toBe(undefined)
  })

  it('should return undefined if the object is undefined', () => {
    expect(maxBy(undefined, (val) => val)).toBe(undefined)
  })
})

describe('pluck', () => {
  it('should retrieves the values of a specific property from an object or array of objects', () => {
    const obj = { a: { b: 1 }, c: { b: 2 }, d: { b: 3 } }
    const plucked = pluck(obj, 'b')
    expect(plucked).toEqual([1, 2, 3])
  })

  it('should return an empty array if the object is empty', () => {
    expect(pluck({}, 'b')).toEqual([])
  })

  it('should return an empty array if the object is undefined', () => {
    expect(pluck(undefined, 'b')).toEqual([])
  })
})

describe('pickBy', () => {
  it('should select properties from an object based on the result of a provided function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const picked = pickBy(obj, (val) => val > 1)
    expect(picked).toEqual({ b: 2, c: 3 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(pickBy({}, (val) => val > 1)).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(pickBy(undefined, (val) => val > 1)).toEqual({})
  })
})

describe('omitBy', () => {
  it('should remove properties from an object based on the result of a provided function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const omitted = omitBy(obj, (val) => val > 1)
    expect(omitted).toEqual({ a: 1 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(omitBy({}, (val) => val > 1)).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(omitBy(undefined, (val) => val > 1)).toEqual({})
  })
})

describe('mapKeys', () => {
  it('should create a new object with the keys transformed by a provided function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const mapped = mapKeys(obj, (key) => key.toUpperCase())
    expect(mapped).toEqual({ A: 1, B: 2, C: 3 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(mapKeys({}, (key) => key.toUpperCase())).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(mapKeys(undefined, (key) => key.toUpperCase())).toEqual({})
  })
})

describe('mapValues', () => {
  it('should create a new object with the values transformed by a provided function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const mapped = mapValues(obj, (val) => val * 2)
    expect(mapped).toEqual({ a: 2, b: 4, c: 6 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(mapValues({}, (val) => val * 2)).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(mapValues(undefined, (val) => val * 2)).toEqual({})
  })
})

describe('keyBy', () => {
  it("should create an object grouped by the result of a provided function on the object's keys", () => {
    const obj = { a: 1, b: 2, c: 3 }
    const grouped = keyBy(obj, (val) => (val % 2 === 0 ? 'even' : 'odd'))
    expect(grouped).toEqual({ even: 2, odd: 3 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(keyBy({}, (val) => (val % 2 === 0 ? 'even' : 'odd'))).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(keyBy(undefined, (val) => (val % 2 === 0 ? 'even' : 'odd'))).toEqual(
      {}
    )
  })
})

describe('invert', () => {
  it('should create a new object with the keys and values of the original object inverted', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const inverted = invert(obj)
    expect(inverted).toEqual({ 1: 'a', 2: 'b', 3: 'c' })
  })

  it('should return an empty object if the object is empty', () => {
    expect(invert({})).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(invert(undefined)).toEqual({})
  })
})

describe('pickDefined', () => {
  it('should remove properties with undefined values from the object', () => {
    const obj = { a: 1, b: undefined, c: 3 }
    const picked = pickDefined(obj)
    expect(picked).toEqual({ a: 1, c: 3 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(pickDefined({})).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(pickDefined(undefined)).toEqual({})
  })
})

describe('pickFalsy', () => {
  it('should remove properties with falsy values from the object', () => {
    const obj = { a: 1, b: 0, c: '', d: null, e: undefined, f: false }
    const picked = pickFalsy(obj)
    expect(picked).toEqual({ a: 1 })
  })

  it('should return an empty object if the object is empty', () => {
    expect(pickFalsy({})).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(pickFalsy(undefined)).toEqual({})
  })
})

describe('pickTruthy', () => {
  it('should remove properties with truthy values from the object', () => {
    const obj = { a: 1, b: 0, c: '', d: null, e: undefined, f: false }
    const picked = pickTruthy(obj)
    expect(picked).toEqual({ b: 0, c: '', d: null, e: undefined, f: false })
  })

  it('should return an empty object if the object is empty', () => {
    expect(pickTruthy({})).toEqual({})
  })

  it('should return an empty object if the object is undefined', () => {
    expect(pickTruthy(undefined)).toEqual({})
  })
})

describe('mergeDeep', () => {
  it('should merge the properties of multiple objects recursively', () => {
    const obj1 = { a: { b: 1, c: 2 } }
    const obj2 = { a: { b: 3, d: 4 } }
    const obj3 = { a: { e: 5 } }
    const merged = mergeDeep(obj1, obj2, obj3)
    expect(merged).toEqual({ a: { b: 3, c: 2, d: 4, e: 5 } })
  })

  it('should return the first object if only one object is provided', () => {
    const obj1 = { a: { b: 1, c: 2 } }
    expect(mergeDeep(obj1)).toEqual(obj1)
  })

  it('should return an empty object if no objects are provided', () => {
    expect(mergeDeep()).toEqual({})
  })
})

describe('mergeDeepWith', () => {
  it('should merge the properties of multiple objects recursively with a provided function', () => {
    const obj1 = { a: { b: 1, c: 2 } }
    const obj2 = { a: { b: 3, d: 4 } }
    const obj3 = { a: { e: 5 } }
    const customizer = (objValue: any, srcValue: any) => {
      if (typeof objValue === 'number' && typeof srcValue === 'number') {
        return (objValue as number) + (srcValue as number)
      }
      return srcValue
    }

    const merged = mergeDeepWith(customizer, obj1, obj2, obj3)
    expect(merged).toEqual({ a: { b: 4, c: 2, d: 4, e: 5 } })
  })

  it('should return the first object if only one object is provided', () => {
    const obj1 = { a: { b: 1, c: 2 } }
    expect(mergeDeepWith((a, b) => a + b, obj1)).toEqual(obj1)
  })

  it('should return an empty object if no objects are provided', () => {
    expect(mergeDeepWith((a, b) => a + b)).toEqual({})
  })
})

describe('mergeWith', () => {
  it('should merge the properties of multiple objects with a provided function', () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { b: 3, c: 4 }
    const obj3 = { c: 5, d: 6 }
    const customizer = (objValue: any, srcValue: any) => {
      if (typeof objValue === 'number' && typeof srcValue === 'number') {
        return (objValue as number) + (srcValue as number)
      }
      return srcValue
    }

    const merged = mergeWith(customizer, obj1, obj2, obj3)
    expect(merged).toEqual({ a: 1, b: 5, c: 9, d: 6 })
  })

  it('should return the first object if only one object is provided', () => {
    const obj1 = { a: 1, b: 2 }
    const customizer = (objValue: any, srcValue: any) => {
      if (typeof objValue === 'number' && typeof srcValue === 'number') {
        return (objValue as number) + (srcValue as number)
      }
      return srcValue
    }

    expect(mergeWith(customizer, obj1)).toEqual(obj1)
  })

  it('should return an empty object if no objects are provided', () => {
    const customizer = (objValue: any, srcValue: any) => {
      if (typeof objValue === 'number' && typeof srcValue === 'number') {
        return (objValue as number) + (srcValue as number)
      }
      return srcValue
    }

    expect(mergeWith(customizer)).toEqual({})
  })
})

describe('difference', () => {
  it('should return the difference between two objects', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { b: 3, c: 4, d: 5 }
    const differenceObj = difference(obj1, obj2)
    expect(differenceObj).toEqual({ a: 1 })
  })

  it('should return the first object if the second object is empty', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    expect(difference(obj1, {})).toEqual(obj1)
  })

  it('should return an empty object if the first object is empty', () => {
    const obj2 = { a: 1, b: 2, c: 3 }
    expect(difference({}, obj2)).toEqual({})
  })
})

describe('intersection', () => {
  it('should return the intersection between two objects', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { b: 2, c: 4, d: 5 }
    const intersectionObj = intersection(obj1, obj2)
    expect(intersectionObj).toEqual({ b: 2 })
  })

  it('should return an empty object if the objects have no shared properties', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { d: 4, e: 5, f: 6 }
    const intersectionObj = intersection(obj1, obj2)
    expect(intersectionObj).toEqual({})
  })

  it('should return an empty object if only one object is provided', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const intersectionObj = intersection(obj1)
    expect(intersectionObj).toEqual({})
  })
})

describe('isSubset', () => {
  it('should return true if an object is a subset of another object', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { a: 1, b: 2 }
    const result = isSubset(obj1, obj2)
    expect(result).toEqual(true)
  })

  it('should return false if an object is not a subset of another object', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { d: 4, e: 5, f: 6 }
    const result = isSubset(obj1, obj2)
    expect(result).toEqual(false)
  })

  it('should return false if only one object is provided', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const result = isSubset(obj1)
    expect(result).toEqual(false)
  })
})

describe('count', () => {
  it('should return the number of properties in an object', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = count(obj)
    expect(result).toEqual(3)
  })

  it('should return 0 if the object is empty', () => {
    const obj = {}
    const result = count(obj)
    expect(result).toEqual(0)
  })

  it('should return 0 if the input is not an object', () => {
    const obj = 'string'
    const result = count(obj)
    expect(result).toEqual(0)
  })
})

describe('every', () => {
  it('should return true if all properties satisfy the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 0
    const result = every(obj, predicate)
    expect(result).toEqual(true)
  })

  it('should return false if at least one property does not satisfy the predicate', () => {
    const obj = { a: 1, b: 2, c: -3 }
    const predicate = (val: any) => val > 0
    const result = every(obj, predicate)
    expect(result).toEqual(false)
  })

  it('should return false if the input is not an object', () => {
    const obj = 'string'
    const predicate = (val: any) => val > 0
    const result = every(obj, predicate)
    expect(result).toEqual(false)
  })
})

describe('findEntry', () => {
  it('should return the first key-value pair that satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 1
    const result = findEntry(obj, predicate)
    expect(result).toEqual(['b', 2])
  })

  it('should return undefined if no key-value pair satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 3
    const result = findEntry(obj, predicate)
    expect(result).toEqual(undefined)
  })

  it('should return undefined if the input is not an object', () => {
    const obj = 'string'
    const predicate = (val: any) => val > 1
    const result = findEntry(obj, predicate)
    expect(result).toEqual(undefined)
  })
})

describe('findKey', () => {
  it('should return the first key that satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 1
    const result = findKey(obj, predicate)
    expect(result).toEqual('b')
  })

  it('should return undefined if no key satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 3
    const result = findKey(obj, predicate)
    expect(result).toEqual(undefined)
  })

  it('should return undefined if the input is not an object', () => {
    const obj = 'string'
    const predicate = (val: any) => val > 1
    const result = findKey(obj, predicate)
    expect(result).toEqual(undefined)
  })
})

describe('findValue', () => {
  it('should return the first value that satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 1
    const result = findValue(obj, predicate)
    expect(result).toEqual(2)
  })

  it('should return undefined if no value satisfies the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const predicate = (val: any) => val > 3
    const result = findValue(obj, predicate)
    expect(result).toEqual(undefined)
  })

  it('should return undefined if the input is not an object', () => {
    const obj = 'string'
    const predicate = (val: any) => val > 1
    const result = findValue(obj, predicate)
    expect(result).toEqual(undefined)
  })
})

describe('flattenObject', () => {
  it('should return a flattened object', () => {
    const obj = { a: 1, b: { c: 2, d: { e: 3 } } }
    const result = flattenObject(obj)
    expect(result).toEqual({ a: 1, 'b.c': 2, 'b.d.e': 3 })
  })

  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = flattenObject(obj)
    expect(result).toEqual({})
  })

  it('should return the input object if it is already flat', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = flattenObject(obj)
    expect(result).toEqual({ a: 1, b: 2, c: 3 })
  })
})

describe('getEnumKeys', () => {
  it('should return an array of enumerable keys in the object', () => {
    const obj = { a: 1, b: 2 }
    Object.defineProperty(obj, 'c', {
      enumerable: false,
      value: 3,
    })
    const result = getEnumKeys(obj)
    expect(result).toEqual(['a', 'b'])
  })

  it('should return an empty array if input is not an object', () => {
    const obj = 'string'
    const result = getEnumKeys(obj)
    expect(result).toEqual([])
  })

  it('should return an empty array if object has no enumerable keys', () => {
    const obj = {}
    Object.defineProperty(obj, 'a', {
      enumerable: false,
      value: 1,
    })
    const result = getEnumKeys(obj)
    expect(result).toEqual([])
  })
})

describe('getEnumValues', () => {
  it('should return an array of enumerable values in the object', () => {
    const obj = { a: 1, b: 2 }
    Object.defineProperty(obj, 'c', {
      enumerable: false,
      value: 3,
    })
    const result = getEnumValues(obj)
    expect(result).toEqual([1, 2])
  })

  it('should return an empty array if input is not an object', () => {
    const obj = 'string'
    const result = getEnumValues(obj)
    expect(result).toEqual([])
  })

  it('should return an empty array if object has no enumerable values', () => {
    const obj = {}
    Object.defineProperty(obj, 'a', {
      enumerable: false,
      value: 1,
    })
    const result = getEnumValues(obj)
    expect(result).toEqual([])
  })
})

describe('getNested', () => {
  it('should return the value of a nested property', () => {
    const obj = { a: { b: { c: 2 } } }
    const result = getNested(obj, 'a.b.c')
    expect(result).toEqual(2)
  })

  it('should return undefined if the path does not exist', () => {
    const obj = { a: { b: { c: 2 } } }
    const result = getNested(obj, 'a.b.d')
    expect(result).toBeUndefined()
  })

  it('should return undefined if the input is not an object', () => {
    const obj = 'string'
    const result = getNested(obj, 'a.b.c')
    expect(result).toBeUndefined()
  })
})

describe('getNonEnumKeys', () => {
  it('should return an array of non-enumerable keys in the object', () => {
    const obj = { a: 1, b: 2 }
    Object.defineProperty(obj, 'c', { enumerable: false })
    const result = getNonEnumKeys(obj)
    expect(result).toEqual(['c'])
  })

  it('should return an empty array if object has no non-enumerable keys', () => {
    const obj = { a: 1, b: 2 }
    const result = getNonEnumKeys(obj)
    expect(result).toEqual([])
  })

  it('should return an empty array if input is not an object', () => {
    const obj = 'string'
    const result = getNonEnumKeys(obj)
    expect(result).toEqual([])
  })
})

describe('getNonEnumValues', () => {
  it('should return an array of non-enumerable values in the object', () => {
    const obj = { a: 1, b: 2, c: 3 }
    Object.defineProperty(obj, 'c', { enumerable: false })
    const result = getNonEnumValues(obj)
    expect(result).toEqual([3])
  })
  it('should return an empty array if object has no non-enumerable values', () => {
    const obj = { a: 1, b: 2 }
    const result = getNonEnumValues(obj)
    expect(result).toEqual([])
  })
  it('should return an empty array if input is not an object', () => {
    const obj = 'string'
    const result = getNonEnumValues(obj)
    expect(result).toEqual([])
  })
})

describe('getObjectBranch', () => {
  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectBranch(obj, 'a.b.c')
    expect(result).toEqual({})
  })

  it('should return an empty object if the path is not valid', () => {
    const obj = { a: { b: { c: 1 } } }
    const result = getObjectBranch(obj, 'a.b.d')
    expect(result).toEqual({})
  })

  it('should return the requested branch of the object', () => {
    const obj = { a: { b: { c: 1 } } }
    const result = getObjectBranch(obj, 'a.b')
    expect(result).toEqual({ c: 1 })
  })
})

describe('getObjectChanges', () => {
  it('should return an object of properties that have changed between two objects', () => {
    const obj1 = { a: 1, b: 2, c: 3, d: 4 }
    const obj2 = { a: 2, b: 2, c: 3, d: 4 }
    const expected = { a: 2 }
    const result = getObjectChanges(obj1, obj2)
    expect(result).toEqual(expected)
  })

  it('should return an empty object if the objects are the same', () => {
    const obj1 = { a: 1, b: 2, c: 3, d: 4 }
    const obj2 = { a: 1, b: 2, c: 3, d: 4 }
    const expected = {}
    const result = getObjectChanges(obj1, obj2)
    expect(result).toEqual(expected)
  })

  it('should return an empty object if the input is not an object', () => {
    const obj1 = 'string1'
    const obj2 = 'string2'
    const expected = {}
    const result = getObjectChanges(obj1, obj2)
    expect(result).toEqual(expected)
  })
})

describe('getObjectDifference', () => {
  it('should return an object of properties that exist in the first object but not the second', () => {
    const obj1 = { a: 1, b: 2, c: 3 }
    const obj2 = { a: 2, b: 2, d: 4 }
    const result = getObjectDifference(obj1, obj2)
    expect(result).toEqual({ c: 3 })
  })

  it('should return an empty object if the input is not an object', () => {
    const obj1 = 'string1'
    const obj2 = 'string2'
    const result = getObjectDifference(obj1, obj2)
    expect(result).toEqual({})
  })

  it('should return an empty object if the objects are the same', () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 1, b: 2 }
    const result = getObjectDifference(obj1, obj2)
    expect(result).toEqual({})
  })
})

describe('getObjectEntries', () => {
  it('should return an array of key-value pairs for the object', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectEntries(obj)
    expect(result).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ])
  })

  it('should return an empty array if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectEntries(obj)
    expect(result).toEqual([])
  })

  it('should return an empty array if the object is empty', () => {
    const obj = {}
    const result = getObjectEntries(obj)
    expect(result).toEqual([])
  })
})

describe('getObjectInherited', () => {
  it('should return an object of properties that are inherited by the object', () => {
    const obj = Object.create({ a: 1, b: 2 })
    obj.c = 3
    const result = getObjectInherited(obj)
    expect(result).toEqual({ a: 1, b: 2 })
  })

  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectInherited(obj)
    expect(result).toEqual({})
  })

  it('should return an empty object if the object has no inherited properties', () => {
    const obj = { a: 1, b: 2 }
    const result = getObjectInherited(obj)
    expect(result).toEqual({})
  })
})

describe('getObjectKeys', () => {
  it('should return an array of keys for the object', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectKeys(obj)
    expect(result).toEqual(['a', 'b', 'c'])
  })
  it('should return an empty array if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectKeys(obj)
    expect(result).toEqual([])
  })
  it('should return an empty array if the object is empty', () => {
    const obj = {}
    const result = getObjectKeys(obj)
    expect(result).toEqual([])
  })
})

describe('getObjectLeaves', () => {
  it('should return an array of leaf values for the object', () => {
    const obj = { a: 1, b: { c: 3 } }
    const result = getObjectLeaves(obj)
    expect(result).toEqual([1, 3])
  })
  it('should return an empty array if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectLeaves(obj)
    expect(result).toEqual([])
  })
  it('should return an array of the value if the object is not nested', () => {
    const obj = { a: 1, b: 2 }
    const result = getObjectLeaves(obj)
    expect(result).toEqual([1, 2])
  })
})

describe('getObjectMatching', () => {
  it('should return an object with key-value pairs that match the input function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectMatching(obj, (val: any) => val > 1)
    expect(result).toEqual({ b: 2, c: 3 })
  })
  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectMatching(obj, (val: any) => val > 1)
    expect(result).toEqual({})
  })
  it('should return an empty object if no key-value pairs match the input function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectMatching(obj, (val: any) => val > 10)
    expect(result).toEqual({})
  })
})

describe('getObjectMismatches', () => {
  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectMismatches(obj, (val: any) => val > 1)
    expect(result).toEqual({})
  })

  it('should return the input object if no key-value pairs match the input function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectMismatches(obj, (val: any) => val > 3)
    expect(result).toEqual(obj)
  })

  it('should return an object with key-value pairs that do not match the input function', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectMismatches(obj, (val: any) => val > 1)
    expect(result).toEqual({ a: 1 })
  })
})

describe('getObjectNonInherited', () => {
  it('should return an object with non-inherited properties', () => {
    const obj = { a: 1, b: 2, c: 3 }
    const result = getObjectNonInherited(obj)
    expect(result).toEqual({ a: 1, b: 2, c: 3 })
  })
  it('should return an empty object if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectNonInherited(obj)
    expect(result).toEqual({})
  })
  it('should return an empty object if all properties are inherited', () => {
    const obj = Object.create({ a: 1, b: 2 })
    const result = getObjectNonInherited(obj)
    expect(result).toEqual({})
  })
})

describe('getObjectPaths', () => {
  it('should return an empty array if the input is not an object', () => {
    const input = 'string'
    const result = getObjectPaths(input)
    expect(result).toEqual([])
  })

  it('should return an array of paths for properties in the input object', () => {
    const input = { a: 1, b: { c: 2 } }
    const result = getObjectPaths(input)
    expect(result).toEqual(['a', 'b.c'])
  })

  it('should return an array of paths for properties in the input object, even if it has circular references', () => {
    const input: any = { a: 1, b: { c: 2 } }
    input.b.d = input
    const expected = ['a', 'b.c']
    const result = getObjectPaths(input)
    expect(result).toEqual(expected)
  })
})

describe('getObjectPrototype', () => {
  it('should return the prototype of the input object', () => {
    const obj = { a: 1, b: 2 }
    const result = getObjectPrototype(obj)
    expect(result).toEqual(Object.prototype)
  })
  it('should return null if the input is not an object', () => {
    const obj = 'string'
    const result = getObjectPrototype(obj)
    expect(result).toEqual(null)
  })
  it('should return the prototype of the input object, even if it has been modified', () => {
    const obj: any = { a: 1, b: 2 }
    obj.__proto__ = { c: 3 }
    const result = getObjectPrototype(obj)
    expect(result).toEqual({ c: 3 })
  })
})

describe('getObjectValues', () => {
  it("should return an array of the object's values", () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(getObjectValues(obj)).toEqual([1, 2, 3])
  })

  it('should return an empty array for an empty object', () => {
    expect(getObjectValues({})).toEqual([])
  })

  it("should return an array of the object's nested values", () => {
    const obj = { a: { b: { c: 1 } }, d: { e: 2 } }
    expect(getObjectValues(obj)).toEqual([{ b: { c: 1 } }, { e: 2 }])
  })
})

describe('isEmpty', () => {
  it('should return true for an empty object', () => {
    expect(isEmpty({})).toBe(true)
  })

  it('should return false for a non-empty object', () => {
    expect(isEmpty({ a: 1 })).toBe(false)
  })

  it('should return true for an object with only falsy values', () => {
    expect(isEmpty({ a: 0, b: '', c: null, d: undefined })).toBe(true)
  })
})

describe('isEqual', () => {
  it('should return true for two identical objects', () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 1, b: 2 }
    expect(isEqual(obj1, obj2)).toBe(true)
  })
  it('should return false for two different objects', () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 1, b: 3 }
    expect(isEqual(obj1, obj2)).toBe(false)
  })
  it('should return false for two objects with different keys', () => {
    const obj1 = { a: 1, b: 2 }
    const obj2 = { a: 1, b: 2, c: 3 }
    expect(isEqual(obj1, obj2)).toBe(false)
  })
})

describe('removeObjectCircularReferences', () => {
  it('should return a new object without circular references', () => {
    const obj: any = { a: 1, b: { c: 2, d: { e: 3 } } }
    obj.b.d.f = obj
    const newObj = removeObjectCircularReferences(obj)
    expect(newObj).toEqual({ a: 1, b: { c: 2, d: { e: 3 } } })
  })
  it('should handle circular references in arrays', () => {
    const arr: any = [1, 2, { a: 3 }]
    arr[2].b = arr
    const newArr = removeObjectCircularReferences(arr)
    expect(newArr).toEqual([1, 2, { a: 3 }])
  })
  it('should not change the original object if no circular references are present', () => {
    const obj = { a: 1, b: { c: 2, d: { e: 3 } } }
    const newObj = removeObjectCircularReferences(obj)
    expect(newObj).toEqual(obj)
  })
})

describe('setNested', () => {
  it('should set the value at the specified nested path', () => {
    const obj = { a: 1, b: { c: 2, d: { e: 3 } } }
    const newObj = setNested(obj, 'b.d.f', 4)
    expect(newObj).toEqual({ a: 1, b: { c: 2, d: { e: 3, f: 4 } } })
  })
  it('should create new objects if they do not exist at the path', () => {
    const obj = { a: 1 }
    const newObj = setNested(obj, 'b.c.d', 2)
    expect(newObj).toEqual({ a: 1, b: { c: { d: 2 } } })
  })
  it('should return the same object if the path is empty', () => {
    const obj = { a: 1 }
    const newObj = setNested(obj, '', 2)
    expect(newObj).toEqual(obj)
  })
})

describe('sliceObject', () => {
  it('should slice an object based on the start and end index', () => {
    const obj = { a: 1, b: 2, c: 3, d: 4 }
    expect(sliceObject(obj, 1, 3)).toEqual({ b: 2, c: 3 })
  })

  it('should return an empty object if start and end are out of bounds', () => {
    const obj = { a: 1, b: 2, c: 3, d: 4 }
    expect(sliceObject(obj, 4, 5)).toEqual({})
  })

  it('should return the original object if start and end are equal to the length of the object', () => {
    const obj = { a: 1, b: 2, c: 3, d: 4 }
    expect(
      sliceObject(obj, Object.keys(obj).length, Object.keys(obj).length)
    ).toEqual(obj)
  })
})

describe('some', () => {
  it('should return true if at least one element in the object matches the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(some(obj, (val) => val > 2)).toBe(true)
  })

  it('should return false if no elements in the object match the predicate', () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(some(obj, (val) => val > 3)).toBe(false)
  })

  it('should return false for an empty object', () => {
    expect(some({}, (val) => val > 3)).toBe(false)
  })
})

describe('toPairs', () => {
  it('should convert an object to an array of key-value pairs', () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(toPairs(obj)).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ])
  })

  it('should return an empty array for an empty object', () => {
    expect(toPairs({})).toEqual([])
  })

  it('should correctly handle nested objects', () => {
    const obj = { a: 1, b: { c: 2, d: 3 } }
    expect(toPairs(obj)).toEqual([
      ['a', 1],
      ['b', { c: 2, d: 3 }],
    ])
  })
})

describe('setObjectPrototype', () => {
  it('should set the prototype of an object', () => {
    const obj = { a: 1 }
    const proto = { b: 2 }
    setObjectPrototype(obj, proto)
    expect(Object.getPrototypeOf(obj)).toBe(proto)
  })

  it('should return the modified object', () => {
    const obj = { a: 1 }
    const proto = { b: 2 }
    const result = setObjectPrototype(obj, proto)
    expect(result).toBe(obj)
  })

  it('should work with null prototype', () => {
    const obj = { a: 1 }
    setObjectPrototype(obj, null)
    expect(Object.getPrototypeOf(obj)).toBe(null)
  })
})

describe('getObjectSize', () => {
  it('should return the number of keys in the object', () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(getObjectSize(obj)).toEqual(3)
  })

  it('should return 0 for empty object', () => {
    expect(getObjectSize({})).toEqual(0)
  })

  it('should return 0 for non-object inputs', () => {
    expect(getObjectSize(null)).toEqual(0)
    expect(getObjectSize(undefined)).toEqual(0)
    expect(getObjectSize(1)).toEqual(0)
    expect(getObjectSize('string')).toEqual(0)
  })
})

describe('fromPairs', () => {
  it('should convert array of pairs to object', () => {
    const pairs: any = [
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ]
    expect(fromPairs(pairs)).toEqual({ a: 1, b: 2, c: 3 })
  })

  it('should work for empty array', () => {
    const pairs: any[] = []
    expect(fromPairs(pairs)).toEqual({})
  })

  it('should work for array of one element', () => {
    const pairs: any = [['a', 1]]
    expect(fromPairs(pairs)).toEqual({ a: 1 })
  })
})

describe('merging untrusted data', () => {
  const untrusted = () => JSON.parse('{"a":{"__proto__":{"bad":1}},"__proto__":{"bad":1}}')
  const last = (_: any, next: any) => next

  it.each([
    ['mergeDeep', () => mergeDeep({ a: {} }, untrusted())],
    ['mergeDeepWith', () => mergeDeepWith(last, { a: {} }, untrusted())],
    ['mergeWith', () => mergeWith(last, {}, untrusted())],
  ])('%s cannot change every object', (_, merge) => {
    const merged = merge()
    expect(({} as any).bad).toBeUndefined()
    expect(merged.bad).toBeUndefined()
  })
})
