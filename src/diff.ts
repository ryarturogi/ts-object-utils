import { isEqual } from './equal.ts'
import { isPlainObject } from './internal.ts'

export type Change =
  | { type: 'added'; path: string[]; after: unknown }
  | { type: 'removed'; path: string[]; before: unknown }
  | { type: 'changed'; path: string[]; before: unknown; after: unknown }

/**
 * Lists what changed between two objects, at every level of their plain
 * objects. An array counts as one value, because items have no identity to
 * follow when they move.
 */
export function diff(before: object, after: object): Change[] {
  const changes: Change[] = []
  compare(before as Record<string, unknown>, after as Record<string, unknown>, [], changes)
  return changes
}

function compare(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  parent: string[],
  changes: Change[],
): void {
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const path = [...parent, key]
    const old = before[key]
    const now = after[key]
    if (!Object.hasOwn(after, key)) changes.push({ type: 'removed', path, before: old })
    else if (!Object.hasOwn(before, key)) changes.push({ type: 'added', path, after: now })
    else if (isEqual(old, now)) continue
    else if (isPlainObject(old) && isPlainObject(now)) compare(old, now, path, changes)
    else changes.push({ type: 'changed', path, before: old, after: now })
  }
}
