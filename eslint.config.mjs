import js from '@eslint/js'
import pluginCypress from 'eslint-plugin-cypress'
import globals from 'globals'

export default [
  js.configs.recommended,
  {
    files: ['cypress/**/*.js'],
    ...pluginCypress.configs.recommended,
    languageOptions: {
      ...pluginCypress.configs.recommended.languageOptions,
      sourceType: 'module',
    },
  },
  {
    files: ['cypress.config.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
]
