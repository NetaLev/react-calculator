import { MAX_INPUT_DIGITS } from './digits.constants'

export const canAppendDigit = (numberLiteral: string) =>
  numberLiteral.replace(/\D/g, '').length < MAX_INPUT_DIGITS
