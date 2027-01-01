import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

const nativeDialogs = [
  { name: 'alert', message: 'Use in-app UI instead of alert().' },
  { name: 'confirm', message: 'Use askConfirm() instead of confirm().' },
  { name: 'prompt', message: 'Use in-app UI instead of prompt().' },
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'no-restricted-globals': ['error', ...nativeDialogs],
    },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/data/db.js', 'src/**/__tests__/**', 'src/test/**'],
    rules: {
      'no-restricted-globals': ['error', ...nativeDialogs, {
        name: 'localStorage',
        message: 'Read and write stored data through src/data/db.js.',
      }],
      'no-restricted-properties': ['error', {
        object: 'window',
        property: 'localStorage',
        message: 'Read and write stored data through src/data/db.js.',
      }, {
        object: 'globalThis',
        property: 'localStorage',
        message: 'Read and write stored data through src/data/db.js.',
      }],
    },
  },
  {
    files: ['src/sw.js'],
    languageOptions: { globals: { ...globals.serviceworker, __FILES__: 'readonly' } },
  },
])
