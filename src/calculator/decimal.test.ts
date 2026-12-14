import { describe, expect, test } from 'vitest'
import { DIVISION_DIGITS } from './calculator.constants'
import type { Decimal } from './calculator.types'
import {
  add,
  divide,
  multiply,
  parseDecimal,
  subtract,
  toNumericString,
} from './decimal'

const d = parseDecimal

const expectValue = (actual: Decimal | null, expected: string) => {
  expect(actual && toNumericString(actual)).toBe(toNumericString(d(expected)))
}

describe('toNumericString', () => {
  test.each([
    ['1.50', '15e-1'],
    ['15e-1', '15e-1'],
    ['435', '435'],
    ['4350', '435e1'],
    ['-6', '-6'],
    ['0.000', '0'],
    ['1e-1000000000', '1e-1000000000'],
  ])('%s gives %s', (literal, numeric) => {
    expect(toNumericString(d(literal))).toBe(numeric)
  })

  test('-0 gives 0', () => {
    expect(toNumericString(d('-0'))).toBe('0')
  })
})

describe('parseDecimal', () => {
  test.each(['', '-', '.5', '1.2.3', '1e', 'abc'])(
    'throws on the malformed literal %j',
    (literal) => {
      expect(() => d(literal)).toThrow()
    },
  )

  test.each([
    ['1e+21', '1000000000000000000000'],
    ['1.5e-8', '0.000000015'],
    ['1e+400', `1${'0'.repeat(400)}`],
  ])('reads the exponent literal %s', (literal, plain) => {
    expectValue(d(literal), plain)
  })
})

describe('exact arithmetic', () => {
  test('0.1 + 0.2 = 0.3', () => {
    expectValue(add(d('0.1'), d('0.2')), '0.3')
  })

  test('0.3 − 0.1 − 0.2 = 0', () => {
    expectValue(subtract(subtract(d('0.3'), d('0.1')), d('0.2')), '0')
  })

  test('1e16 + 1 − 1e16 = 1', () => {
    const big = d('10000000000000000')
    expectValue(subtract(add(big, d('1')), big), '1')
  })

  test('4.35 × 100 = 435', () => {
    expectValue(multiply(d('4.35'), d('100')), '435')
  })

  test('-2 × 3 = -6', () => {
    expectValue(multiply(d('-2'), d('3')), '-6')
  })

  test('a subtraction that crosses zero: 2 − 5 = -3', () => {
    expectValue(subtract(d('2'), d('5')), '-3')
  })

  test('different exponents line up: 1.5 + 0.25 = 1.75', () => {
    expectValue(add(d('1.5'), d('0.25')), '1.75')
  })
})

describe('divide', () => {
  test('is exact when the quotient terminates: 10 ÷ 4 = 2.5', () => {
    expectValue(divide(d('10'), d('4')), '2.5')
  })

  test('carries DIVISION_DIGITS significant digits when it does not: 1 ÷ 3', () => {
    expectValue(divide(d('1'), d('3')), `0.${'3'.repeat(DIVISION_DIGITS)}`)
  })

  test('keeps the sign and DIVISION_DIGITS digits for a negative operand: -2 ÷ 3', () => {
    expectValue(divide(d('-2'), d('3')), `-0.${'6'.repeat(DIVISION_DIGITS)}`)
  })

  test('is exact when the dividend has more than DIVISION_DIGITS digits', () => {
    const digits = DIVISION_DIGITS + 10
    expectValue(divide(d('2'.repeat(digits)), d('2')), '1'.repeat(digits))
  })

  test('returns null for a zero divisor', () => {
    expect(divide(d('5'), d('0'))).toBeNull()
  })
})
