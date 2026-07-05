type CacheItem = {
  data: any
  expire: number
}

const cache = new Map<string, CacheItem>()

export function setCache(key: string, data: any, ttlSeconds: number) {
  cache.set(key, {
    data,
    expire: Date.now() + ttlSeconds * 1000,
  })
}

export function getCache(key: string) {
  const item = cache.get(key)

  if (!item) return null

  if (Date.now() > item.expire) {
    cache.delete(key)
    return null
  }

  return item.data
}

export function clearCache(key: string) {
  cache.delete(key)
}