import { calculate } from '@/engine/calculate/calculate'
import type { Operator } from '@/engine/parse/parse.types'
import { canAppendDigit } from '@/input/digits/digits'
import { ERROR_DISPLAY, INITIAL_STATE } from './reducer.constants'
import type {
  CalculatorAction,
  CalculatorState,
  Rejection,
} from './reducer.types'

const ENDS_WITH_OPERATOR = /[+−×÷]$/

const currentNumber = (expression: string) =>
  expression.slice(expression.lastIndexOf(' ') + 1)

const isNumberStart = (expression: string) =>
  expression === '' || expression === '-' || ENDS_WITH_OPERATOR.test(expression)

const typed = (expression: string): CalculatorState => ({
  ...INITIAL_STATE,
  expression,
})

const reject = (state: CalculatorState, rejection: Rejection) => ({
  ...state,
  rejection,
})

const unchanged = (state: CalculatorState) =>
  state.rejection === null ? state : { ...state, rejection: null }

const appendNumberPart = (state: CalculatorState, part: string) => {
  const { expression } = state
  const separator = ENDS_WITH_OPERATOR.test(expression) ? ' ' : ''
  return {
    ...state,
    expression: expression + separator + part,
    rejection: null,
  }
}

const typeDigit = (state: CalculatorState, digit: string) => {
  const current = currentNumber(state.expression)
  if (!canAppendDigit(current)) return reject(state, 'max-digits')
  if (current === '0' || current === '-0') {
    return {
      ...state,
      expression: state.expression.slice(0, -1) + digit,
      rejection: null,
    }
  }
  return appendNumberPart(state, digit)
}

const typeDecimal = (state: CalculatorState) => {
  if (isNumberStart(state.expression)) return appendNumberPart(state, '0.')
  if (currentNumber(state.expression).includes('.')) {
    return reject(state, 'invalid-format')
  }
  return appendNumberPart(state, '.')
}

const typeOperator = (state: CalculatorState, operator: Operator) => {
  const { expression } = state
  if (expression === '' && operator === '−') return typed('-')
  if (expression === '' || expression === '-') {
    return reject(state, 'invalid-format')
  }
  const base = ENDS_WITH_OPERATOR.test(expression)
    ? expression.slice(0, -2)
    : expression
  return { ...state, expression: `${base} ${operator}`, rejection: null }
}

const evaluate = (state: CalculatorState): CalculatorState => {
  const outcome = calculate(state.expression)
  if (outcome.kind === 'incomplete') return reject(state, 'invalid-format')
  return {
    ...INITIAL_STATE,
    expression: state.expression,
    result: outcome.kind === 'ok' ? outcome.display : ERROR_DISPLAY,
  }
}

const deleteLast = (state: CalculatorState): CalculatorState => {
  if (state.expression === '') return unchanged(state)
  const expression = state.expression.slice(0, -1).trimEnd()
  if (state.resumable?.result === expression) {
    return { ...INITIAL_STATE, ...state.resumable }
  }
  return { ...state, expression, rejection: null }
}

const edit = (
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState => {
  switch (action.type) {
    case 'digit':
      return typeDigit(state, action.digit)
    case 'decimal':
      return typeDecimal(state)
    case 'operator':
      return typeOperator(state, action.operator)
    case 'equals':
      return evaluate(state)
    case 'delete':
      return deleteLast(state)
    case 'clear':
      return INITIAL_STATE
  }
}

const afterResult = (
  state: CalculatorState,
  result: string,
  action: CalculatorAction,
): CalculatorState => {
  switch (action.type) {
    case 'operator':
      return {
        ...INITIAL_STATE,
        expression: `${result} ${action.operator}`,
        resumable: { expression: state.expression, result },
      }
    case 'equals':
    case 'delete':
      return unchanged(state)
    default:
      return edit(INITIAL_STATE, action)
  }
}

const afterError = (
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState => {
  const next = edit(INITIAL_STATE, action)
  if (action.type === 'clear') return next
  if (next === INITIAL_STATE) return unchanged(state)
  if (next.rejection !== null) return reject(state, next.rejection)
  return next
}

export const reduce = (
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState => {
  if (state.result === null) return edit(state, action)
  if (state.result === ERROR_DISPLAY) return afterError(state, action)
  return afterResult(state, state.result, action)
}
