import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

// Import boundaries between the packages (docs/stage-1-plan.md, section 3).
// Each value is a regular expression matched against the imported module name.
const forbidden = {
  core: String.raw`^(electron|react|react-dom)(/|$)|^@local/(ui|desktop)(/|$)|^\.\.?/(.*/)?(ui|desktop)(/|$)`,
  ui: String.raw`^electron(/|$)|^@local/desktop(/|$)|^\.\.?/(.*/)?(core|desktop)(/|$)`,
}
const coreModule = String.raw`^@local/core(/|$)`

// no-restricted-imports does not see import() or import('x').Type, so match those by syntax.
const selector = (node, regex) => `${node} Literal[value=/${regex.replaceAll('/', String.raw`\/`)}/]`

function boundary(name, message, typeOnly) {
  const patterns = [{ regex: forbidden[name], message }]
  const syntax = [{ selector: selector(':matches(ImportExpression, TSImportType)', forbidden[name]), message }]
  if (typeOnly) {
    const typeMessage = 'ui may import only types from core.'
    patterns.push({ regex: typeOnly, allowTypeImports: true, message: typeMessage })
    syntax.push({ selector: selector('ImportExpression', typeOnly), message: typeMessage })
  }
  return {
    files: [`packages/${name}/**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}`],
    rules: {
      'no-restricted-imports': ['error', { patterns }],
      'no-restricted-syntax': ['error', ...syntax],
    },
  }
}

export default defineConfig(
  globalIgnores(['**/out/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // The scripts run in Node.js.
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly', URL: 'readonly' } },
  },
  boundary('core', 'core must not import Electron, React, ui or desktop.'),
  boundary('ui', 'ui must not import Electron, desktop or core by path.', coreModule),
)
