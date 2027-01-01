import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, expect, test } from 'vitest'

const dir = mkdtempSync(path.join(tmpdir(), 'checks-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

const run = (script: string, ...args: string[]) =>
  spawnSync(process.execPath, [path.join(import.meta.dirname, script), ...args], { encoding: 'utf8' })

function write(name: string, value: unknown) {
  const file = path.join(dir, name)
  writeFileSync(file, JSON.stringify(value))
  return file
}

const licences = (packages: Record<string, object>) =>
  run('check-licenses.mjs', write('package-lock.json', { packages: { '': {}, ...packages } })).status

test.each(['MIT', 'Apache-2.0', '(MIT OR GPL-3.0-only)', '(MIT AND ISC)'])('accepts the licence %s', (license) => {
  expect(licences({ 'node_modules/a': { license } })).toBe(0)
})

test.each(['GPL-3.0-only', 'LGPL-2.1', 'AGPL-3.0', '(MIT AND GPL-2.0)', '(MIT OR ISC) AND GPL-2.0', 'Custom', undefined])(
  'rejects the licence %s',
  (license) => {
    expect(licences({ 'node_modules/a': { license } })).toBe(1)
  },
)

test('limits the MIT exceptions to ssh2, cpu-features and buildcheck, and skips workspace links', () => {
  expect(licences({ 'node_modules/ssh2': {}, 'node_modules/x/node_modules/cpu-features': {}, 'node_modules/buildcheck': {} })).toBe(0)
  expect(licences({ 'node_modules/ssh2-other': {} })).toBe(1)
  expect(licences({ 'node_modules/@local/a': { link: true } })).toBe(0)
})

const locales = (en: object, id: object) => run('check-locales.mjs', write('en.json', en), write('id.json', id))

test('accepts matching translations, including plurals that differ', () => {
  const en = { a: { b: '{count, plural, one {# row of {table}} other {# rows of {table}}}' } }
  const id = { a: { b: '{count, plural, other {# baris dari {table}}}' } }
  expect(locales(en, id).status).toBe(0)
})

test.each([
  ['a missing key', { a: 'x', b: 'y' }, { a: 'x' }],
  ['an extra key', { a: 'x' }, { a: 'x', b: 'y' }],
  ['an empty text', { a: 'x' }, { a: '  ' }],
  ['a missing placeholder', { a: 'Hi {name}' }, { a: 'Halo' }],
  ['a renamed placeholder', { a: 'Hi {name}' }, { a: 'Halo {nama}' }],
  ['a placeholder lost inside a plural', { a: '{n, plural, other {{t}}}' }, { a: '{n, plural, other {x}}' }],
  ['a missing tag', { a: '<b>x</b>' }, { a: 'x' }],
  ['a text that is not a string', { a: 'x' }, { a: 1 }],
])('rejects %s', (_name, en, id) => {
  expect(locales(en, id).status).toBe(1)
})
