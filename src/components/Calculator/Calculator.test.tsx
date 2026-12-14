import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/index.css' // global resets the app loads in main.tsx
import Calculator from './Calculator'

const BUTTON_NAMES = [
  'delete',
  'all clear',
  '7',
  '8',
  '9',
  'divide',
  '4',
  '5',
  '6',
  'multiply',
  '1',
  '2',
  '3',
  'subtract',
  '0',
  'decimal point',
  'equals',
  'add',
]

test('renders every button with an accessible name', async () => {
  await render(<Calculator />)

  for (const name of BUTTON_NAMES) {
    await expect
      .element(page.getByRole('button', { name, exact: true }))
      .toBeVisible()
  }
  expect(page.getByRole('button').elements()).toHaveLength(BUTTON_NAMES.length)
})

test('shows the spec symbols on the buttons', async () => {
  await render(<Calculator />)

  const labels = page
    .getByRole('button')
    .elements()
    .map((button) => button.textContent)
  expect(labels).toEqual([
    'CE',
    'AC',
    '7',
    '8',
    '9',
    '÷',
    '4',
    '5',
    '6',
    '×',
    '1',
    '2',
    '3',
    '−',
    '0',
    '.',
    '=',
    '+',
  ])
})

test('lays out the keypad as a 4-column grid with two empty cells before CE', async () => {
  await render(<Calculator />)

  const [deleteButton, , seven] = page.getByRole('button').elements()
  const keypad = page.getByRole('group', { name: 'Keypad' }).element()
  const columns = getComputedStyle(keypad)
    .gridTemplateColumns.split(' ')
    .filter(Boolean)
  expect(columns).toHaveLength(4)

  // CE sits in the third column, above 9.
  const nine = page.getByRole('button', { name: '9', exact: true }).element()
  expect(deleteButton.getBoundingClientRect().left).toBeCloseTo(
    nine.getBoundingClientRect().left,
  )
  expect(deleteButton.getBoundingClientRect().left).toBeGreaterThan(
    seven.getBoundingClientRect().left,
  )
})

test.each([
  ['wide', 1280, 800],
  ['narrow', 375, 812],
])('buttons are square and fit a %s screen', async (_, width, height) => {
  await page.viewport(width, height)
  await render(<Calculator />)

  const buttons = page.getByRole('button').elements()
  for (const button of buttons) {
    const rect = button.getBoundingClientRect()
    expect(rect.width).toBeCloseTo(rect.height, 0)
  }
  const keypad = page
    .getByRole('group', { name: 'Keypad' })
    .element()
    .getBoundingClientRect()
  expect(keypad.right).toBeLessThanOrEqual(width)
  expect(keypad.bottom).toBeLessThanOrEqual(height)
  // The keypad grows until it fills the height or the width.
  const fillsHeight = keypad.bottom > height - 20
  const fillsWidth = keypad.width > width - 40
  expect(fillsHeight || fillsWidth).toBe(true)
})

test('has a read-only display that is not a text field', async () => {
  await render(<Calculator />)

  const display = page.getByRole('status', { name: 'Display' })
  await expect.element(display).toBeInTheDocument()
  expect(display.element().tagName).toBe('OUTPUT')
  expect(page.getByRole('textbox').elements()).toHaveLength(0)
})

test('can be reached with the keyboard', async () => {
  await render(<Calculator />)

  await userEvent.tab()
  await expect
    .element(page.getByRole('button', { name: 'delete', exact: true }))
    .toHaveFocus()
  await userEvent.tab()
  await expect
    .element(page.getByRole('button', { name: 'all clear', exact: true }))
    .toHaveFocus()
})
