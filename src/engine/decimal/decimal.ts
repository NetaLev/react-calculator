import { DIVISION_DIGITS, UNSIGNED_DECIMAL } from './decimal.constants'
import type { Decimal } from './decimal.types'

const DECIMAL_LITERAL = new RegExp(`^-?${UNSIGNED_DECIMAL}$`)

export const ZERO: Decimal = { coefficient: 0n, exponent: 0 }

const normalize = (coefficient: bigint, exponent: number): Decimal => {
  if (coefficient === 0n) return ZERO
  while (coefficient % 10n === 0n) {
    coefficient /= 10n
    exponent += 1
  }
  return { coefficient, exponent }
}

const digitCount = (value: bigint) =>
  (value < 0n ? -value : value).toString().length

export const parseDecimal = (literal: string): Decimal => {
  if (!DECIMAL_LITERAL.test(literal)) {
    throw new Error(`Not a decimal literal: ${literal}`)
  }
  const [mantissa, exponent = '0'] = literal.split('e')
  const [integer, fraction = ''] = mantissa.split('.')
  const coefficient = BigInt(`${integer}${fraction}`)
  return normalize(coefficient, Number(exponent) - fraction.length)
}

export const toNumericString = ({ coefficient, exponent }: Decimal) =>
  exponent === 0 ? `${coefficient}` : `${coefficient}e${exponent}`

const scaleTo = ({ coefficient, exponent }: Decimal, target: number) =>
  coefficient * 10n ** BigInt(exponent - target)

export const add = (a: Decimal, b: Decimal): Decimal => {
  const exponent = Math.min(a.exponent, b.exponent)
  return normalize(scaleTo(a, exponent) + scaleTo(b, exponent), exponent)
}

export const negate = ({ coefficient, exponent }: Decimal): Decimal => ({
  coefficient: -coefficient,
  exponent,
})

export const subtract = (a: Decimal, b: Decimal) => add(a, negate(b))

export const multiply = (a: Decimal, b: Decimal) =>
  normalize(a.coefficient * b.coefficient, a.exponent + b.exponent)

export const divide = (a: Decimal, b: Decimal): Decimal | null => {
  if (b.coefficient === 0n) return null
  const shift = Math.max(
    0,
    DIVISION_DIGITS + digitCount(b.coefficient) - digitCount(a.coefficient),
  )
  const quotient = (a.coefficient * 10n ** BigInt(shift)) / b.coefficient
  return normalize(quotient, a.exponent - b.exponent - shift)
}
