import type { Decimal } from '@/engine/decimal/decimal.types'

// Subtract is `−` (U+2212). A hyphen `-` is always part of a number:
// the sign (`-5`) or an exponent (`1e-7`). See docs/ARCHITECTURE.md.
export type Operator = '+' | '−' | '×' | '÷'

export type Step = { operator: Operator; operand: Decimal }
