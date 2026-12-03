import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [js.configs.recommended, ...vue.configs['flat/essential'], {
  files: ['src/**/*.{vue,js}'], languageOptions: { globals: globals.browser },
  rules: { 'vue/multi-word-component-names': ['error', { ignores: ['Core'] }] },
}]
