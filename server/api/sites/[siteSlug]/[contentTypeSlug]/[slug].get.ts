import { db } from '~/server/db'
import { sites, contentTypes, contents } from '~/server/db/schema'
import { eq, and } from 'drizzle-orm'
import { getCached, setCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const contentTypeSlug = getRouterParam(event, 'contentTypeSlug')
  const slug = getRouterParam(event, 'slug')
  
  if (!siteSlug || !contentTypeSlug || !slug) {
    throw createError({ statusCode: 400, message: 'All slugs are required' })
  }
  
  const cacheKey = `cms:${siteSlug}:${contentTypeSlug}:${slug}`
  
  // Try cache first
  const cached = await getCached<typeof contents.$inferSelect>(cacheKey)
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
  
  // Query content
  const [content] = await db.select()
    .from(contents)
    .where(and(
      eq(contents.siteId, site.id),
      eq(contents.contentTypeId, contentType.id),
      eq(contents.slug, slug)
    ))
    .limit(1)
  
  if (!content) {
    throw createError({ statusCode: 404, message: 'Content not found' })
  }
  
  // Cache for 300 seconds
  await setCache(cacheKey, content, 300)
  
  return content
})
