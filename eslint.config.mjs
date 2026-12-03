import eslint from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import eslintConfigPrettier from 'eslint-config-prettier'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['**/dist/**', '**/coverage/**', '**/node_modules/**', '**/.vite/**']),
  eslint.configs.recommended,
  tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    files: ['apps/api/**/*.{ts,mts,cts}'],
    languageOptions: {
      globals: globals.node
    }
  },
  {
    files: ['apps/ui/**/*.{ts,tsx,mts,cts}'],
    languageOptions: {
      globals: globals.browser
    }
  }
)
