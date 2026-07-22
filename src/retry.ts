const MAX_DELAY_MS = 30_000

export function retryDelay(failures: number, baseDelayMs: number): number {
  if (!Number.isInteger(failures) || failures < 0) {
    throw new Error('failures must be a non-negative integer')
  }
  if (!Number.isFinite(baseDelayMs) || baseDelayMs < 500) {
    throw new Error('base delay must be at least 500ms')
  }
  return Math.min(baseDelayMs * 2 ** Math.min(failures, 5), MAX_DELAY_MS)
}
