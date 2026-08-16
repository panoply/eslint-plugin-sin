import globals from 'globals'
import indent from './rules/indent.js'

const plugin = {
  meta: {
    name    : 'eslint-plugin-sinjs',
    version : '0.0.1'
  },
  rules: {
    indent
  }
}

plugin.recommended = {
    ignores: [
      '**/node_modules/'
    ],
    files: [
      '**/*.js'
    ],
    languageOptions: {
      ecmaVersion : 2022,
      sourceType  : 'module',
      globals     : {
        ...globals.browser,
        ...globals.nodeBuiltin,
        ...globals.es2022,
        s      : 'readonly',
        string : 'readonly'
      }
    },
    plugins: {
      sin: plugin
    },
    rules: {
      'sin/indent': [
        'error',
        {
          indent : 2,
          core   : {
            VariableDeclarator: {
              var   : 1,
              let   : 1,
              const : 2
            }
          }
        }
      ],
      'arrow-parens': [
        'error',
        'as-needed'
      ],
      'template-curly-spacing': [
        'error',
        'always'
      ],
      'array-bracket-spacing': [
        'error',
        'never'
      ],
      'no-async-promise-executor' : 'error',
      'comma-dangle'              : 'error',
      'no-cond-assign'            : 'error',
      'no-console'                : 1,
      'no-constant-condition'     : 'error',
      'no-control-regex'          : 'error',
      'no-debugger'               : 'error',
      'no-dupe-args'              : 'error',
      'no-dupe-keys'              : 'error',
      'no-duplicate-case'         : 'error',
      'no-empty'                  : 'error',
      'no-empty-character-class'  : 'error',
      'no-ex-assign'              : 'error',
      'no-extra-boolean-cast'     : 'error',
      'no-extra-semi'             : 'error',
      'no-func-assign'            : 'error',
      'no-invalid-regexp'         : 'error',
      'no-irregular-whitespace'   : 'error',
      'no-negated-in-lhs'         : 'error',
      'no-obj-calls'              : 'error',
      'no-regex-spaces'           : 'error',
      'no-sparse-arrays'          : 'error',
      'no-unreachable'            : 'error',
      'use-isnan'                 : 'error',
      'valid-typeof'              : 'error',
      'accessor-pairs'            : 'error',
      'array-callback-return'     : 0,
      'consistent-return'         : 0,
      'default-case'              : 'error',
      'dot-location'              : [
        'error',
        'property'
      ],
      'dot-notation': [
        'error',
        {
          allowPattern: '^[a-z]+(_[a-z]+)+$'
        }
      ],
      'no-alert'                : 'off',
      'no-caller'               : 'error',
      'no-case-declarations'    : 'error',
      'no-empty-pattern'        : 0,
      'no-eval'                 : 'error',
      'no-extend-native'        : 'error',
      'no-extra-bind'           : 'error',
      'no-extra-label'          : 'error',
      'no-fallthrough'          : 'error',
      'no-floating-decimal'     : 0,
      'no-implicit-globals'     : 'error',
      'no-implied-eval'         : 'error',
      'no-invalid-this'         : 0,
      'no-iterator'             : 'error',
      'no-labels'               : 'error',
      'no-lone-blocks'          : 'error',
      'no-loop-func'            : 0,
      'no-continue'             : 0,
      'no-magic-numbers'        : 0,
      'no-multiple-empty-lines' : [
        'error',
        {
          max    : 1,
          maxBOF : 0,
          maxEOF : 0
        }
      ],
      'no-multi-spaces': [
        'error',
        {
          ignoreEOLComments : true,
          exceptions        : {
            CommentLine        : true,
            Array              : true,
            Property           : true,
            VariableDeclarator : true,
            ImportDeclaration  : true
          }
        }
      ],
      'no-multi-str'                 : 'error',
      'no-native-reassign'           : 'error',
      'no-new'                       : 'error',
      'no-new-func'                  : 'error',
      'no-new-wrappers'              : 'error',
      'no-octal'                     : 'error',
      'no-octal-escape'              : 'error',
      'no-param-reassign'            : 0,
      'no-proto'                     : 'error',
      'no-redeclare'                 : 'error',
      'no-return-assign'             : 0,
      'no-script-url'                : 'error',
      'no-self-assign'               : 'error',
      'no-self-compare'              : 'error',
      'no-throw-literal'             : 'error',
      'no-unmodified-loop-condition' : 'error',
      'no-unused-expressions'        : 0,
      'no-unused-labels'             : 'error',
      'no-useless-call'              : 'error',
      'no-useless-concat'            : 'error',
      'no-useless-escape'            : 'error',
      'no-void'                      : 'error',
      'no-with'                      : 'error',
      'wrap-iife'                    : 'error',
      'no-delete-var'                : 'error',
      'no-label-var'                 : 'error',
      'no-restricted-globals'        : 'error',
      'no-shadow'                    : 0,
      'no-shadow-restricted-names'   : 'error',
      'no-undef'                     : 'error',
      'no-undef-init'                : 'error',
      'no-unused-vars'               : [
        1,
        {
          vars : 'all',
          args : 'none'
        }
      ],
      'no-use-before-define': [
        'error',
        {
          functions: false
        }
      ],
      'callback-return'     : 0,
      'global-require'      : 'error',
      'handle-callback-err' : 'error',
      'no-mixed-requires'   : 'error',
      'no-new-require'      : 'error',
      'no-path-concat'      : 'error',
      'no-process-exit'     : 0,
      'block-spacing'       : [
        'error',
        'always'
      ],
      'comma-spacing' : 'error',
      'comma-style'   : [
        'error',
        'first',
        {
          exceptions: {
            ArrayExpression  : true,
            ObjectExpression : true
          }
        }
      ],
      'consistent-this': [
        'error',
        'self'
      ],
      'eol-last'    : 'error',
      'key-spacing' : [
        'error',
        {
          align: {
            beforeColon : true,
            afterColon  : true,
            on          : 'colon'
          },
          mode: 'minimum'
        }
      ],
      'keyword-spacing'      : 'error',
      'linebreak-style'      : 'error',
      'lines-around-comment' : 'error',
      'max-depth'            : [
        'error',
        5
      ],
      'max-len': [
        0,
        150
      ],
      'max-params': [
        'error',
        512
      ],
      'max-statements-per-line' : 'off',
      'new-cap'                 : [
        'error',
        {
          capIsNew: false
        }
      ],
      'new-parens'                    : 'error',
      'newline-after-var'             : 0,
      'newline-before-return'         : 0,
      'no-array-constructor'          : 'error',
      'no-bitwise'                    : 0,
      'no-lonely-if'                  : 'error',
      'no-mixed-spaces-and-tabs'      : 'error',
      'no-new-object'                 : 'error',
      'no-trailing-spaces'            : 1,
      'no-unneeded-ternary'           : 'error',
      'no-whitespace-before-property' : 'error',
      'object-curly-spacing'          : [
        'error',
        'always'
      ],
      'one-var-declaration-per-line': [
        'error',
        'always'
      ],
      quotes: [
        'error',
        'single',
        {
          allowTemplateLiterals: true
        }
      ],
      'quote-props': [
        'error',
        'as-needed'
      ],
      semi: [
        'error',
        'never'
      ],
      'space-before-blocks'         : 'error',
      'space-before-function-paren' : [
        'error',
        'never'
      ],
      'space-unary-ops'        : 'error',
      'spaced-comment'         : 'error',
      'arrow-spacing'          : 'error',
      'constructor-super'      : 'error',
      'no-class-assign'        : 'error',
      'no-confusing-arrow'     : 0,
      'no-const-assign'        : 'error',
      'no-dupe-class-members'  : 'error',
      'no-duplicate-imports'   : 'error',
      'no-new-symbol'          : 'error',
      'no-this-before-super'   : 'error',
      'no-useless-constructor' : 'error',
      'no-var'                 : 'error',
      'object-shorthand'       : 0,
      'prefer-arrow-callback'  : 0,
      'prefer-rest-params'     : 0,
      'prefer-spread'          : 0
  }
}

export default plugin