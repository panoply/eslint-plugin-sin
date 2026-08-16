import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Linter } from 'eslint'

import plugin from '../index.js'
import { fix } from './utils.js'

test('plugin shape', () => {
  assert.equal(plugin.meta.name, 'eslint-plugin-sinjs')
  assert.ok(plugin.rules.indent)
  assert.equal(plugin.rules.indent.meta.fixable, 'whitespace')
})

test('recommended config is usable directly', () => {
  const linter = new Linter()
      , result = linter.verify('export const x = 1\n', plugin.recommended, 'sample.js')

  assert.deepEqual(result.map(m => m.ruleId), [])
  assert.ok('sin/indent' in plugin.recommended.rules)
  assert.ok(!('import/order' in plugin.recommended.rules))
})

test('indent option controls unit size', () => {
  const linter = new Linter()
      , config = {
        languageOptions : { ecmaVersion: 2022, sourceType: 'module' },
        plugins         : { sin: plugin },
        rules           : { 'sin/indent': ['error', { indent: 4 }] }
      }

  const result = linter.verifyAndFix('s``({\n  key: 1\n},\n  s``(1)\n)\n', config, 'four.js')

  assert.equal(result.output, 's``({\n    key: 1\n},\n    s``(1)\n)\n')
})

test('factories option marks sin territory', () => {
  const linter = new Linter()
      , config = {
        languageOptions : { ecmaVersion: 2022, sourceType: 'module' },
        plugins         : { sin: plugin },
        rules           : { 'sin/indent': ['error', { indent: 2, factories: ['view'] }] }
      }

  const input = 'const b = view(() =>\n  Badge({\n    a: 1\n  },\n  child\n  )\n)\n'
      , want = 'const b = view(() =>\n  Badge({\n    a: 1\n  },\n    child\n  )\n)\n'

  assert.equal(linter.verifyAndFix(input, config, 'factory.js').output, want)
})

test('core option passes through to the absorbed indent rule', () => {
  // ternary lines stay free even in plain code
  const free = 'function kmb(x) {\n  return x < 100 ? x\n        : 0\n}\n'

  assert.equal(fix(free), free)
})