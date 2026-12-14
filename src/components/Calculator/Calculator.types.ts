import type { CalculatorAction } from '@/input/reducer/reducer.types'

export type KeyRole = 'digit' | 'op' | 'clear' | 'equals'

export type CalculatorButton = {
  id: string
  label: string
  ariaLabel?: string
  role: KeyRole
  action: CalculatorAction
}
