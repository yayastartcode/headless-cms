import { db } from '~/server/db'
import { sites, contentTypes } from '~/server/db/schema'
import { eq, and } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const slug = getRouterParam(event, 'slug')
  
  if (!siteSlug || !slug) {
    throw createError({ statusCode: 400, message: 'Site slug and content type slug are required' })
  }
  
  // Get site
  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Delete content type (cascade will delete contents)
  const [deleted] = await db.delete(contentTypes)
    .where(and(
      eq(contentTypes.siteId, site.id),
      eq(contentTypes.slug, slug)
    ))
    .returning()
  
  if (!deleted) {
    throw createError({ statusCode: 404, message: 'Content type not found' })
  }
  
  // Invalidate cache
  await invalidateCache(`cms:${siteSlug}:*`)
  
  return { success: true }
})
