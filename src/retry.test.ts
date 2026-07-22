import { describe, expect, it } from 'vitest'
import { retryDelay } from './retry'

describe('retryDelay', () => {
  it('backs off after consecutive failures', () => {
    expect(retryDelay(0, 2_000)).toBe(2_000)
    expect(retryDelay(1, 2_000)).toBe(4_000)
    expect(retryDelay(2, 2_000)).toBe(8_000)
  })

  it('caps the delay and rejects invalid inputs', () => {
    expect(retryDelay(10, 2_000)).toBe(30_000)
    expect(() => retryDelay(-1, 2_000)).toThrow('non-negative')
    expect(() => retryDelay(0, 200)).toThrow('at least 500ms')
  })
})
