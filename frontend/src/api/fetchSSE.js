const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export async function postSSE(path, body, { signal, onEvent }) {
  const res = await fetch(`${baseURL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body ?? {}),
    signal,
  })

  if (!res.ok) {
    let msg = 'Request failed'
    try {
      const j = await res.json()
      msg = j?.message || msg
    } catch {
      // ignore
    }
    const err = new Error(msg)
    err.status = res.status
    throw err
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let idx
    while ((idx = buffer.indexOf('\n\n')) >= 0) {
      const raw = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 2)

      const lines = raw.split('\n')
      let event = 'message'
      let data = ''
      for (const line of lines) {
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:')) data += line.slice(5).trim()
      }

      if (!data) continue
      let parsed = data
      try {
        parsed = JSON.parse(data)
      } catch {
        // keep raw
      }
      onEvent?.({ event, data: parsed })
    }
  }
}

