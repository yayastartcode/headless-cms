import { db } from '~/server/db'
import { sites } from '~/server/db/schema'
import { eq } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, message: 'Slug is required' })
  }
  
  // Delete site (cascade will delete content types and contents)
  const [deleted] = await db.delete(sites)
    .where(eq(sites.slug, slug))
    .returning()
  
  if (!deleted) {
    throw createError({ statusCode: 404, message: 'Site not found' })
  }
  
  // Invalidate all related cache
  await invalidateCache(`cms:*`)
  
  return { success: true }
})
