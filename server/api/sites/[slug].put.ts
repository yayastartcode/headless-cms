import { db } from '~/server/db'
import { sites } from '~/server/db/schema'
import { eq } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const updateSiteSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, message: 'Slug is required' })
  }
  
  const body = await readBody(event)
  const parsed = updateSiteSchema.parse(body)
  
  // Update site
  const [site] = await db.update(sites)
    .set({
      ...parsed,
      updatedAt: new Date()
    })
    .where(eq(sites.slug, slug))
    .returning()
  
  if (!site) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Invalidate cache
  await invalidateCache(`cms:sites:*`)
  
  return site
})
