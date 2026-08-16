import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { fix, verify, rng, mangle } from './utils.js'

const fixtures = join(dirname(fileURLToPath(import.meta.url)), 'fixtures')

const targets = readdirSync(fixtures)
  .filter(file => file.endsWith('.out.js'))
  .sort()

test('mangled inputs converge and emit no tabs', () => {
  const random = rng(1)

  for (const file of targets) {
    const target = readFileSync(join(fixtures, file), 'utf8')

    for (let trial = 0; trial < 5; trial++) {
      const mangled = mangle(target, random)
          , settled = fix(mangled, 3)

      assert.equal(verify(settled).length, 0, `${ file } trial ${ trial } left residual reports`)
      assert.equal(fix(settled), settled, `${ file } trial ${ trial } did not reach a fixed point`)

      const tabs = settled.split('\n')
        .filter(line => /^[ ]*\t/.test(line) === false && /\t/.test(line.slice(0, line.length - line.trimStart().length)))

      assert.equal(tabs.length, 0, `${ file } trial ${ trial } left tabs in indentation`)
    }
  }
})