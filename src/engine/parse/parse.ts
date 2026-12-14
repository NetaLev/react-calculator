import { UNSIGNED_DECIMAL } from '@/engine/decimal/decimal.constants'
import { parseDecimal } from '@/engine/decimal/decimal'
import { OPERATOR } from './parse.constants'
import type { Operator, Step } from './parse.types'

const EXPRESSION = new RegExp(
  `^-?${UNSIGNED_DECIMAL}(?:${OPERATOR}${UNSIGNED_DECIMAL})*$`,
)
const INCOMPLETE = new RegExp(`^-?$|${OPERATOR}$`)
const STEP = new RegExp(`(${OPERATOR}?)(-?${UNSIGNED_DECIMAL})`, 'g')

export const parse = (expression: string): Step[] | null => {
  const compact = expression.replace(/\s+/g, '')
  if (INCOMPLETE.test(compact)) return null
  if (!EXPRESSION.test(compact)) {
    throw new Error(`Malformed expression: ${expression}`)
  }
  return Array.from(compact.matchAll(STEP), ([, operator, number]) => ({
    operator: (operator || '+') as Operator,
    operand: parseDecimal(number),
  }))
}
