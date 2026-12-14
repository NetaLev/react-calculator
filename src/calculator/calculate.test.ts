import { describe, expect, test } from 'vitest'
import { calculate } from './calculate'

const ok = (display: string) => ({ kind: 'ok', display })

describe('spec acceptance examples', () => {
  test.each([
    ['2 + 3', '5'],
    ['7 − 10', '-3'],
    ['6 × 7', '42'],
    ['10 ÷ 4', '2.5'],
    ['2 + 3 × 4', '14'],
    ['8 ÷ 4 × 2', '4'],
    ['10 − 4 − 3', '3'],
    ['-5 + 2', '-3'],
    ['0.1 + 0.2', '0.3'],
    ['0.3 − 0.1 − 0.2', '0'],
    ['1.1 − 1 − 0.1', '0'],
    ['1 ÷ 3', '0.333333333333'],
    ['2 ÷ 3', '0.666666666667'],
    ['246913578025 ÷ 2', '123456789013'],
    ['-5 × 0', '0'],
    ['999999 × 999999999999', '999998999999000000'],
    ['999999999999 × 999999999999', '9.99999999998e+23'],
    ['100000000000 × 10000000000', '1e+21'],
    ['999999999999 × 1000000000 + 999999999', '1e+21'],
    ['1 ÷ 1000000', '0.000001'],
    ['1 ÷ 10000000', '1e-7'],
    ['5.', '5'],
  ])('%s = %s', (expression, display) => {
    expect(calculate(expression)).toEqual(ok(display))
  })

  test.each(['1 ÷ 0', '0 ÷ 0'])('%s = Error', (expression) => {
    expect(calculate(expression)).toEqual({ kind: 'error' })
  })

  test('2 + = is incomplete', () => {
    expect(calculate('2 +')).toEqual({ kind: 'incomplete' })
  })

  test.each([
    ['5', '+ 2', '7'],
    ['1 ÷ 3', '× 3', '0.999999999999'],
    ['100000000000 × 10000000000', '÷ 1000', '1000000000000000000'],
  ])('%s = then %s = gives %s', (first, rest, display) => {
    const result = calculate(first)
    expect(result.kind).toBe('ok')
    if (result.kind !== 'ok') return
    expect(calculate(`${result.display} ${rest}`)).toEqual(ok(display))
  })

  test('result 1e+300 then × 1000000000 = is Error', () => {
    const result = calculate('1e+300')
    expect(result).toEqual(ok('1e+300'))
    if (result.kind !== 'ok') return
    expect(calculate(`${result.display} × 1000000000`)).toEqual({
      kind: 'error',
    })
  })
})

test.each(['', '-'])('%j is incomplete', (expression) => {
  expect(calculate(expression)).toEqual({ kind: 'incomplete' })
})
