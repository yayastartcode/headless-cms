import { db } from '~/server/db'
import { sites } from '~/server/db/schema'
import { eq } from 'drizzle-orm'
import { getCached, setCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, message: 'Slug is required' })
  }
  
  const cacheKey = `cms:sites:${slug}`
  
  // Try cache first
  const cached = await getCached<typeof sites.$inferSelect>(cacheKey)
  if (cached) {
    return cached
  }
  
  // Query database
  const [site] = await db.select().from(sites).where(eq(sites.slug, slug)).limit(1)
  
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Cache for 300 seconds
  await setCache(cacheKey, site, 300)
  
  return site
})
