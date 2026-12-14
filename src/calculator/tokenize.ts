import type { Operator, Token } from './calculator.types'

const NUMBER = /-?\d+(?:\.\d*)?(?:e[+-]\d+)?/y
const OPERATOR = /[+−×÷]/y
const LONE_SIGN = /-\s*$/y
const WHITESPACE = /\s*/y

const matchAt = (pattern: RegExp, expression: string, index: number) => {
  pattern.lastIndex = index
  return pattern.exec(expression)?.[0] ?? ''
}

const malformed = (expression: string, index: number, expected: string) =>
  new Error(`Expected ${expected} at ${index}: ${expression}`)

export const tokenize = (expression: string): Token[] | null => {
  const tokens: Token[] = []
  let index = 0
  const skipWhitespace = () => {
    index += matchAt(WHITESPACE, expression, index).length
  }

  for (;;) {
    skipWhitespace()
    if (index === expression.length) return null
    const isFirst = tokens.length === 0
    if (isFirst && matchAt(LONE_SIGN, expression, index)) return null
    const number = matchAt(NUMBER, expression, index)
    if (!number || (!isFirst && number.startsWith('-'))) {
      throw malformed(expression, index, 'a number')
    }
    tokens.push({ kind: 'number', value: number })
    index += number.length

    skipWhitespace()
    if (index === expression.length) return tokens
    const operator = matchAt(OPERATOR, expression, index)
    if (!operator) throw malformed(expression, index, 'an operator')
    tokens.push({ kind: 'operator', operator: operator as Operator })
    index += operator.length
  }
}
