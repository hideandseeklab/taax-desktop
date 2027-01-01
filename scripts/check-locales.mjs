// Fails when a translation key, text or placeholder differs between the languages.
import { readFileSync } from 'node:fs'

const locales = new URL('../packages/ui/src/locales/', import.meta.url)
const files = process.argv.length > 2 ? process.argv.slice(2, 4) : ['en.json', 'id.json'].map((name) => new URL(name, locales))

function flatten(value, prefix, result) {
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, result)
  } else {
    result.set(prefix, value)
  }
  return result
}

// The argument and tag names of an ICU message, including those inside plural and select branches.
function placeholders(text) {
  const names = new Set([...text.matchAll(/<(\w+)>/g)].map((match) => `<${match[1]}>`))
  let i = 0
  function message() {
    while (i < text.length && text[i] !== '}') {
      if (text[i] === '{') argument()
      else i++
    }
  }
  function argument() {
    i++
    const name = /^\s*([^,{}\s]+)/.exec(text.slice(i))
    if (name) names.add(name[1])
    while (i < text.length && text[i] !== '}') {
      if (text[i] === '{') {
        i++
        message()
      }
      i++
    }
    i++
  }
  message()
  return [...names].sort().join(', ')
}

const [en, id] = files.map((file) => flatten(JSON.parse(readFileSync(file, 'utf8')), '', new Map()))
const problems = []

for (const key of new Set([...en.keys(), ...id.keys()])) {
  const texts = [
    ['en', en.get(key)],
    ['id', id.get(key)],
  ]
  const bad = texts.filter(([, text]) => typeof text !== 'string' || text.trim() === '')
  if (bad.length > 0) {
    for (const [language] of bad) problems.push(`${key}: missing or empty in ${language}`)
  } else if (placeholders(en.get(key)) !== placeholders(id.get(key))) {
    problems.push(`${key}: placeholders differ (en: ${placeholders(en.get(key))}; id: ${placeholders(id.get(key))})`)
  }
}

if (problems.length > 0) {
  console.error(`Translation problems:\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log('Translations: OK')
