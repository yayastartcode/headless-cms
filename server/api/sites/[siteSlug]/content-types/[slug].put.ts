import { db } from '~/server/db'
import { sites, contentTypes } from '~/server/db/schema'
import { eq, and } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const updateContentTypeSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  schema: z.record(z.any()).optional()
})

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const slug = getRouterParam(event, 'slug')
  
  if (!siteSlug || !slug) {
    throw createError({ statusCode: 400, message: 'Site slug and content type slug are required' })
  }
  
  const body = await readBody(event)
  const parsed = updateContentTypeSchema.parse(body)
  
  // Get site
  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Update content type
  const [contentType] = await db.update(contentTypes)
    .set({
      ...parsed,
      updatedAt: new Date()
    })
    .where(and(
      eq(contentTypes.siteId, site.id),
      eq(contentTypes.slug, slug)
    ))
    .returning()
  
  if (!contentType) {
    throw createError({ statusCode: 404, message: 'Content type not found' })
  }
  
  // Invalidate cache
  await invalidateCache(`cms:${siteSlug}:*`)
  
  return contentType
})
