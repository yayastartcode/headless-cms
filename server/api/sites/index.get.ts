import { db } from '~/server/db'
import { sites } from '~/server/db/schema'
import { getCached, setCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const cacheKey = 'cms:sites:all'
  
  // Try cache first
  const cached = await getCached<typeof sites.$inferSelect[]>(cacheKey)
  if (cached) {
    return cached
  }
  
  // Query database
  const result = await db.select().from(sites).orderBy(sites.createdAt)
  
  // Cache for 60 seconds
  await setCache(cacheKey, result, 60)
  
  return result
})
