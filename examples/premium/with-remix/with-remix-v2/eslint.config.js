import js from '@eslint/js'
import react from '@eslint-react/eslint-plugin'
import {defineConfig, globalIgnores} from 'eslint/config'
import {createTypeScriptImportResolver} from 'eslint-import-resolver-typescript'
import importX from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['build/', '.cache/']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended, importX.flatConfigs.recommended, importX.flatConfigs.typescript],
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({alwaysTryTypes: true})],
    },
  },
  {
    files: ['app/**/*.{js,jsx,ts,tsx}'],
    extends: [react.configs.recommended, reactHooks.configs.flat.recommended, jsxA11y.configs.recommended],
    languageOptions: {
      globals: globals.browser,
    },
    settings: {
      'jsx-a11y-x': {
        components: {Form: 'form', Link: 'a', NavLink: 'a'},
      },
    },
    rules: {
      'jsx-a11y-x/anchor-is-valid': ['error', {specialLink: ['to']}],
    },
  }
)
