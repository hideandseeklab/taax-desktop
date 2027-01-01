import type { Page } from 'playwright'
import { afterEach, beforeEach, expect, test } from 'vitest'
import en from '../../ui/src/locales/en.json' with { type: 'json' }
import id from '../../ui/src/locales/id.json' with { type: 'json' }
import { createUserData, launch, removeUserData } from './launch'

let userData: string
let running: Awaited<ReturnType<typeof launch>> | undefined

beforeEach(async () => {
  userData = await createUserData()
})

afterEach(async () => {
  await stop()
  await removeUserData(userData)
})

async function start(systemLanguage: string) {
  running = await launch(userData, systemLanguage)
  // Proves that the language was really forced, whatever this computer uses.
  expect(await running.page.evaluate(() => (window as Window & { systemLanguage?: string }).systemLanguage)).toBe(systemLanguage)
  return running.page
}

async function stop() {
  await running?.app.close()
  running = undefined
}

async function expectLanguage(page: Page, lang: 'en' | 'id') {
  const text = lang === 'en' ? en : id
  await page.getByLabel(text.language.label, { exact: true }).waitFor()
  expect(await page.locator('html').getAttribute('lang')).toBe(lang)
  expect(await page.getByRole('combobox').inputValue()).toBe(lang)
}

test('opens in Indonesian when the system language is Indonesian', async () => {
  await expectLanguage(await start('id'), 'id')
})

test('opens in English for any other system language', async () => {
  await expectLanguage(await start('de'), 'en')
})

test('changes the text without a restart and keeps the choice after one', async () => {
  let page = await start('de')
  await page.getByRole('combobox').selectOption({ label: en.language.id })
  await expectLanguage(page, 'id')
  await stop()

  page = await start('de')
  await expectLanguage(page, 'id')
  await page.getByRole('combobox').selectOption({ label: id.language.en })
  await expectLanguage(page, 'en')
  await stop()

  await expectLanguage(await start('id'), 'en')
})
