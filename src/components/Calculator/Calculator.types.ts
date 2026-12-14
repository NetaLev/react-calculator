export type ButtonKind =
  'digit' | 'decimal' | 'operator' | 'equals' | 'delete' | 'clear'

export type Operator = '+' | '−' | '×' | '÷'

export type CalculatorButton = {
  /** Stable React key, e.g. `digit-7`, `operator-add`. */
  id: string
  kind: ButtonKind
  /** Visible text on the button. */
  label: string
  /** Spoken name, when the visible label is a symbol. */
  ariaLabel?: string
  /** Keyboard keys that trigger this button (`KeyboardEvent.key` values). */
  keys: readonly string[]
  /** Input the button adds: a digit, `.` or an operator. */
  value?: string
}
