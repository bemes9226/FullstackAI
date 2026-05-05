import mongoose from 'mongoose'
import dns from 'node:dns'
import { env } from './env.js'

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function maybeConfigureDns() {
  const raw = (env.DNS_SERVERS || '').trim()
  if (!raw) return
  const servers = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (servers.length) dns.setServers(servers)
}

export async function connectDB() {
  mongoose.set('strictQuery', true)
  maybeConfigureDns()

  let lastErr = null
  for (let attempt = 1; attempt <= env.MONGODB_CONNECT_RETRIES; attempt += 1) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: env.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
      })
      return
    } catch (err) {
      lastErr = err
      const delay = Math.min(10_000, env.MONGODB_CONNECT_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1))
      // eslint-disable-next-line no-console
      console.error(`[db] connect failed (attempt ${attempt}/${env.MONGODB_CONNECT_RETRIES}): ${err?.message || err}`)
      await sleep(delay)
    }
  }
  throw lastErr
}

