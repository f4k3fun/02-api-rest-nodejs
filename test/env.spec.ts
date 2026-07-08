import { afterEach, describe, expect, it, vi } from 'vitest'

describe('env schema validation', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    vi.resetModules()
  })

  it('throws when environment variables are invalid', async () => {
    vi.stubEnv('DATABASE_CLIENT', 'invalid-client')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.resetModules()

    await expect(import('../src/env/index.js')).rejects.toThrow(
      'Invalid environment .',
    )
    expect(consoleError).toHaveBeenCalled()
  })

  it('exposes the parsed env when variables are valid', async () => {
    vi.stubEnv('DATABASE_CLIENT', 'sqlite')
    vi.stubEnv('DATABASE_URL', './db/test.db')
    vi.resetModules()

    const { env } = await import('../src/env/index.js')

    expect(env.DATABASE_CLIENT).toBe('sqlite')
    expect(env.DATABASE_URL).toBe('./db/test.db')
  })
})
