export interface LatestMessage {
  message: string
  createdAt: string
}

function isLatestMessage(value: unknown): value is LatestMessage {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.message === 'string'
    && candidate.message.length > 0
    && typeof candidate.createdAt === 'string'
    && !Number.isNaN(Date.parse(candidate.createdAt))
  )
}

export async function fetchLatest(baseUrl: string): Promise<LatestMessage> {
  const controller = new AbortController()
  const timer = globalThis.setTimeout(() => controller.abort(), 4_000)
  try {
    const url = new URL('/api/messages/latest', baseUrl)
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const body: unknown = await response.json()
    if (!isLatestMessage(body)) throw new Error('invalid response')
    return body
  } finally {
    globalThis.clearTimeout(timer)
  }
}
