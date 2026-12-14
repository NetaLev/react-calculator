import { expect, test } from 'vitest'
import type { CalculatorAction } from '@/input/reducer/reducer.types'
import { BUTTONS } from './Calculator.constants'
import type { KeyRole } from './Calculator.types'

test('ids are unique', () => {
  const ids = BUTTONS.map((b) => b.id)
  expect(new Set(ids).size).toBe(ids.length)
})

test.each<[string, CalculatorAction]>([
  ['0', { type: 'digit', digit: '0' }],
  ['1', { type: 'digit', digit: '1' }],
  ['2', { type: 'digit', digit: '2' }],
  ['3', { type: 'digit', digit: '3' }],
  ['4', { type: 'digit', digit: '4' }],
  ['5', { type: 'digit', digit: '5' }],
  ['6', { type: 'digit', digit: '6' }],
  ['7', { type: 'digit', digit: '7' }],
  ['8', { type: 'digit', digit: '8' }],
  ['9', { type: 'digit', digit: '9' }],
  ['.', { type: 'decimal' }],
  ['+', { type: 'operator', operator: '+' }],
  ['−', { type: 'operator', operator: '−' }],
  ['×', { type: 'operator', operator: '×' }],
  ['÷', { type: 'operator', operator: '÷' }],
  ['=', { type: 'equals' }],
  ['AC', { type: 'clear' }],
  ['CE', { type: 'delete' }],
])('the %s button sends %j', (label, action) => {
  const matches = BUTTONS.filter((b) => b.label === label)
  expect(matches).toHaveLength(1)
  expect(matches[0].action).toEqual(action)
})

const ROLES: Record<CalculatorAction['type'], KeyRole> = {
  digit: 'digit',
  decimal: 'digit',
  operator: 'op',
  equals: 'equals',
  delete: 'clear',
  clear: 'clear',
}

test('each button is styled by the kind of action it sends', () => {
  for (const button of BUTTONS) {
    expect(button.role, button.id).toBe(ROLES[button.action.type])
  }
})

test('symbol buttons have a spoken name', () => {
  for (const button of BUTTONS) {
    if (button.action.type !== 'digit') {
      expect(button.ariaLabel, button.id).toBeTruthy()
    }
  }
})
