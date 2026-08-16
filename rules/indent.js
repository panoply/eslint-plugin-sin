/* eslint-disable no-labels */
import { builtinRules } from 'eslint/use-at-your-own-risk'

const base = builtinRules.get('indent')

const protectedNodes = [
  'TemplateLiteral',
  'TaggedTemplateExpression',
  'CallExpression[callee.type="TaggedTemplateExpression"]',
  'CallExpression[callee.type="TaggedTemplateExpression"] *'
]

export default {
  meta: {
    type : 'layout',
    docs : {
      description: 'Indentation for sin codebases: tagged template call structure plus general indentation via the absorbed core indent rule'
    },
    fixable : 'whitespace',
    schema  : [{
      type       : 'object',
      properties : {
        indent    : { type: 'integer' },
        core      : { type: 'object' },
        factories : { type: 'array', items: { type: 'string' } }
      },
      additionalProperties: false
    }],
    messages: {
      ...base.meta.messages,
      hugFirst     : 'First object argument must hug the opening parenthesis',
      expandObject : 'Object argument must expand across lines in a multi-line call',
      ownLine      : 'Argument must start on its own line, indented {{ size }} past the call line',
      commaFirst   : 'Comma must directly follow the previous argument',
      joinBody     : 'Arrow body must follow the arrow on the same line',
      nestBody     : 'Nested multi-line view must not share the anchor line; break the arrow or its body',
      closeAlone   : 'Closing parenthesis must sit alone, aligned with the call line',
      splitTick    : 'Closing backtick must start its own line',
      lineIndent   : 'Expected indentation of {{ expected }} spaces but found {{ actual }}'
    }
  },

  create(context) {
    const source = context.sourceCode
        , options = context.options[0] || {}
        , size = options.indent || 2
        , core = options.core || {}
        , factories = new Set(options.factories || ['s'])
        , tagged = new WeakMap()
        , indents = new Map()

    let wrapperRoots = null
      , wrapperRanges = null

    const baseContext = Object.create(context, {
      options: {
        value: [size, {
          ...core,
          ignoredNodes: [...protectedNodes, ...(core.ignoredNodes || [])]
        }]
      },
      report: {
        value: function(descriptor) {
          const line = descriptor.loc
            ? (descriptor.loc.start ? descriptor.loc.start.line : descriptor.loc.line)
            : descriptor.node.loc.start.line

          if (!frozen(line) && !ternaryLed(line))
            context.report(descriptor)
        }
      }
    })

    const listeners = merge(base.create(baseContext), {
      TaggedTemplateExpression                                 : checkTemplate,
      'CallExpression[callee.type="TaggedTemplateExpression"]' : checkCall,
      CallExpression                                           : checkWrapper
    })

    return listeners

    function merge(a, b) {
      const out = { ...a }

      for (const key of Object.keys(b)) {
        const previous = out[key]

        out[key] = previous
          ? function(node) {
            previous(node)
            b[key](node)
          }
          : b[key]
      }

      return out
    }

    // Templates: content re-based, closing backtick anchored

    function checkTemplate(node) {
      const quasi = node.quasi

      if (quasi.loc.start.line === quasi.loc.end.line)
        return

      splitTick(node, quasi)

      const anchor = templateAnchor(node)

      let origin = null

      for (let line = quasi.loc.start.line + 1; line <= quasi.loc.end.line; line++) {
        const text = source.lines[line - 1]

        if (text.trim() === '')
          continue

        if (line === quasi.loc.end.line && /^\s*`/.test(text)) {
          reportIndent(line, anchor)
          continue
        }

        if (origin === null)
          origin = lineIndent(line).length

        reportIndent(line, pad(Math.max(0, anchor.length + size + lineIndent(line).length - origin)))
      }
    }

    function splitTick(node, quasi) {
      const tick = quasi.range[1] - 1
          , text = source.lines[quasi.loc.end.line - 1]
          , column = quasi.loc.end.column - 1

      if (text.slice(0, column).trim() === '')
        return

      let from = tick

      while (' \t'.includes(source.text[from - 1]))
        from--

      const anchor = templateAnchor(node)

      context.report({
        node      : quasi,
        loc       : { start: { line: quasi.loc.end.line, column }, end: quasi.loc.end },
        messageId : 'splitTick',
        fix(fixer) {
          return fixer.replaceTextRange([from, tick], '\n' + anchor)
        }
      })
    }

    function templateAnchor(node) {
      const first = source.getFirstToken(node)
          , base = lineIndent(first.loc.start.line)
          , quasi = node.quasi || node

      if (quasi.loc.start.line === quasi.loc.end.line)
        return base

      const before = source.getTokenBefore(first)

      if (!before
        || before.loc.end.line !== first.loc.start.line
        || before.type !== 'Punctuator'
        || (before.value !== '?' && before.value !== ':'))
        return base

      // ternary-branch tag: closing backtick declares style A (base) or B (base + size)
      const deep = base + pad(size)
          , lastText = source.lines[quasi.loc.end.line - 1]

      if (/^\s*`/.test(lastText)) {
        const indent = lineIndent(quasi.loc.end.line)

        if (indent === deep)
          return deep

        if (indent === base)
          return base
      }

      for (let line = quasi.loc.start.line + 1; line <= quasi.loc.end.line; line++) {
        const text = source.lines[line - 1]

        if (text.trim() === '')
          continue

        if (line === quasi.loc.end.line && /^\s*`/.test(text))
          break

        if (lineIndent(line).length === deep.length + size)
          return deep

        break
      }

      return base
    }

    // Calls: argument placement, object interiors, closers

    function checkCall(node) {
      const open = source.getTokenAfter(node.callee, isOpenParen)
          , close = source.getLastToken(node)
          , args = node.arguments

      if (!args.length || open.loc.start.line === close.loc.start.line)
        return

      const anchor = lineIndent(open.loc.start.line)
          , inner = anchor + pad(size)

      checkFirst(args[0], open, anchor, inner)

      for (let i = 1; i < args.length; i++)
        checkRest(args[i], args[i - 1], anchor, inner)

      for (const arg of args)
        walk(arg)

      checkClose(node, args, close, anchor)
    }

    function checkFirst(arg, open, anchor, inner) {
      const first = source.getFirstToken(arg)

      if (arg.type === 'ObjectExpression') {
        gap(open, first, '', 'hugFirst', arg, { node: arg, target: anchor })

        if (arg.loc.start.line === arg.loc.end.line && arg.properties.length)
          expandObject(arg, anchor, inner)

        return
      }

      gap(open, first, '\n' + inner, 'ownLine', arg, { node: arg, target: inner })
    }

    function checkRest(arg, previous, anchor, inner) {
      const prev = source.getLastToken(previous)
          , comma = source.getTokenAfter(prev, isComma)
          , first = source.getFirstToken(arg)

      gap(prev, comma, '', 'commaFirst', arg)

      const fn = arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression'
          , inline = fn && arg.params.length > 0 && source.text.slice(comma.range[1], first.range[0]) === ' '

      if (!inline)
        gap(comma, first, '\n' + inner, 'ownLine', arg, { node: arg, target: inner })

      if (fn && arg.type === 'ArrowFunctionExpression' && arg.body.type !== 'BlockStatement') {
        if (inline && restack(arg, comma, first, inner))
          return

        arrowBody(arg, inline, inner)
      }
    }

    function arrowBody(arrow, inline, inner) {
      const token = source.getTokenBefore(arrow.body, isArrow)
          , first = source.getTokenAfter(token)

      if (token.loc.end.line === first.loc.start.line) {
        gap(token, first, ' ', 'joinBody', arrow.body)
        return
      }

      if (inline) {
        // form A: `}, (x, i, xs) =>` body on its own line at inner
        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)

        return
      }

      // form B: own-line arrow body joins the arrow line
      if (source.commentsExistBetween(token, first))
        return

      context.report({
        node      : arrow.body,
        loc       : first.loc,
        messageId : 'joinBody',
        fix(fixer) {
          return fixer.replaceTextRange([token.range[1], first.range[0]], ' ')
        }
      })
    }

    function restack(arrow, comma, first, inner) {
      const token = source.getTokenBefore(arrow.body, isArrow)
          , visual = source.getTokenAfter(token)

      if (token.loc.end.line !== visual.loc.start.line)
        return false

      const body = arrow.body

      if (body.type !== 'CallExpression' || body.callee.type !== 'TaggedTemplateExpression')
        return false

      const open = source.getTokenAfter(body.callee, isOpenParen)
          , close = source.getLastToken(body)

      if (!open || open.loc.start.line === close.loc.start.line)
        return false

      const quasi = body.callee.quasi
          , attrs = body.arguments.length > 0 && body.arguments[0].type === 'ObjectExpression'
          , multiline = quasi.loc.start.line !== quasi.loc.end.line

      if (attrs || multiline)
        gap(token, visual, '\n' + inner, 'nestBody', body, { node: body, target: inner })
      else
        gap(comma, first, '\n' + inner, 'nestBody', arrow, { node: arrow, target: inner })

      return true
    }

    function expandObject(object, anchor, inner) {
      const open = source.getFirstToken(object)
          , close = source.getLastToken(object)

      context.report({
        node      : object,
        loc       : object.loc,
        messageId : 'expandObject',
        fix(fixer) {
          const fixes = []

          let previous = open

          for (const property of object.properties) {
            const first = source.getFirstToken(property)
                , last = source.getLastToken(property)
                , after = source.getTokenAfter(last)

            fixes.push(fixer.replaceTextRange([previous.range[1], first.range[0]], '\n' + inner))
            previous = after.type === 'Punctuator' && after.value === ',' ? after : last
          }

          fixes.push(fixer.replaceTextRange([previous.range[1], close.range[0]], '\n' + anchor))

          return fixes
        }
      })
    }

    function objectInterior(object) {
      if (object.loc.start.line === object.loc.end.line)
        return

      const base = lineIndent(object.loc.start.line)
          , inner = base + pad(size)
          , close = source.getLastToken(object)

      for (const property of object.properties) {
        const first = source.getFirstToken(property)

        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)

        propertyArrowBody(property, first)
      }

      if (lineFirst(close))
        reportIndent(close.loc.start.line, base)
    }

    function walk(node) {
      if (!node || typeof node.type !== 'string')
        return

      if (node.type === 'CallExpression' && node.callee.type === 'TaggedTemplateExpression')
        return

      if (node.type === 'ObjectExpression')
        objectInterior(node)

      if (node.type === 'ArrayExpression')
        arrayInterior(node)

      if (node.type === 'CallExpression' || node.type === 'NewExpression') {
        if (containsTagged(node) && node.callee.type !== 'TaggedTemplateExpression')
          structuralInterior(node)
        else if (node.callee.type !== 'TaggedTemplateExpression')
          callInterior(node)
      }

      if (node.type === 'BlockStatement')
        blockInterior(node)

      for (const key of source.visitorKeys[node.type] || []) {
        const child = node[key]

        if (Array.isArray(child))
          child.forEach(walk)
        else
          walk(child)
      }
    }

    function blockInterior(block) {
      if (block.loc.start.line === block.loc.end.line)
        return

      const base = lineIndent(block.loc.start.line)
          , inner = base + pad(size)
          , close = source.getLastToken(block)

      for (const statement of block.body) {
        const first = source.getFirstToken(statement)

        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)
      }

      if (lineFirst(close))
        reportIndent(close.loc.start.line, base)
    }

    function structuralInterior(call) {
      const open = source.getTokenAfter(call.callee, isOpenParen)

      if (!open)
        return

      const close = source.getLastToken(call)

      if (open.loc.start.line === close.loc.start.line)
        return

      const head = headIndent(call)
          , inner = head + pad(size)

      for (const arg of call.arguments) {
        const first = source.getFirstToken(arg)

        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)

        if (arg.type === 'ArrowFunctionExpression')
          groupArrowBody(arg, open, inner)
      }

      stackClose(call, open, close, head)
    }

    function groupArrowBody(arrow, open, inner) {
      let body = arrow.body

      while (body.type === 'ArrowFunctionExpression')
        body = body.body

      if (body.type === 'BlockStatement')
        return

      const token = source.getTokenBefore(body, isArrow)
          , first = source.getTokenAfter(token)

      if (first.loc.start.line > open.loc.start.line && lineFirst(first))
        reportIndent(first.loc.start.line, inner)
    }

    function stackClose(call, open, close, head) {
      if (close.type !== 'Punctuator' || close.value !== ')')
        return

      const before = source.getTokenBefore(close)

      if (!before)
        return

      if (before.loc.end.line < close.loc.start.line) {
        if (lineFirst(close))
          reportIndent(close.loc.start.line, head)

        return
      }

      if (before.type !== 'Punctuator' || before.value !== ')')
        return

      const inner = source.getNodeByRangeIndex(before.range[0])

      if (!inner
        || (inner.type !== 'CallExpression' && inner.type !== 'NewExpression' && inner.type !== 'TaggedTemplateExpression')
        || source.getLastToken(inner) !== before)
        return

      if (source.getFirstToken(inner).loc.start.line === open.loc.start.line)
        gap(before, close, '', 'closeAlone', call)
      else
        gap(before, close, '\n' + head, 'closeAlone', call)
    }

    function headIndent(call) {
      let node = call

      for (;;) {
        const first = source.getFirstToken(node)
            , parent = enclosingCall(node)

        if (!parent)
          return lineIndent(first.loc.start.line)

        const parentOpen = source.getTokenAfter(parent.callee, isOpenParen)

        if (!parentOpen || parentOpen.loc.start.line !== first.loc.start.line)
          return lineIndent(first.loc.start.line)

        node = parent
      }
    }

    function enclosingCall(node) {
      for (let parent = node.parent; parent; parent = parent.parent) {
        if ((parent.type === 'CallExpression' || parent.type === 'NewExpression')
          && parent.callee.type !== 'TaggedTemplateExpression'
          && containsTagged(parent))
          return parent

        if (parent.type === 'CallExpression'
          || parent.type === 'NewExpression'
          || parent.type === 'Program'
          || parent.type === 'BlockStatement')
          return null
      }

      return null
    }

    function ternaryLed(line) {
      const text = source.lines[line - 1]
          , trimmed = text.trimStart()

      if (trimmed[0] !== '?' && trimmed[0] !== ':')
        return false

      const token = source.getTokenByRangeStart(
        source.getIndexFromLoc({ line, column: 0 }) + (text.length - trimmed.length))

      return Boolean(token
        && token.type === 'Punctuator'
        && (token.value === '?' || token.value === ':'))
    }

    function callInterior(call) {
      const open = source.getTokenAfter(call.callee, isOpenParen)

      if (!open)
        return

      const close = source.getLastToken(call)

      if (open.loc.start.line === close.loc.start.line)
        return

      const base = lineIndent(open.loc.start.line)
          , inner = base + pad(size)
          , args = call.arguments

      if (args.length) {
        const firstArg = args[0]
            , firstTok = source.getFirstToken(firstArg)
            , lastArg = args[args.length - 1]
            , lastTok = source.getLastToken(lastArg)

        // every argument ends on the open line: astray closer joins back up
        if (lastTok.loc.end.line === open.loc.start.line) {
          gap(lastTok, close, '', 'closeAlone', call)
          return
        }

        // first argument opens inline but spans lines: split to its own line
        if (firstTok.loc.start.line === open.loc.start.line
          && firstArg.loc.end.line > open.loc.start.line
          && (firstArg.type === 'ConditionalExpression'
            || firstArg.type === 'BinaryExpression'
            || firstArg.type === 'LogicalExpression'))
          gap(open, firstTok, '\n' + inner, 'ownLine', firstArg, { node: firstArg, target: inner })
      }

      for (const arg of args) {
        const first = source.getFirstToken(arg)

        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)
      }

      if (lineFirst(close))
        reportIndent(close.loc.start.line, base)
    }

    function arrayInterior(array) {
      if (array.loc.start.line === array.loc.end.line)
        return

      const base = lineIndent(array.loc.start.line)
          , inner = base + pad(size)
          , close = source.getLastToken(array)

      for (const element of array.elements) {
        if (!element)
          continue

        const first = source.getFirstToken(element)

        if (lineFirst(first))
          reportIndent(first.loc.start.line, inner)
      }

      if (lineFirst(close))
        reportIndent(close.loc.start.line, base)
    }

    function analyse() {
      if (wrapperRoots)
        return

      wrapperRoots = new Set()
      wrapperRanges = []

      const ast = source.ast

      collect(ast, false)
      wrapperRanges.sort(function(a, b) { return a[0] - b[0] })

      function collect(node, inWrapper) {
        if (!node || typeof node.type !== 'string')
          return

        let wrapper = inWrapper

        if (!inWrapper
          && node.type === 'CallExpression'
          && node.callee.type !== 'TaggedTemplateExpression'
          && containsTagged(node)) {
          wrapper = true
          wrapperRoots.add(node)
          wrapperRanges.push([node.loc.start.line, node.loc.end.line])
        }

        for (const key of source.visitorKeys[node.type] || []) {
          const child = node[key]

          if (Array.isArray(child))
            for (const item of child)
              collect(item, wrapper)
          else
            collect(child, wrapper)
        }
      }
    }

    function frozen(line) {
      analyse()

      let low = 0
        , high = wrapperRanges.length - 1

      while (low <= high) {
        const mid = (low + high) >> 1
            , range = wrapperRanges[mid]

        if (line < range[0])
          high = mid - 1
        else if (line > range[1])
          low = mid + 1
        else
          return true
      }

      return false
    }

    function checkWrapper(node) {
      if (node.callee.type === 'TaggedTemplateExpression')
        return

      analyse()

      if (!wrapperRoots.has(node))
        return

      structuralInterior(node)

      for (const arg of node.arguments)
        walk(arg)
    }

    function containsTagged(node) {
      if (tagged.has(node))
        return tagged.get(node)

      let found = false

      if (node && typeof node.type === 'string') {
        if (node.type === 'TaggedTemplateExpression'
          || (node.type === 'CallExpression'
            && node.callee.type === 'Identifier'
            && factories.has(node.callee.name)))
          found = true
        else
          outer: for (const key of source.visitorKeys[node.type] || []) {
            const child = node[key]

            for (const item of Array.isArray(child) ? child : [child])
              if (item && typeof item.type === 'string' && containsTagged(item)) {
                found = true
                break outer
              }
          }
      }

      tagged.set(node, found)

      return found
    }

    function propertyArrowBody(property, first) {
      const value = property.value

      if (!value
        || value.type !== 'ArrowFunctionExpression'
        || value.body.type === 'BlockStatement')
        return

      const arrow = source.getTokenBefore(value.body, isArrow)
          , body = source.getTokenAfter(arrow)

      if (arrow.loc.end.line === body.loc.start.line || !lineFirst(body))
        return

      reportIndent(body.loc.start.line, lineIndent(first.loc.start.line) + pad(size))
    }

    function checkClose(node, args, close, anchor) {
      const tail = args[args.length - 1]
          , last = source.getLastToken(tail)
          , hug = args.length === 1 && tail.type === 'ObjectExpression'

      gap(last, close, hug ? '' : '\n' + anchor, 'closeAlone', node)
    }

    // --- helpers ---

    function gap(from, to, expected, messageId, node, carry) {
      if (source.text.slice(from.range[1], to.range[0]) === expected)
        return

      if (source.commentsExistBetween(from, to))
        return

      context.report({
        node,
        loc  : { start: from.loc.end, end: to.loc.start },
        messageId,
        data : { size },
        fix(fixer) {
          const fixes = [fixer.replaceTextRange([from.range[1], to.range[0]], expected)]

          if (carry) {
            const first = source.getFirstToken(carry.node)
                , delta = carry.target.length - lineIndent(first.loc.start.line).length

            if (delta !== 0)
              for (let line = first.loc.start.line + 1; line <= carry.node.loc.end.line; line++) {
                const text = source.lines[line - 1]

                if (text.trim() === '')
                  continue

                const raw = text.slice(0, text.length - text.trimStart().length)
                    , offset = source.getIndexFromLoc({ line, column: 0 })

                fixes.push(fixer.replaceTextRange(
                  [offset, offset + raw.length],
                  pad(Math.max(0, lineIndent(line).length + delta))))
              }
          }

          return fixes
        }
      })
    }

    function reportIndent(line, expected) {
      const text = source.lines[line - 1]
          , actual = text.slice(0, text.length - text.trimStart().length)

      if (actual === expected)
        return

      const offset = source.getIndexFromLoc({ line, column: 0 })

      context.report({
        loc: {
          start : { line, column: 0 },
          end   : { line, column: actual.length }
        },
        messageId : 'lineIndent',
        data      : { expected: expected.length, actual: actual.length },
        fix(fixer) {
          return fixer.replaceTextRange([offset, offset + actual.length], expected)
        }
      })
    }

    function lineFirst(token) {
      const before = source.getTokenBefore(token)
      return !before || before.loc.end.line !== token.loc.start.line
    }

    function lineIndent(line) {
      let cached = indents.get(line)

      if (cached === undefined) {
        const text = source.lines[line - 1]
        cached = text.slice(0, text.length - text.trimStart().length).replace(/\t/g, pad(size))
        indents.set(line, cached)
      }

      return cached
    }

    function pad(n) {
      return ' '.repeat(n)
    }

    function isOpenParen(token) {
      return token.type === 'Punctuator' && token.value === '('
    }

    function isComma(token) {
      return token.type === 'Punctuator' && token.value === ','
    }

    function isArrow(token) {
      return token.type === 'Punctuator' && token.value === '=>'
    }
  }
}
