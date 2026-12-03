import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    name: 'api',
    environment: 'node',
    setupFiles: ['./testSetup.ts'],
    include: ['src/**/*.test.ts', '__tests__/**/*.test.ts']
  }
})
