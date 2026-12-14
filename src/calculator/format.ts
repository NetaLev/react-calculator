import {
  EXPONENT_MAX,
  EXPONENT_MIN,
  RESULT_SIGNIFICANT_DIGITS,
} from './calculator.constants'
import type { Decimal } from './calculator.types'
import { toNumericString } from './decimal'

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

const formatScientific = (value: Intl.StringNumericLiteral) => {
  try {
    return scientific.format(value)
  } catch {
    return null
  }
}

export const format = (decimal: Decimal): string | null => {
  const value = toNumericString(decimal) as Intl.StringNumericLiteral
  const rounded = formatScientific(value)
  if (rounded === null || rounded.includes('∞')) return null

  const [mantissa, exponentText] = rounded.split('E')
  const exponent = Number(exponentText)
  if (exponent >= EXPONENT_MIN && exponent < EXPONENT_MAX) {
    return standard.format(value)
  }
  return `${mantissa}e${exponent < 0 ? '' : '+'}${exponent}`
}
