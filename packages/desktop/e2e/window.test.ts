import type { ElectronApplication, Page } from 'playwright'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { APP_NAME } from '../src/app-info'
import { createUserData, launch, removeUserData } from './launch'

let userData: string
let app: ElectronApplication
let page: Page

beforeAll(async () => {
  userData = await createUserData()
  ;({ app, page } = await launch(userData, 'en-US'))
})

afterAll(async () => {
  await app?.close()
  await removeUserData(userData)
})

/** Requests a URL from the main process, so the page's CSP cannot be what refuses it. */
const request = (url: string) =>
  app.evaluate(async ({ net }, url) => {
    const response = await net.fetch(url)
    return { status: response.status, csp: response.headers.get('content-security-policy') }
  }, url)

test('uses the temporary user-data folder', async () => {
  expect(await app.evaluate(({ app }) => app.getPath('userData'))).toBe(userData)
})

test('has the application name as its title', async () => {
  expect(await page.title()).toBe(APP_NAME)
  expect(await app.evaluate(({ app }) => app.getName())).toBe(APP_NAME)
})

test('gives the page no Node.js access', async () => {
  expect(await page.evaluate(() => ['require' in window, 'process' in window])).toEqual([false, false])
})

test('loads the page over app:// without errors', async () => {
  const errors: string[] = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  await page.reload()
  await page.locator('select').waitFor()
  expect(page.url()).toBe('app://bundle/index.html')
  expect(errors).toEqual([])
})

test('sends a Content Security Policy that blocks inline scripts', async () => {
  const { status, csp } = await request('app://bundle/index.html')
  expect(status).toBe(200)
  expect(csp).toContain("default-src 'none'")
  expect(csp).toContain("script-src 'self'")
  expect(csp).not.toContain('unsafe')
  const ran = await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.inlineRan = true'
    document.body.append(script)
    return 'inlineRan' in window
  })
  expect(ran).toBe(false)
})

test.each([
  'app://bundle/%2e%2e%2fmain%2fmain.js',
  'app://bundle/..%2fmain%2fmain.js',
  'app://bundle/..%5cmain%5cmain.js',
  'app://bundle/C:/Windows/win.ini',
  'app://bundle/C%3a%5cWindows%5cwin.ini',
  'app://elsewhere/index.html',
])('refuses %s', async (url) => {
  expect((await request(url)).status).toBe(403)
})

test('refuses navigation, new windows and permissions', async () => {
  const opened = await page.evaluate(() => window.open('app://bundle/index.html') !== null)
  expect(opened).toBe(false)
  await page.evaluate(() => {
    location.href = 'app://bundle/other.html'
  })
  await page.waitForTimeout(500)
  expect(page.url()).toBe('app://bundle/index.html')
  expect(app.windows()).toHaveLength(1)
  expect(await page.evaluate(() => Notification.requestPermission())).toBe('denied')
})
