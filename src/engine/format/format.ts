import { toNumericString } from '@/engine/decimal/decimal'
import type { Decimal } from '@/engine/decimal/decimal.types'
import {
  EXPONENT_MAX,
  EXPONENT_MIN,
  RESULT_SIGNIFICANT_DIGITS,
} from './format.constants'

const formatter = (notation: 'standard' | 'scientific') =>
  new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: RESULT_SIGNIFICANT_DIGITS,
    roundingMode: 'halfExpand',
    useGrouping: false,
    signDisplay: 'negative',
    notation,
  })

const standard = formatter('standard')
const scientific = formatter('scientific')

export const format = (decimal: Decimal): string | null => {
  const value = toNumericString(decimal) as Intl.StringNumericLiteral
  const rounded = scientific.format(value)
  if (rounded.includes('∞')) return null

  const [mantissa, exponentText] = rounded.split('E')
  const exponent = Number(exponentText)
  if (exponent >= EXPONENT_MIN && exponent < EXPONENT_MAX) {
    return standard.format(value)
  }
  return `${mantissa}e${exponent < 0 ? '' : '+'}${exponent}`
}
