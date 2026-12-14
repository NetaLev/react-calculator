import type { Operator } from '@/engine/parse/parse.types'
import type { Rejection } from '@/input/reducer/reducer.types'
import type { CalculatorButton } from './Calculator.types'

const digit = (value: string): CalculatorButton => ({
  id: `digit-${value}`,
  label: value,
  action: { type: 'digit', digit: value },
})

const operator = (value: Operator, name: string): CalculatorButton => ({
  id: `operator-${name}`,
  label: value,
  ariaLabel: name,
  action: { type: 'operator', operator: value },
})

export const BUTTONS: readonly CalculatorButton[] = [
  {
    id: 'delete',
    label: 'CE',
    ariaLabel: 'delete',
    action: { type: 'delete' },
  },
  {
    id: 'clear',
    label: 'AC',
    ariaLabel: 'all clear',
    action: { type: 'clear' },
  },
  digit('7'),
  digit('8'),
  digit('9'),
  operator('÷', 'divide'),
  digit('4'),
  digit('5'),
  digit('6'),
  operator('×', 'multiply'),
  digit('1'),
  digit('2'),
  digit('3'),
  operator('−', 'subtract'),
  digit('0'),
  {
    id: 'decimal',
    label: '.',
    ariaLabel: 'decimal point',
    action: { type: 'decimal' },
  },
  {
    id: 'equals',
    label: '=',
    ariaLabel: 'equals',
    action: { type: 'equals' },
  },
  operator('+', 'add'),
]

export const REJECTION_MESSAGES: Record<Rejection, string> = {
  'invalid-format': 'Invalid format used',
  'max-digits': 'Maximum 12 digits',
}

export const TOAST_DURATION_MS = 2000
