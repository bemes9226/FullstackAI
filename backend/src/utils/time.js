const re = /^(\d+)\s*(ms|s|m|h|d)$/i

export function ttlToMs(ttl) {
  if (!ttl) return null
  const m = String(ttl).trim().match(re)
  if (!m) return null
  const n = Number(m[1])
  const unit = m[2].toLowerCase()
  const mult = unit === 'ms' ? 1 : unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000
  return n * mult
}

