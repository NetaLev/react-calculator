import type { CalculatorState } from './reducer.types'

export const ERROR_DISPLAY = 'Error'

export const INITIAL_STATE: CalculatorState = {
  expression: '',
  result: null,
  resumable: null,
  rejection: null,
}
