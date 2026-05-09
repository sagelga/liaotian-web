import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('API utilities', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('should be importable and expose expected namespaces', async () => {
    const api = await import('../lib/api')
    expect(api.user).toBeDefined()
    expect(api.assessment).toBeDefined()
    expect(api.lessons).toBeDefined()
  })

  it('user namespace exposes me, path, and leaderboard', async () => {
    const { user } = await import('../lib/api')
    expect(typeof user.me).toBe('function')
    expect(typeof user.path).toBe('function')
    expect(typeof user.leaderboard).toBe('function')
  })

  it('assessment namespace exposes start, answer, submit, getSession', async () => {
    const { assessment } = await import('../lib/api')
    expect(typeof assessment.start).toBe('function')
    expect(typeof assessment.answer).toBe('function')
    expect(typeof assessment.submit).toBe('function')
    expect(typeof assessment.getSession).toBe('function')
  })

  it('lessons namespace exposes get and submit', async () => {
    const { lessons } = await import('../lib/api')
    expect(typeof lessons.get).toBe('function')
    expect(typeof lessons.submit).toBe('function')
  })
})
