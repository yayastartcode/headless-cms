import Redis from 'ioredis'

const config = useRuntimeConfig()

let redis: Redis | null = null
let redisAvailable = true

export function getRedis(): Redis | null {
  if (!redisAvailable) return null
  
  if (!redis) {
    redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: false,
      connectTimeout: 2000,
      commandTimeout: 1000
    })

    redis.on('error', () => {
      redisAvailable = false
      // Retry connection after 5s
      setTimeout(() => { redisAvailable = true; redis = null }, 5000)
    })

    redis.on('connect', () => {
      redisAvailable = true
    })
  }
  return redis
}

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const r = getRedis()
    if (!r) return null
    const cached = await r.get(key)
    return cached ? JSON.parse(cached) : null
  } catch {
    return null
  }
}

export async function setCache(key: string, value: any, ttl: number = 60): Promise<void> {
  try {
    const r = getRedis()
    if (!r) return
    await r.setex(key, ttl, JSON.stringify(value))
  } catch {
    // Cache write failure is non-critical
  }
}

export async function invalidateCache(pattern: string): Promise<void> {
  try {
    const r = getRedis()
    if (!r) return
    const keys = await r.keys(pattern)
    if (keys.length > 0) {
      await r.del(...keys)
    }
  } catch {
    // Cache invalidation failure is non-critical
  }
}
