import { describe, expect, test } from 'vitest'
import type { Operator } from '@/engine/parse/parse.types'
import { INITIAL_STATE } from './reducer.constants'
import { reduce } from './reducer'
import type { CalculatorAction, CalculatorState } from './reducer.types'

const OPERATORS: Record<string, Operator> = {
  '+': '+',
  '-': '−',
  '−': '−',
  '×': '×',
  '÷': '÷',
}

const toAction = (key: string): CalculatorAction => {
  if (key === 'CE') return { type: 'delete' }
  if (key === 'AC') return { type: 'clear' }
  if (key === '.') return { type: 'decimal' }
  if (key === '=') return { type: 'equals' }
  if (key in OPERATORS) return { type: 'operator', operator: OPERATORS[key] }
  if (/^\d$/.test(key)) return { type: 'digit', digit: key }
  throw new Error(`Unknown key: ${key}`)
}

// 'CE' and 'AC' are words; every other token is split into single keys.
const toActions = (keys: string) =>
  keys
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) =>
      token === 'CE' || token === 'AC' ? [token] : [...token],
    )
    .map(toAction)

const press = (keys: string, state: CalculatorState = INITIAL_STATE) =>
  toActions(keys).reduce(reduce, state)

const display = (state: CalculatorState) => ({
  expression: state.expression,
  result: state.result,
})

const expectRejected = (
  keys: string,
  next: string,
  rejection: CalculatorState['rejection'],
) => {
  const before = press(keys)
  const after = press(next, before)
  expect(after).not.toBe(before)
  expect(after).toEqual({ ...before, rejection })
}

describe('rule 1: negative numbers', () => {
  test('− on an empty expression types the sign', () => {
    expect(display(press('-'))).toEqual({ expression: '-', result: null })
  })

  test('-5 + 2 = gives -3', () => {
    expect(display(press('- 5 + 2 ='))).toEqual({
      expression: '-5 + 2',
      result: '-3',
    })
  })

  test('− after a number is the subtract operator', () => {
    expect(display(press('7 - 10 ='))).toEqual({
      expression: '7 − 10',
      result: '-3',
    })
  })

  test('a second − on a lone sign is rejected', () => {
    expectRejected('-', '-', 'invalid-format')
  })
})

describe('rule 2: decimals', () => {
  test.each([
    ['.', '0.'],
    ['- .', '-0.'],
    ['2 + .', '2 + 0.'],
    ['0.05', '0.05'],
    ['1.5', '1.5'],
  ])('%s gives %s', (keys, expression) => {
    expect(press(keys).expression).toBe(expression)
  })

  test('a second point in a number is rejected', () => {
    expectRejected('1.2', '.', 'invalid-format')
  })

  test('a point in a new number after an operator is allowed', () => {
    expect(press('1.2 + 3.4').expression).toBe('1.2 + 3.4')
  })

  test('5. = gives 5, and the point stays as typed', () => {
    expect(display(press('5. ='))).toEqual({ expression: '5.', result: '5' })
  })
})

describe('rule 3: leading zeros', () => {
  test.each([
    ['0 5', '5'],
    ['- 0 5', '-5'],
    ['2 + 0 5', '2 + 5'],
    ['0.0 5', '0.05'],
  ])('%s gives %s', (keys, expression) => {
    expect(press(keys).expression).toBe(expression)
  })

  test('0 then 0 stays 0 with no rejection', () => {
    const state = press('0 0')
    expect(state.expression).toBe('0')
    expect(state.rejection).toBeNull()
  })
})

describe('rule 4: operators', () => {
  test.each([
    ['2 + ×', '2 ×'],
    ['2 + -', '2 −'],
    ['2 - ÷', '2 ÷'],
  ])('%s gives %s', (keys, expression) => {
    expect(press(keys).expression).toBe(expression)
  })

  test.each(['+', '×', '÷'])('%s on an empty expression is rejected', (key) => {
    expectRejected('', key, 'invalid-format')
  })

  test.each(['+', '-', '×', '÷'])('%s on a lone sign is rejected', (key) => {
    expectRejected('-', key, 'invalid-format')
  })

  test('2 + × 3 = gives 6', () => {
    expect(press('2 + × 3 =').result).toBe('6')
  })
})

describe('rule 5: incomplete expressions', () => {
  test.each(['', '-', '2 +'])('= on %j is rejected', (keys) => {
    expectRejected(keys, '=', 'invalid-format')
  })
})

describe('rule 6: Error', () => {
  test.each(['1 ÷ 0', '0 ÷ 0'])('%s = shows Error', (keys) => {
    expect(display(press(`${keys} =`))).toEqual({
      expression: keys,
      result: 'Error',
    })
  })

  test.each([
    ['3', '3'],
    ['-', '-'],
    ['.', '0.'],
  ])('after Error, %s acts as on an empty expression', (key, expression) => {
    expect(press(key, press('1 ÷ 0 ='))).toEqual({
      ...INITIAL_STATE,
      expression,
    })
  })

  test.each(['+', '×', '÷', '='])(
    'after Error, %s is rejected and Error stays',
    (key) => {
      expectRejected('1 ÷ 0 =', key, 'invalid-format')
    },
  )

  test('after Error, CE changes nothing', () => {
    const error = press('1 ÷ 0 =')
    expect(press('CE', error)).toEqual(error)
  })

  test('result 1e+300 then × 1000000000 = shows Error', () => {
    const big = press(`${'100000000000 × '.repeat(27)}1000 =`)
    expect(big.result).toBe('1e+300')
    expect(press('× 1000000000 =', big).result).toBe('Error')
  })
})

describe('rule 9: after a result', () => {
  test.each([
    ['5 =', '+ 2 =', '7'],
    ['1 ÷ 3 =', '× 3 =', '0.999999999999'],
    ['100000000000 × 10000000000 =', '÷ 1000 =', '1000000000000000000'],
    ['5 =', '3 =', '3'],
  ])('%s then %s gives %s', (first, rest, result) => {
    expect(press(rest, press(first)).result).toBe(result)
  })

  test('an operator continues from the result and clears the result line', () => {
    expect(display(press('2 + 3 = +'))).toEqual({
      expression: '5 +',
      result: null,
    })
  })

  test('continuing from a negative result keeps its sign', () => {
    expect(display(press('7 - 10 = - 2 ='))).toEqual({
      expression: '-3 − 2',
      result: '-5',
    })
  })

  test('continuing from an exponent result keeps it as one number', () => {
    expect(press('100000000000 × 10000000000 = +').expression).toBe('1e+21 +')
  })

  test('a digit starts a new expression', () => {
    expect(press('2 + 3 = 7')).toEqual({ ...INITIAL_STATE, expression: '7' })
  })

  test('. starts a new expression with 0.', () => {
    expect(press('2 + 3 = .')).toEqual({ ...INITIAL_STATE, expression: '0.' })
  })

  test('= again does nothing, with no rejection', () => {
    const result = press('2 + 3 =')
    expect(press('=', result)).toEqual(result)
  })
})

describe('rule 10: clear and delete', () => {
  test.each(['12 + 3', '2 + 3 =', '1 ÷ 0 =', '1.2 .'])(
    'AC after %s clears everything',
    (keys) => {
      expect(press(`${keys} AC`)).toEqual(INITIAL_STATE)
    },
  )

  test.each([
    ['12 + 3 CE', '12 +'],
    ['12 + 3 CE CE', '12'],
    ['12 CE', '1'],
    ['. CE', '0'],
    ['- . CE', '-0'],
    ['- CE', ''],
    ['5. CE', '5'],
  ])('%s gives %j', (keys, expression) => {
    expect(press(keys)).toEqual({ ...INITIAL_STATE, expression })
  })

  test('CE on an empty expression does nothing', () => {
    expect(press('CE')).toEqual(INITIAL_STATE)
  })

  test('CE after a result does nothing', () => {
    const result = press('2 + 3 =')
    expect(press('CE', result)).toEqual(result)
  })

  test.each(['+ CE', '+ × CE', '+ 4 CE CE', '+ 4 . 5 CE CE CE CE'])(
    '2 + 3 = then %s shows the result again',
    (keys) => {
      expect(press(keys, press('2 + 3 ='))).toEqual(press('2 + 3 ='))
    },
  )

  test('after CE back to a result, a digit starts a new expression', () => {
    expect(press('2 + 3 = + CE 7')).toEqual({
      ...INITIAL_STATE,
      expression: '7',
    })
  })

  test('after CE back to a result, an operator continues again', () => {
    expect(display(press('2 + 3 = + CE ×'))).toEqual({
      expression: '5 ×',
      result: null,
    })
  })
})

describe('rule 11: digit limit', () => {
  test('a 13th digit is rejected', () => {
    expectRejected('123456789012', '3', 'max-digits')
  })

  test('the sign and point do not count, a leading 0 does', () => {
    expectRejected('- 0.12345678901', '2', 'max-digits')
    expect(press('- 0.1234567890 1').expression).toBe('-0.12345678901')
  })

  test('the limit is per number', () => {
    expect(press('123456789012 + 123456789012').expression).toBe(
      '123456789012 + 123456789012',
    )
    expectRejected('1 + 123456789012', '3', 'max-digits')
  })

  test('a continued result with more than 12 digits is exempt', () => {
    expect(display(press('999999 × 999999999999 = + 123456789012 ='))).toEqual({
      expression: '999998999999000000 + 123456789012',
      result: '999999123456000000',
    })
  })
})

describe('rejections', () => {
  test('the next accepted key clears the rejection', () => {
    expect(press('1.2 . 3')).toEqual({ ...INITIAL_STATE, expression: '1.23' })
  })

  test('a key that changes nothing clears the rejection too', () => {
    expect(press('+ CE')).toEqual(INITIAL_STATE)
  })

  test('each repeated rejection returns a new state', () => {
    const once = press('+')
    const twice = press('+', once)
    expect(twice).not.toBe(once)
    expect(twice.rejection).toBe('invalid-format')
  })
})

describe('acceptance examples end to end', () => {
  test.each([
    ['2 + 3 =', '5'],
    ['2 + 3 × 4 =', '14'],
    ['8 ÷ 4 × 2 =', '4'],
    ['0.1 + 0.2 =', '0.3'],
    ['0.3 - 0.1 - 0.2 =', '0'],
    ['10 ÷ 4 =', '2.5'],
  ])('%s gives %s', (keys, result) => {
    expect(press(keys).result).toBe(result)
  })
})
