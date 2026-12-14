export type Operator = '+' | '−' | '×' | '÷'

export type Token =
  { kind: 'number'; value: string } | { kind: 'operator'; operator: Operator }

export type Decimal = { coefficient: bigint; exponent: number }

export type CalculateResult =
  { kind: 'ok'; display: string } | { kind: 'incomplete' } | { kind: 'error' }
