import { expect, test } from 'vitest'
import { parseDecimal } from '@/engine/decimal/decimal'
import { parse } from './parse'
import type { Operator, Step } from './parse.types'

const step = (operator: Operator, literal: string): Step => ({
  operator,
  operand: parseDecimal(literal),
})

test.each([
  ['-5 + 2', [step('+', '-5'), step('+', '2')]],
  ['-3 − 2', [step('+', '-3'), step('−', '2')]],
  ['7 − 10', [step('+', '7'), step('−', '10')]],
  ['7−10', [step('+', '7'), step('−', '10')]],
  ['1e+21 + 2', [step('+', '1e+21'), step('+', '2')]],
  ['-1e-8', [step('+', '-1e-8')]],
])('parses %j', (expression, steps) => {
  expect(parse(expression)).toEqual(steps)
})

test.each(['', '-', '2 +'])(
  'returns null for the incomplete %j',
  (expression) => {
    expect(parse(expression)).toBeNull()
  },
)

test.each(['2 + + 3', '1.2.3', '.5', '2 - 3', 'abc', '2 × -3'])(
  'throws on the malformed %j',
  (expression) => {
    expect(() => parse(expression)).toThrow()
  },
)
