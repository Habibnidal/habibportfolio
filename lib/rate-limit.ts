interface RateLimitBucket {
  timestamps: number[]
}

const buckets = new Map<string, RateLimitBucket>()

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 25
const BURST_WINDOW_MS = 15 * 1000 // 15 seconds
const MAX_BURST_REQUESTS = 5

/**
 * In-memory sliding-window rate limiter keyed by client IP.
 * Best-effort protection in serverless/edge environments.
 */
export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now()
  const bucket = buckets.get(identifier) ?? { timestamps: [] }

  // Prune expired timestamps
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < WINDOW_MS)

  const recentBurst = bucket.timestamps.filter((ts) => now - ts < BURST_WINDOW_MS)
  if (recentBurst.length >= MAX_BURST_REQUESTS) {
    const oldestBurst = recentBurst[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((BURST_WINDOW_MS - (now - oldestBurst)) / 1000),
    )
    buckets.set(identifier, bucket)
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  if (bucket.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = bucket.timestamps[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000),
    )
    buckets.set(identifier, bucket)
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  bucket.timestamps.push(now)
  buckets.set(identifier, bucket)

  // Periodically trim stale keys to prevent unbounded memory growth
  if (buckets.size > 500) {
    for (const [key, entry] of buckets.entries()) {
      const active = entry.timestamps.filter((ts) => now - ts < WINDOW_MS)
      if (active.length === 0) {
        buckets.delete(key)
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - bucket.timestamps.length),
    retryAfterSeconds: 0,
  }
}
