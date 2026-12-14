import type { Decimal, Operator, Token } from './calculator.types'
import { add, divide, multiply, parseDecimal, subtract } from './decimal'

const numberAt = (tokens: readonly Token[], index: number): Decimal => {
  const token = tokens[index]
  if (token?.kind !== 'number') throw new Error(`Expected a number at ${index}`)
  return parseDecimal(token.value)
}

const operatorAt = (tokens: readonly Token[], index: number): Operator => {
  const token = tokens[index]
  if (token?.kind !== 'operator') {
    throw new Error(`Expected an operator at ${index}`)
  }
  return token.operator
}

export const evaluate = (tokens: readonly Token[]): Decimal | null => {
  const terms: Decimal[] = []
  const signs: ('+' | '−')[] = []
  let term = numberAt(tokens, 0)

  for (let index = 1; index < tokens.length; index += 2) {
    const operator = operatorAt(tokens, index)
    const operand = numberAt(tokens, index + 1)
    if (operator === '×') {
      term = multiply(term, operand)
    } else if (operator === '÷') {
      const quotient = divide(term, operand)
      if (quotient === null) return null
      term = quotient
    } else {
      terms.push(term)
      signs.push(operator)
      term = operand
    }
  }
  terms.push(term)

  return terms.reduce((sum, next, index) =>
    signs[index - 1] === '+' ? add(sum, next) : subtract(sum, next),
  )
}
