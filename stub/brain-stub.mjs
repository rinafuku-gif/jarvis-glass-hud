import { createServer } from 'node:http'

const port = Number(process.env.PORT || '5050')
const messages = [
  'ローカルのbrain stubに接続しました。',
  'この表示は架空データだけで動いています。',
  '接続先や認証情報は公開用コードに含まれていません。',
  'Small display, clear message, local-only demo.',
]
let requestCount = 0

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Access-Control-Allow-Origin': 'http://localhost:5173',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(body))
}

const server = createServer((request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': 'http://localhost:5173',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    response.end()
    return
  }
  if (request.method === 'GET' && request.url === '/health') {
    sendJson(response, 200, { status: 'ok' })
    return
  }
  if (request.method === 'GET' && request.url === '/api/messages/latest') {
    const message = messages[Math.floor(requestCount / 3) % messages.length]
    requestCount += 1
    sendJson(response, 200, { message, createdAt: new Date().toISOString() })
    return
  }
  sendJson(response, 404, { error: 'not found' })
})

server.listen(port, 'localhost', () => {
  console.log(`Local brain stub listening on http://localhost:${port}`)
})

function shutdown() {
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
