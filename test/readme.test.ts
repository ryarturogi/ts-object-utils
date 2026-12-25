import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { expect, it } from 'vitest'
import * as library from '../src/index.ts'

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
const examples = [...readme.matchAll(/```ts\n([\s\S]*?)```/g)].map(([, code]) => code as string)

it.each(examples)('the README tells the truth: %#', (example) => {
  const code = stripTypeScriptTypes(example.replace(/^import (\{.*\}) from .*$/gm, '')).replaceAll(
    /^(.+?) \/\/ => (.+)$/gm,
    ';check($1, $2)',
  )
  const names = Object.keys(library)
  let checks = 0
  const check = (actual: unknown, expected: unknown) => {
    checks += 1
    expect(actual).toEqual(expected)
  }
  new Function(...names, 'check', code)(...Object.values(library), check)
  expect(checks).toBeGreaterThan(0)
})
