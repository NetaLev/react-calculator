import { expect, test } from 'vitest'
import type { Operator, Token } from './calculator.types'
import { tokenize } from './tokenize'

const num = (value: string): Token => ({ kind: 'number', value })
const op = (operator: Operator): Token => ({ kind: 'operator', operator })

test.each([
  ['-5 + 2', [num('-5'), op('+'), num('2')]],
  ['-3 − 2', [num('-3'), op('−'), num('2')]],
  ['7 − 10', [num('7'), op('−'), num('10')]],
  ['7−10', [num('7'), op('−'), num('10')]],
  ['1e+21 + 2', [num('1e+21'), op('+'), num('2')]],
  ['-1e-8', [num('-1e-8')]],
])('tokenizes %j', (expression, tokens) => {
  expect(tokenize(expression)).toEqual(tokens)
})

test.each(['', '-', '2 +'])(
  'returns null for the incomplete %j',
  (expression) => {
    expect(tokenize(expression)).toBeNull()
  },
)

test.each(['2 + + 3', '1.2.3', '.5', '2 - 3', 'abc', '2 × -3'])(
  'throws on the malformed %j',
  (expression) => {
    expect(() => tokenize(expression)).toThrow()
  },
)
