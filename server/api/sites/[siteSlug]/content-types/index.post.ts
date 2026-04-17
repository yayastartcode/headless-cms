import { db } from '~/server/db'
import { sites, contentTypes } from '~/server/db/schema'
import { eq } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const createContentTypeSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/),
  schema: z.record(z.any())
})

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  if (!siteSlug) {
    throw createError({ statusCode: 400, message: 'Site slug is required' })
  }
  
  const body = await readBody(event)
  const parsed = createContentTypeSchema.parse(body)
  
  // Get site
  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Insert content type
  const [contentType] = await db.insert(contentTypes).values({
    siteId: site.id,
    name: parsed.name,
    slug: parsed.slug,
    schema: parsed.schema
  }).returning()
  
  // Invalidate cache
  await invalidateCache(`cms:${siteSlug}:*`)
  
  return contentType
})
