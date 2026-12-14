import type { CalculatorButton } from './Calculator.types'

const digit = (value: string): CalculatorButton => ({
  id: `digit-${value}`,
  kind: 'digit',
  label: value,
  keys: [value],
  value,
})

/** Keypad buttons in grid order (left to right, top to bottom), which is also the tab order. */
export const BUTTONS: readonly CalculatorButton[] = [
  {
    id: 'delete',
    kind: 'delete',
    label: 'CE',
    ariaLabel: 'delete',
    keys: ['Backspace'],
  },
  {
    id: 'clear',
    kind: 'clear',
    label: 'AC',
    ariaLabel: 'all clear',
    keys: ['Escape'],
  },
  digit('7'),
  digit('8'),
  digit('9'),
  {
    id: 'operator-divide',
    kind: 'operator',
    label: '÷',
    ariaLabel: 'divide',
    keys: ['/'],
    value: '÷',
  },
  digit('4'),
  digit('5'),
  digit('6'),
  {
    id: 'operator-multiply',
    kind: 'operator',
    label: '×',
    ariaLabel: 'multiply',
    keys: ['*'],
    value: '×',
  },
  digit('1'),
  digit('2'),
  digit('3'),
  {
    id: 'operator-subtract',
    kind: 'operator',
    label: '−',
    ariaLabel: 'subtract',
    keys: ['-'],
    value: '−',
  },
  digit('0'),
  {
    id: 'decimal',
    kind: 'decimal',
    label: '.',
    ariaLabel: 'decimal point',
    keys: ['.'],
    value: '.',
  },
  {
    id: 'equals',
    kind: 'equals',
    label: '=',
    ariaLabel: 'equals',
    keys: ['Enter', '='],
  },
  {
    id: 'operator-add',
    kind: 'operator',
    label: '+',
    ariaLabel: 'add',
    keys: ['+'],
    value: '+',
  },
]
