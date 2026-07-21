import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchLatest } from './api'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('fetchLatest', () => {
  it('accepts a valid response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      message: 'Hello',
      createdAt: '2030-01-01T00:00:00.000Z',
    }), { status: 200 })))
    await expect(fetchLatest('http://localhost:5050')).resolves.toEqual({
      message: 'Hello',
      createdAt: '2030-01-01T00:00:00.000Z',
    })
  })

  it('rejects malformed data', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })))
    await expect(fetchLatest('http://localhost:5050')).rejects.toThrow('invalid response')
  })

  it('rejects an unsuccessful status', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('unavailable', { status: 503 })))
    await expect(fetchLatest('http://localhost:5050')).rejects.toThrow('HTTP 503')
  })
})
