import type { CalculateResult } from './calculator.types'
import { evaluate } from './evaluate'
import { format } from './format'
import { tokenize } from './tokenize'

export const calculate = (expression: string): CalculateResult => {
  const tokens = tokenize(expression)
  if (tokens === null) return { kind: 'incomplete' }
  const value = evaluate(tokens)
  const display = value && format(value)
  return display === null ? { kind: 'error' } : { kind: 'ok', display }
}
