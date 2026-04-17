import { db } from '~/server/db'
import { sites, contentTypes, contents } from '~/server/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getCached, setCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const contentTypeSlug = getRouterParam(event, 'contentTypeSlug')
  
  if (!siteSlug || !contentTypeSlug) {
    throw createError({ statusCode: 400, message: 'Site slug and content type slug are required' })
  }
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 20
  const offset = (page - 1) * limit
  
  const cacheKey = `cms:${siteSlug}:${contentTypeSlug}:list:${page}:${limit}`
  
  // Try cache first
  const cached = await getCached<typeof contents.$inferSelect[]>(cacheKey)
  if (cached) {
    return cached
  }
  
  // Get site
  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Get content type
  const [contentType] = await db.select()
    .from(contentTypes)
    .where(and(
      eq(contentTypes.siteId, site.id),
      eq(contentTypes.slug, contentTypeSlug)
    ))
    .limit(1)
  
  if (!contentType) {
    throw createError({ statusCode: 404, message: 'Content type not found' })
  }
  
  // Query contents
  const result = await db.select()
    .from(contents)
    .where(and(
      eq(contents.siteId, site.id),
      eq(contents.contentTypeId, contentType.id)
    ))
    .orderBy(desc(contents.createdAt))
    .limit(limit)
    .offset(offset)
  
  // Cache for 60 seconds
  await setCache(cacheKey, result, 60)
  
  return result
})
