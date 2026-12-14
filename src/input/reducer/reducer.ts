import { calculate } from '@/engine/calculate/calculate'
import { OPERATOR } from '@/engine/parse/parse.constants'
import type { Operator } from '@/engine/parse/parse.types'
import { canAppendDigit } from '@/input/digits/digits'
import { ERROR_DISPLAY, INITIAL_STATE } from './reducer.constants'
import type {
  CalculatorAction,
  CalculatorState,
  Rejection,
} from './reducer.types'

type EditAction = Exclude<CalculatorAction, { type: 'clear' }>

const ENDS_WITH_OPERATOR = new RegExp(`${OPERATOR}$`)

const currentNumber = (expression: string) =>
  expression.slice(expression.lastIndexOf(' ') + 1)

const isNumberStart = (expression: string) =>
  expression === '' || expression === '-' || ENDS_WITH_OPERATOR.test(expression)

const withExpression = (state: CalculatorState, expression: string) => ({
  ...state,
  expression,
  rejection: null,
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
  return withExpression(state, expression + separator + part)
}

const typeDigit = (state: CalculatorState, digit: string) => {
  const current = currentNumber(state.expression)
  if (!canAppendDigit(current)) return reject(state, 'max-digits')
  if (current === '0' || current === '-0') {
    return withExpression(state, state.expression.slice(0, -1) + digit)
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
  if (expression === '' && operator === '−') return withExpression(state, '-')
  if (expression === '' || expression === '-') {
    return reject(state, 'invalid-format')
  }
  const base = ENDS_WITH_OPERATOR.test(expression)
    ? expression.slice(0, -2)
    : expression
  return withExpression(state, `${base} ${operator}`)
}

const equals = (state: CalculatorState): CalculatorState => {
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
  return withExpression(state, expression)
}

const edit = (state: CalculatorState, action: EditAction): CalculatorState => {
  switch (action.type) {
    case 'digit':
      return typeDigit(state, action.digit)
    case 'decimal':
      return typeDecimal(state)
    case 'operator':
      return typeOperator(state, action.operator)
    case 'equals':
      return equals(state)
    case 'delete':
      return deleteLast(state)
  }
}

const afterResult = (
  state: CalculatorState,
  result: string,
  action: EditAction,
): CalculatorState => {
  if (action.type === 'delete') return unchanged(state)
  if (result !== ERROR_DISPLAY) {
    if (action.type === 'equals') return unchanged(state)
    if (action.type === 'operator') {
      return {
        ...INITIAL_STATE,
        expression: `${result} ${action.operator}`,
        resumable: { expression: state.expression, result },
      }
    }
  }
  const next = edit(INITIAL_STATE, action)
  return next.rejection === null ? next : reject(state, next.rejection)
}

export const reduce = (
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState => {
  if (action.type === 'clear') return INITIAL_STATE
  if (state.result === null) return edit(state, action)
  return afterResult(state, state.result, action)
}
