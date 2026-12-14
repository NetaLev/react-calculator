import { expect, test } from 'vitest'
import { parseDecimal, toNumericString } from '@/engine/decimal/decimal'
import type { Operator, Step } from '@/engine/parse/parse.types'
import { evaluate } from './evaluate'

const step = (operator: Operator, literal: string): Step => ({
  operator,
  operand: parseDecimal(literal),
})

test('division by zero in the middle of a chain gives null: 1 + 2 ÷ 0 × 3', () => {
  const steps = [step('+', '1'), step('+', '2'), step('÷', '0'), step('×', '3')]
  expect(evaluate(steps)).toBeNull()
})

test('a chain of 100,000 terms evaluates without recursion', () => {
  const terms = 100_000
  const steps = Array.from({ length: terms }, () => step('+', '1'))
  const result = evaluate(steps)
  expect(result && toNumericString(result)).toBe(
    toNumericString(parseDecimal(String(terms))),
  )
})
