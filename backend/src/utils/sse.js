export function setSSEHeaders(res) {
  res.status(200)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()
}

export function sseEvent(res, event, data) {
  const payload = typeof data === 'string' ? data : JSON.stringify(data)
  res.write(`event: ${event}\n`)
  res.write(`data: ${payload}\n\n`)
}

