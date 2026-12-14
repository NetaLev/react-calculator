import { evaluate } from '@/engine/evaluate/evaluate'
import { format } from '@/engine/format/format'
import { parse } from '@/engine/parse/parse'
import type { CalculateResult } from './calculate.types'

export const calculate = (expression: string): CalculateResult => {
  const steps = parse(expression)
  if (steps === null) return { kind: 'incomplete' }
  const value = evaluate(steps)
  const display = value === null ? null : format(value)
  return display === null ? { kind: 'error' } : { kind: 'ok', display }
}
