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
  if (!siteSlug) throw createError({ statusCode: 400, message: 'Site slug is required' })

  const body = await readBody(event)
  const result = createContentTypeSchema.safeParse(body)
  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.issues.map(i => i.message).join(', ') })
  }

  const parsed = result.data

  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) throw createError({ statusCode: 404, message: 'Site not found' })

  try {
    const [contentType] = await db.insert(contentTypes).values({
      siteId: site.id,
      name: parsed.name,
      slug: parsed.slug,
      schema: parsed.schema
    }).returning()

    await invalidateCache(`cms:${siteSlug}:*`)
    return contentType
  } catch (err: any) {
    if (err.code === '23505') {
      throw createError({ statusCode: 409, message: 'Content type with this slug already exists' })
    }
    throw err
  }
})
