import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { fix, verify } from './utils.js'

const fixtures = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

const inputs = readdirSync(fixtures)
  .filter(file => file.endsWith('.js') && !file.endsWith('.out.js'))
  .sort()

for (const file of inputs) {
  const input = readFileSync(join(fixtures, file), 'utf8')
      , outPath = join(fixtures, file.replace(/\.js$/, '.out.js'))
      , target = existsSync(outPath) ? readFileSync(outPath, 'utf8') : input

  test(`converts ${ file }`, () => {
    assert.equal(fix(input, 3), target)
  })

  test(`stable ${ file }`, () => {
    assert.equal(fix(target), target)
    assert.equal(verify(target).length, 0)
  })
}