import type { Operator } from '@/engine/parse/parse.types'

export type Rejection = 'invalid-format' | 'max-digits'

export type CalculatorState = {
  expression: string
  result: string | null
  resumable: { expression: string; result: string } | null
  rejection: Rejection | null
}

export type CalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'delete' }
  | { type: 'clear' }

export type EditAction = Exclude<CalculatorAction, { type: 'clear' }>
