import { expect, test } from 'vitest'
import type { Operator, Token } from './calculator.types'
import { parseDecimal, toNumericString } from './decimal'
import { evaluate } from './evaluate'

const num = (value: string): Token => ({ kind: 'number', value })
const op = (operator: Operator): Token => ({ kind: 'operator', operator })

test('division by zero in the middle of a chain gives null: 1 + 2 ÷ 0 × 3', () => {
  const tokens = [
    num('1'),
    op('+'),
    num('2'),
    op('÷'),
    num('0'),
    op('×'),
    num('3'),
  ]
  expect(evaluate(tokens)).toBeNull()
})

test.each([
  ['no tokens', []],
  ['two numbers in a row', [num('1'), num('2')]],
  ['a trailing operator', [num('1'), op('+')]],
])('throws on %s, which tokenize never produces', (_, tokens) => {
  expect(() => evaluate(tokens)).toThrow()
})

test('a chain of 100,000 terms evaluates without recursion', () => {
  const terms = 100_000
  const tokens = [
    num('1'),
    ...Array.from({ length: terms - 1 }, () => [op('+'), num('1')]).flat(),
  ]
  const result = evaluate(tokens)
  expect(result && toNumericString(result)).toBe(
    toNumericString(parseDecimal(String(terms))),
  )
})
