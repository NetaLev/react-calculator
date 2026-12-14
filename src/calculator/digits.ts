import { MAX_INPUT_DIGITS } from './calculator.constants'

export const canAppendDigit = (numberLiteral: string) =>
  numberLiteral.replace(/\D/g, '').length < MAX_INPUT_DIGITS
