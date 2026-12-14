import { add, divide, multiply, negate, ZERO } from '@/engine/decimal/decimal'
import type { Decimal } from '@/engine/decimal/decimal.types'
import type { Step } from '@/engine/parse/parse.types'

export const evaluate = (steps: readonly Step[]): Decimal | null => {
  let sum = ZERO
  let term = ZERO

  for (const { operator, operand } of steps) {
    if (operator === '+' || operator === '−') {
      sum = add(sum, term)
      term = operator === '−' ? negate(operand) : operand
    } else if (operator === '×') {
      term = multiply(term, operand)
    } else {
      const quotient = divide(term, operand)
      if (quotient === null) return null
      term = quotient
    }
  }

  return add(sum, term)
}
