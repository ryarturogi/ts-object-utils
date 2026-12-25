# Changelog

This project follows [Semantic Versioning](https://semver.org).

## [2.0.0] - 2026-12-25

[MIGRATION.md](MIGRATION.md) explains each change with its replacement.

### Security

- `mergeDeep` and `mergeDeepWith` can no longer change `Object.prototype` through a `__proto__` key.

### Added

- Paths and results have exact types, and editors complete the paths.
- `diff`, `hasPath`, `unflattenObject`, `pick`, `omit` and `isPlainObject`.
- `deepClone` and `isEqual` support circular references, maps, sets, regular expressions and binary data.

### Changed

- No function changes the object it receives.
- `isEqual` and `isSubset` compare every level.
- `isEmpty` counts a property whatever its value.
- The package is an ES module and needs Node 22.12 or later.

### Removed

- 41 functions that JavaScript already has or that were repeated.

### Fixed

- `flattenObject` keeps `null`, dates and empty objects.
- `renameProperties` can swap two names.

## [1.1.2] - 2026-12-25

### Security

- `mergeDeep` and `mergeDeepWith` ignore the `__proto__` key.

## [1.1.1] - 2023-01-18

- Last release of the first version.
