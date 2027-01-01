import { expect, test } from 'vitest'
import { initialLocale } from '../src/i18n'

test.each([
  [null, 'id', 'id'],
  [null, 'id-ID', 'id'],
  [null, 'en-ID', 'en'],
  [null, 'de', 'en'],
  [null, '', 'en'],
  ['en', 'id', 'en'],
  ['id', 'de', 'id'],
  ['fr', 'id', 'id'],
] as const)('saved %s with system language "%s" gives %s', (saved, system, expected) => {
  expect(initialLocale(saved, system)).toBe(expected)
})
