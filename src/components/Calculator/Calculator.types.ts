import type { CalculatorAction } from '@/input/reducer/reducer.types'

export type CalculatorButton = {
  id: string
  label: string
  ariaLabel?: string
  action: CalculatorAction
}
