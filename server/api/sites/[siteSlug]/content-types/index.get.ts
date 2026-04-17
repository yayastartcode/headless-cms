import { db } from '~/server/db'
import { sites, contentTypes } from '~/server/db/schema'
import { eq } from 'drizzle-orm'
import { getCached, setCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  if (!siteSlug) {
    throw createError({ statusCode: 400, message: 'Site slug is required' })
  }
  
  const cacheKey = `cms:${siteSlug}:content-types`
  
  // Try cache first
  const cached = await getCached<typeof contentTypes.$inferSelect[]>(cacheKey)
  if (cached) {
    return cached
  }
  
  // Get site
  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Query content types
  const result = await db.select()
    .from(contentTypes)
    .where(eq(contentTypes.siteId, site.id))
    .orderBy(contentTypes.createdAt)
  
  // Cache for 60 seconds
  await setCache(cacheKey, result, 60)
  
  return result
})
