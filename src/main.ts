import './style.css'
import { fetchLatest } from './api'
import { formatForHud } from './hud'

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`Missing required element: ${selector}`)
  return element
}

const messageElement = requiredElement<HTMLPreElement>('#message')
const statusElement = requiredElement<HTMLElement>('#status')
const timestampElement = requiredElement<HTMLElement>('#timestamp')
const detailElement = requiredElement<HTMLElement>('#detail')

const brainUrl = import.meta.env.VITE_BRAIN_URL || 'http://localhost:5050'
const parsedInterval = Number(import.meta.env.VITE_POLL_INTERVAL_MS || '2000')
const pollInterval = Number.isFinite(parsedInterval) ? Math.max(500, parsedInterval) : 2000
let lastTimestamp = ''
let polling = false

function setStatus(label: string, state: 'ok' | 'error' | 'waiting'): void {
  statusElement.textContent = label
  statusElement.dataset.state = state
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
    setStatus('ONLINE', 'ok')
    detailElement.textContent = 'Connected to the local brain stub.'
  } catch (error) {
    setStatus('OFFLINE', 'error')
    detailElement.textContent = error instanceof Error
      ? `Stub unavailable: ${error.message}`
      : 'Stub unavailable.'
  } finally {
    polling = false
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void poll()
})

setStatus('CONNECTING', 'waiting')
void poll()
window.setInterval(() => void poll(), pollInterval)
