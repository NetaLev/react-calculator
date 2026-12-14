import type { Decimal } from '@/engine/decimal/decimal.types'

export type Operator = '+' | '−' | '×' | '÷'

export type Step = { operator: Operator; operand: Decimal }
