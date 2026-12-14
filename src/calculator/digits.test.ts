import { expect, test } from 'vitest'
import { canAppendDigit } from './digits'

test('a number with 12 digits takes no more (sign and point not counted, leading 0 counted)', () => {
  expect(canAppendDigit('-0.12345678901')).toBe(false)
})

test('a number with 11 digits takes one more', () => {
  expect(canAppendDigit('-0.1234567890')).toBe(true)
})
