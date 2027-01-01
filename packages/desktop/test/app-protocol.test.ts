import path from 'node:path'
import { expect, test } from 'vitest'
import { resolveAppFile } from '../src/app-protocol'

const root = path.resolve('bundle-root')

test('maps an app:// URL to a file inside the interface folder', () => {
  expect(resolveAppFile(root, 'app://bundle/index.html')).toBe(path.join(root, 'index.html'))
  expect(resolveAppFile(root, 'app://bundle/assets/a%20b.js?x=1')).toBe(path.join(root, 'assets', 'a b.js'))
})

test.each([
  'app://elsewhere/index.html',
  'app://bundle/',
  'app://bundle/%2e%2e%2fsecret',
  'app://bundle/..%2fsecret',
  'app://bundle/assets/..%2f..%2fsecret',
  'app://bundle/..%5csecret',
  'app://bundle/..\\secret',
  'app://bundle/C:/Windows/win.ini',
  'app://bundle/C%3a%5cWindows%5cwin.ini',
  'app://bundle/%5c%5cserver%5cshare',
  'app://bundle/index.html%00.png',
  'app://bundle/%zz',
])('refuses %s', (url) => {
  expect(resolveAppFile(root, url)).toBeNull()
})
