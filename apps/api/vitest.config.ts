import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    name: 'api',
    environment: 'node',
    setupFiles: ['./vitest.setup.ts', './testsSetup.ts'],
    globalSetup: [],
    include: ['src/**/*.test.ts', '__tests__/**/*.test.ts']
  }
})
