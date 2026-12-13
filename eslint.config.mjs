import js from '@eslint/js'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { importX } from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      react.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
    ],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      globals: globals.browser,
    },
    settings: {
      react: { version: 'detect' },
      'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
    rules: {
      semi: ['error', 'never'],
      // Only the two classic hook rules: the React Compiler rules in v7's recommended set are not adopted yet.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Props are typed with TypeScript.
      'react/prop-types': 'off',
      // Destructuring a prop out of a rest spread is how components drop it.
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      // MUI components take autoFocus as a prop; only flag it on DOM elements, as airbnb did.
      'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
      'import-x/order': ['error', { alphabetize: { order: 'asc' } }],
      'import-x/no-extraneous-dependencies': ['error', {
        devDependencies: ['**/*.test.{ts,tsx}'],
        // src/package.json only marks src as ESM for node:test; dependencies live in the root one.
        packageDir: import.meta.dirname,
      }],
    },
  },
)
