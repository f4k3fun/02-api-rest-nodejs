import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      all: true,
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/@types/**', 'src/server.ts'],
    },
  },
})
