import { expect, test } from 'vitest'
import { BUTTONS } from './Calculator.constants'

const byLabel = (label: string) => BUTTONS.filter((b) => b.label === label)

test('ids are unique', () => {
  const ids = BUTTONS.map((b) => b.id)
  expect(new Set(ids).size).toBe(ids.length)
})

test('every keyboard key maps to one button', () => {
  const keys = BUTTONS.flatMap((b) => b.keys)
  expect(new Set(keys).size).toBe(keys.length)
})

test.each([
  ['0', ['0']],
  ['1', ['1']],
  ['2', ['2']],
  ['3', ['3']],
  ['4', ['4']],
  ['5', ['5']],
  ['6', ['6']],
  ['7', ['7']],
  ['8', ['8']],
  ['9', ['9']],
  ['.', ['.']],
  ['+', ['+']],
  ['−', ['-']],
  ['×', ['*']],
  ['÷', ['/']],
  ['=', ['Enter', '=']],
  ['AC', ['Escape']],
  ['CE', ['Backspace']],
])('the %s button uses the spec keys %j', (label, keys) => {
  const matches = byLabel(label)
  expect(matches).toHaveLength(1)
  expect(matches[0].keys).toEqual(keys)
})

test('symbol buttons have a spoken name', () => {
  for (const button of BUTTONS) {
    if (button.kind !== 'digit') {
      expect(button.ariaLabel, button.id).toBeTruthy()
    }
  }
})
