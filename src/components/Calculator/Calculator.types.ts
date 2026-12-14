export type ButtonKind =
  'digit' | 'decimal' | 'operator' | 'equals' | 'delete' | 'clear'

export type Operator = '+' | '−' | '×' | '÷'

export type CalculatorButton = {
  id: string
  kind: ButtonKind
  label: string
  ariaLabel?: string
  keys: readonly string[]
  value?: string
}
