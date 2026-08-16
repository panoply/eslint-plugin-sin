import { Linter } from 'eslint'

import plugin from '../index.js'

export const linter = new Linter()

export const config = {
  languageOptions: {
    ecmaVersion : 2022,
    sourceType  : 'module'
  },
  plugins : { sin: plugin },
  rules   : {
    'sin/indent': ['error', {
      indent : 2,
      core   : {
        VariableDeclarator: { var: 1, let: 1, const: 2 }
      }
    }]
  }
}

export function fix(code, times = 1) {
  let current = code

  for (let i = 0; i < times; i++) {
    const result = linter.verifyAndFix(current, config, 'test.js')

    if (result.output === current && !result.messages.length)
      break

    current = result.output
  }

  return current
}

export function verify(code) {
  return linter.verify(code, config, 'test.js')
}

// deterministic PRNG so convergence failures are reproducible
export function rng(seed) {
  let state = seed

  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

export function mangle(code, random) {
  return code.split('\n').map(line => {
    if (!line.trim())
      return line

    const trimmed = line.trimStart()

    // ternary lines are author-owned, keep them meaningful
    if (trimmed[0] === '?' || trimmed[0] === ':')
      return line

    const columns = Math.max(0, (line.length - trimmed.length) + Math.floor(random() * 9) - 3)

    let lead = ''
      , left = columns

    while (left > 0) {
      if (random() < 0.3 && left >= 2) {
        lead += '\t'
        left -= 2
      } else {
        lead += ' '
        left -= 1
      }
    }

    return lead + trimmed
  }).join('\n')
}