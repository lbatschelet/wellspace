import js from '@eslint/js'
import globals from 'globals'

/**
 * Lint rules for the monorepo. The reasoning is in CONTRIBUTING.md.
 *
 * Findings that predate these rules are recorded in eslint-suppressions.json.
 * New code must be clean; the recorded counts may only go down.
 */
export default [
  {
    ignores: [
      '**/dist/**',
      '**/.vite/**',
      '**/vendor/**',
      'deploy-root/**',
      'model-pipeline/**',
      // Vendored analytics snippet, minified.
      'brands/*/viewer/public/js/**',
    ],
  },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': 'error',
      complexity: ['error', 15],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['apps/*/src/**/*.js', 'brands/*/config.js'],
    languageOptions: { globals: { ...globals.browser, __BRAND__: 'readonly' } },
  },
  {
    files: ['infra/**/*.mjs', '**/vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.test.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    // One describe() block legitimately holds many cases.
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
]
