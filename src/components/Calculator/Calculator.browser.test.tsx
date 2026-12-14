import { act } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/index.css'
import Calculator from './Calculator'
import { BUTTONS } from './Calculator.constants'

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

const NAME_FOR_SYMBOL: Record<string, string> = {
  ...Object.fromEntries(
    BUTTONS.flatMap((b) => (b.ariaLabel ? [[b.label, b.ariaLabel]] : [])),
  ),
  '-': 'subtract',
}

const button = (name: string) => page.getByRole('button', { name, exact: true })

const toButtonNames = (input: string) =>
  input
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) => (token in NAME_FOR_SYMBOL ? [token] : [...token]))
    .map((symbol) => NAME_FOR_SYMBOL[symbol] ?? symbol)

const press = async (input: string) => {
  for (const name of toButtonNames(input)) {
    await button(name).click()
  }
}

const expressionDisplayArea = () =>
  page.getByRole('group', { name: 'Expression' })
const resultDisplayArea = () => page.getByRole('group', { name: 'Result' })

const expectDisplay = async (expression: string, result: string) => {
  await expect
    .poll(() => [
      expressionDisplayArea().element().textContent,
      resultDisplayArea().element().textContent,
    ])
    .toEqual([expression, result])
}

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

const toast = (message: string) => page.getByText(message, { exact: true })

describe('layout', () => {
  test('renders every button with an accessible name', async () => {
    await render(<Calculator />)

    for (const name of BUTTON_NAMES) {
      await expect.element(button(name)).toBeVisible()
    }
    expect(page.getByRole('button').elements()).toHaveLength(
      BUTTON_NAMES.length,
    )
  })

  test('shows the spec symbols on the buttons', async () => {
    await render(<Calculator />)

    const labels = page
      .getByRole('button')
      .elements()
      .map((element) => element.textContent)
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

    const buttons = page.getByRole('button').elements()
    const [deleteButton, , seven] = buttons
    const columns = new Set(
      buttons.map((element) =>
        Math.round(element.getBoundingClientRect().left),
      ),
    )
    expect(columns.size).toBe(4)

    const nine = button('9').element()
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
    for (const element of buttons) {
      const rect = element.getBoundingClientRect()
      expect(rect.width).toBeCloseTo(rect.height, 0)
    }
    const keypad = page
      .getByRole('group', { name: 'Keypad' })
      .element()
      .getBoundingClientRect()
    expect(keypad.right).toBeLessThanOrEqual(width)
    expect(keypad.bottom).toBeLessThanOrEqual(height)
    const fillsHeight = keypad.bottom > height - 20
    const fillsWidth = keypad.width > width - 40
    expect(fillsHeight || fillsWidth).toBe(true)
  })

  test.each([
    ['wide', 1280, 720],
    ['narrow', 375, 812],
  ])(
    'the display is as wide as the keypad and sits directly above it on a %s screen',
    async (_, width, height) => {
      await page.viewport(width, height)
      await render(<Calculator />)

      const display = page
        .getByRole('status', { name: 'Display' })
        .element()
        .getBoundingClientRect()
      const keypad = page
        .getByRole('group', { name: 'Keypad' })
        .element()
        .getBoundingClientRect()
      expect(display.left).toBeCloseTo(keypad.left, 0)
      expect(display.right).toBeCloseTo(keypad.right, 0)
      expect(display.bottom).toBeLessThanOrEqual(keypad.top)
      expect(keypad.top - display.bottom).toBeLessThan(20)
    },
  )

  test('has a read-only display that is not a text field', async () => {
    await render(<Calculator />)

    const display = page.getByRole('status', { name: 'Display' })
    await expect.element(display).toBeInTheDocument()
    expect(display.element().tagName).toBe('OUTPUT')
    expect(page.getByRole('textbox').elements()).toHaveLength(0)
  })
})

describe('button presses', () => {
  test('starts with empty expression and result display areas', async () => {
    await render(<Calculator />)

    await expectDisplay('', '')
  })

  test('shows the expression with the spec symbols while typing, and no result', async () => {
    await render(<Calculator />)

    await press('- 5 + 2 × 3 ÷ 4 − 1')
    await expectDisplay('-5 + 2 × 3 ÷ 4 − 1', '')
  })

  test('= shows the result and keeps the expression', async () => {
    await render(<Calculator />)

    await press('2 + 3 =')
    await expectDisplay('2 + 3', '5')
  })

  test.each([
    ['2 + 3 =', '5'],
    ['7 − 10 =', '-3'],
    ['6 × 7 =', '42'],
    ['10 ÷ 4 =', '2.5'],
    ['2 + 3 × 4 =', '14'],
    ['8 ÷ 4 × 2 =', '4'],
    ['10 − 4 − 3 =', '3'],
    ['-5 + 2 =', '-3'],
    ['0.1 + 0.2 =', '0.3'],
    ['0.3 − 0.1 − 0.2 =', '0'],
    ['1.1 − 1 − 0.1 =', '0'],
    ['1 ÷ 3 =', '0.333333333333'],
    ['2 ÷ 3 =', '0.666666666667'],
    ['246913578025 ÷ 2 =', '123456789013'],
    ['-5 × 0 =', '0'],
    ['1 ÷ 0 =', 'Error'],
    ['0 ÷ 0 =', 'Error'],
    ['999999 × 999999999999 =', '999998999999000000'],
    ['999999999999 × 999999999999 =', '9.99999999998e+23'],
    ['100000000000 × 10000000000 =', '1e+21'],
    ['999999999999 × 1000000000 + 999999999 =', '1e+21'],
    ['1 ÷ 1000000 =', '0.000001'],
    ['1 ÷ 10000000 =', '1e-7'],
    ['5. =', '5'],
    ['2 + × 3 =', '6'],
    ['5 = + 2 =', '7'],
    ['1 ÷ 3 = × 3 =', '0.999999999999'],
    ['100000000000 × 10000000000 = ÷ 1000 =', '1000000000000000000'],
    ['5 = 3 =', '3'],
  ])('acceptance: %s gives %s', async (input, result) => {
    await render(<Calculator />)

    await press(input)
    await expect
      .poll(() => resultDisplayArea().element().textContent)
      .toBe(result)
  })

  test('2 + = changes nothing and shows the toast', async () => {
    await render(<Calculator />)

    await press('2 + =')
    await expectDisplay('2 +', '')
    await expect.element(toast('Invalid format used')).toBeVisible()
  })

  test('a digit after Error starts a new expression', async () => {
    await render(<Calculator />)

    await press('1 ÷ 0 = 7')
    await expectDisplay('7', '')
  })

  test('an operator after a result continues from it, and CE brings the result back', async () => {
    await render(<Calculator />)

    await press('2 + 3 = +')
    await expectDisplay('5 +', '')
    await press('CE')
    await expectDisplay('2 + 3', '5')
  })

  test.each([
    ['while typing', '2 + 3'],
    ['after a result', '2 + 3 ='],
    ['after Error', '1 ÷ 0 ='],
  ])('AC clears both lines %s', async (_, input) => {
    await render(<Calculator />)

    await press(`${input} AC`)
    await expectDisplay('', '')
  })
})

describe('keyboard', () => {
  test('Tab visits the buttons in grid order', async () => {
    await render(<Calculator />)

    for (const name of BUTTON_NAMES) {
      await userEvent.tab()
      await expect.element(button(name)).toHaveFocus()
    }
  })

  test('Enter and Space press the focused button', async () => {
    await render(<Calculator />)

    button('7').element().focus()
    await userEvent.keyboard('{Enter}')
    await expectDisplay('7', '')
    await userEvent.keyboard('[Space]')
    await expectDisplay('77', '')
  })

  test('there are no keyboard shortcuts', async () => {
    await render(<Calculator />)

    await userEvent.keyboard('5+3=')
    button('7').element().focus()
    await userEvent.keyboard('5{Backspace}{Escape}')
    await expectDisplay('', '')
  })
})

describe('toast', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  test('the status region is in the page before any rejection', async () => {
    await render(<Calculator />)

    expect(page.getByRole('status').elements()).toHaveLength(2)
  })

  test.each([
    ['an operator on an empty expression', '+', 'Invalid format used'],
    ['a second decimal point', '1 . 2 .', 'Invalid format used'],
    ['= after an operator', '2 + =', 'Invalid format used'],
    ['a 13th digit', '1234567890123', 'Maximum 12 digits'],
  ])('%s shows “%s” politely', async (_, input, message) => {
    await render(<Calculator />)

    await press(input)
    await expect.element(toast(message)).toBeVisible()
    const region = toast(message).element().closest('[role="status"]')
    expect(region).not.toBeNull()
    expect(region?.tagName).not.toBe('OUTPUT')
  })

  test('hides after 800 ms', async () => {
    vi.useFakeTimers()
    await render(<Calculator />)

    await press('+')
    await advance(799)
    expect(toast('Invalid format used').query()).not.toBeNull()
    await advance(1)
    expect(toast('Invalid format used').query()).toBeNull()
  })

  test('a repeated rejection restarts the 800 ms', async () => {
    vi.useFakeTimers()
    await render(<Calculator />)

    await press('+')
    await advance(500)
    await press('+')
    await advance(799)
    expect(toast('Invalid format used').query()).not.toBeNull()
    await advance(1)
    expect(toast('Invalid format used').query()).toBeNull()
  })

  test('the next key that is not rejected hides it straight away', async () => {
    await render(<Calculator />)

    await press('+')
    await expect.element(toast('Invalid format used')).toBeVisible()
    await press('5')
    await expect.element(toast('Invalid format used')).not.toBeInTheDocument()
  })
})

describe('long expressions', () => {
  const fillUntilScrolling = () => {
    const line = expressionDisplayArea().element()
    const one = button('1').element() as HTMLButtonElement
    const add = button('add').element() as HTMLButtonElement
    for (let i = 0; i < 1000 && line.scrollHeight <= line.clientHeight; i++) {
      one.click()
      add.click()
    }
    one.click()
  }

  const isScrolledToEnd = (line: Element) =>
    Math.abs(line.scrollTop + line.clientHeight - line.scrollHeight) <= 1

  test('a short expression display area is not focusable', async () => {
    await render(<Calculator />)

    await press('1 + 2')
    await expect
      .element(expressionDisplayArea())
      .not.toHaveAttribute('tabindex')
    ;(expressionDisplayArea().element() as HTMLElement).focus()
    await expect.element(expressionDisplayArea()).not.toHaveFocus()
  })

  test('wraps up to 15% of the screen height, then scrolls to the end', async () => {
    await page.viewport(375, 812)
    await render(<Calculator />)

    fillUntilScrolling()
    const line = expressionDisplayArea().element()
    expect(line.getBoundingClientRect().height).toBeLessThanOrEqual(
      window.innerHeight * 0.15 + 1,
    )
    await expect.poll(() => isScrolledToEnd(line)).toBe(true)
  })

  test('scrolls back to the end when the expression changes', async () => {
    await page.viewport(375, 812)
    await render(<Calculator />)

    fillUntilScrolling()
    const line = expressionDisplayArea().element()
    line.scrollTop = 0
    await press('2')
    await expect.poll(() => isScrolledToEnd(line)).toBe(true)
  })

  test('becomes a tab stop while it scrolls, and stops being one after AC', async () => {
    await page.viewport(375, 812)
    await render(<Calculator />)

    fillUntilScrolling()
    await expect
      .element(expressionDisplayArea())
      .toHaveAttribute('tabindex', '0')
    ;(expressionDisplayArea().element() as HTMLElement).focus()
    await expect.element(expressionDisplayArea()).toHaveFocus()

    await press('AC')
    await expect
      .element(expressionDisplayArea())
      .not.toHaveAttribute('tabindex')
    ;(expressionDisplayArea().element() as HTMLElement).focus()
    await expect.element(expressionDisplayArea()).not.toHaveFocus()
  })

  test('keeps the buttons at least 44px while the expression is at its maximum height', async () => {
    await page.viewport(375, 812)
    await render(<Calculator />)

    fillUntilScrolling()
    for (const element of page.getByRole('button').elements()) {
      expect(element.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    }
  })

  test('does not move or resize the keypad', async () => {
    await page.viewport(375, 812)
    await render(<Calculator />)

    const keypad = page.getByRole('group', { name: 'Keypad' }).element()
    const before = keypad.getBoundingClientRect().toJSON()
    fillUntilScrolling()
    expect(keypad.getBoundingClientRect().toJSON()).toEqual(before)
  })
})
