// Fails when package-lock.json holds a forbidden or unknown licence.
import { readFileSync } from 'node:fs'

// Anything not listed here is rejected, which covers GPL, LGPL and AGPL.
const allowed = new Set([
  '0BSD',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC-BY-4.0',
  'ISC',
  'MIT',
  'MPL-2.0',
  'Unlicense',
])
// These use the old licence format, which the lock file does not record. All are MIT, checked by hand.
const mitExceptions = new Set(['ssh2', 'cpu-features', 'buildcheck'])

// Handles "A", "A OR B" and "A AND B". A mix of OR and AND is treated as unknown.
function isAllowed(expression) {
  const ids = expression.replace(/[()]/g, '').trim()
  if (/ OR /.test(ids)) return !/ AND /.test(ids) && ids.split(' OR ').some((id) => allowed.has(id))
  return ids.split(' AND ').every((id) => allowed.has(id))
}

const file = process.argv[2] ?? new URL('../package-lock.json', import.meta.url)
const { packages } = JSON.parse(readFileSync(file, 'utf8'))
const rejected = []

for (const [path, info] of Object.entries(packages)) {
  if (path === '' || info.link) continue
  const name = path.split('node_modules/').pop()
  const license = info.license ?? (mitExceptions.has(name) ? 'MIT' : undefined)
  if (typeof license !== 'string' || !isAllowed(license)) {
    rejected.push(`${name}@${info.version}: ${license ?? 'unknown'}`)
  }
}

if (rejected.length > 0) {
  console.error(`Forbidden or unknown licences:\n  ${rejected.join('\n  ')}`)
  process.exit(1)
}
console.log('Licences: OK')
