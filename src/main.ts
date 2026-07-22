import './style.css'
import { fetchLatest } from './api'
import { formatForHud } from './hud'
import { retryDelay } from './retry'

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`Missing required element: ${selector}`)
  return element
}

const messageElement = requiredElement<HTMLPreElement>('#message')
const statusElement = requiredElement<HTMLElement>('#status')
const timestampElement = requiredElement<HTMLElement>('#timestamp')
const detailElement = requiredElement<HTMLElement>('#detail')
const refreshButton = requiredElement<HTMLButtonElement>('#refresh')

const brainUrl = import.meta.env.VITE_BRAIN_URL || 'http://localhost:5050'
const parsedInterval = Number(import.meta.env.VITE_POLL_INTERVAL_MS || '2000')
const pollInterval = Number.isFinite(parsedInterval) ? Math.max(500, parsedInterval) : 2000
let lastTimestamp = ''
let polling = false
let consecutiveFailures = 0
let timer: number | undefined

function setStatus(label: string, state: 'ok' | 'error' | 'waiting'): void {
  statusElement.textContent = label
  statusElement.dataset.state = state
}

function scheduleNextPoll(): void {
  if (timer !== undefined) window.clearTimeout(timer)
  const delay = retryDelay(consecutiveFailures, pollInterval)
  timer = window.setTimeout(() => void poll(), delay)
}

async function poll(): Promise<void> {
  if (polling || document.hidden) return
  polling = true
  try {
    const latest = await fetchLatest(brainUrl)
    if (latest.createdAt !== lastTimestamp) {
      messageElement.textContent = formatForHud(latest.message)
      timestampElement.textContent = new Date(latest.createdAt).toLocaleTimeString()
      lastTimestamp = latest.createdAt
    }
    consecutiveFailures = 0
    setStatus('ONLINE', 'ok')
    detailElement.textContent = 'Connected to the local brain stub.'
  } catch (error) {
    consecutiveFailures += 1
    const delay = retryDelay(consecutiveFailures, pollInterval)
    setStatus('RETRYING', 'error')
    detailElement.textContent = error instanceof Error
      ? `Stub unavailable: ${error.message}. Retrying in ${Math.ceil(delay / 1_000)}s.`
      : `Stub unavailable. Retrying in ${Math.ceil(delay / 1_000)}s.`
  } finally {
    polling = false
    scheduleNextPoll()
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (timer !== undefined) window.clearTimeout(timer)
    void poll()
  }
})

refreshButton.addEventListener('click', () => {
  if (timer !== undefined) window.clearTimeout(timer)
  void poll()
})

setStatus('CONNECTING', 'waiting')
void poll()
