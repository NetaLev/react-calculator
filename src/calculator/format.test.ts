import { expect, test } from 'vitest'
import { parseDecimal } from './decimal'
import { format } from './format'
import { tokenize } from './tokenize'

const formatLiteral = (literal: string) => format(parseDecimal(literal))

test.each([
  ['0.3333333333333333', '0.333333333333'],
  ['2.5', '2.5'],
  ['-3', '-3'],
  ['1.500', '1.5'],
])('%s shows as %s', (literal, display) => {
  expect(formatLiteral(literal)).toBe(display)
})

test('rounds a negative tie away from zero', () => {
  expect(formatLiteral('-0.1234567890125')).toBe('-0.123456789013')
})

test('1e+20 stays plain', () => {
  expect(formatLiteral('1e+20')).toBe('100000000000000000000')
})

test.each([
  ['1.5e+21', '1.5e+21'],
  ['-1.5e-8', '-1.5e-8'],
  ['1e-400', '1e-400'],
])('%s uses exponent form %s', (literal, display) => {
  expect(formatLiteral(literal)).toBe(display)
})

test.each(['1e+400', '-1e+400'])(
  '%s is too large and gives null',
  (literal) => {
    expect(formatLiteral(literal)).toBeNull()
  },
)

test('1e-1000000000 gives null instead of throwing', () => {
  expect(formatLiteral('1e-1000000000')).toBeNull()
})

test.each([
  '0.3333333333333333',
  '-0.1234567890125',
  '123456789012345',
  '999999999999999999999',
  '-1.5e-8',
  '9.99999999998e+23',
  '1e-400',
])('the output for %s tokenizes back to the same value', (literal) => {
  const display = formatLiteral(literal)
  expect(display).not.toBeNull()
  if (display === null) return
  expect(tokenize(display)).toEqual([{ kind: 'number', value: display }])
  expect(formatLiteral(display)).toBe(display)
})
