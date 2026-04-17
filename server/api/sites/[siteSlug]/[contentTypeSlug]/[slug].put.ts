import { db } from '~/server/db'
import { sites, contentTypes, contents } from '~/server/db/schema'
import { eq, and } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const updateContentSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  body: z.record(z.any()).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  publishedAt: z.string().datetime().optional()
})

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const contentTypeSlug = getRouterParam(event, 'contentTypeSlug')
  const slug = getRouterParam(event, 'slug')
  
  if (!siteSlug || !contentTypeSlug || !slug) {
    throw createError({ statusCode: 400, message: 'All slugs are required' })
  }
  
  const body = await readBody(event)
  const parsed = updateContentSchema.parse(body)
  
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
  
  // Update content
  const updateData: any = {
    ...parsed,
    updatedAt: new Date()
  }
  
  if (parsed.publishedAt) {
    updateData.publishedAt = new Date(parsed.publishedAt)
  }
  
  const [content] = await db.update(contents)
    .set(updateData)
    .where(and(
      eq(contents.siteId, site.id),
      eq(contents.contentTypeId, contentType.id),
      eq(contents.slug, slug)
    ))
    .returning()
  
  if (!content) {
    throw createError({ statusCode: 404, message: 'Content not found' })
  }
  
  // Invalidate cache
  await invalidateCache(`cms:${siteSlug}:${contentTypeSlug}:*`)
  
  return content
})
