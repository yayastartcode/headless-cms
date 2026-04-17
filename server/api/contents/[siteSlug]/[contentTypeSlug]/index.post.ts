import { db } from '~/server/db'
import { sites, contentTypes, contents } from '~/server/db/schema'
import { eq, and } from 'drizzle-orm'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const createContentSchema = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/),
  body: z.record(z.any()),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  publishedAt: z.string().datetime().optional()
})

export default defineEventHandler(async (event) => {
  const siteSlug = getRouterParam(event, 'siteSlug')
  const contentTypeSlug = getRouterParam(event, 'contentTypeSlug')
  if (!siteSlug || !contentTypeSlug) throw createError({ statusCode: 400, message: 'Site slug and content type slug are required' })

  const body = await readBody(event)
  const result = createContentSchema.safeParse(body)
  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.issues.map(i => i.message).join(', ') })
  }

  const parsed = result.data

  const [site] = await db.select().from(sites).where(eq(sites.slug, siteSlug)).limit(1)
  if (!site) throw createError({ statusCode: 404, message: 'Site not found' })

  const [contentType] = await db.select()
    .from(contentTypes)
    .where(and(eq(contentTypes.siteId, site.id), eq(contentTypes.slug, contentTypeSlug)))
    .limit(1)
  if (!contentType) throw createError({ statusCode: 404, message: 'Content type not found' })

  try {
    const [content] = await db.insert(contents).values({
      siteId: site.id,
      contentTypeId: contentType.id,
      title: parsed.title,
      slug: parsed.slug,
      body: parsed.body,
      status: parsed.status,
      publishedAt: parsed.publishedAt ? new Date(parsed.publishedAt) : null
    }).returning()

    await invalidateCache(`cms:${siteSlug}:${contentTypeSlug}:*`)
    return content
  } catch (err: any) {
    if (err.code === '23505') {
      throw createError({ statusCode: 409, message: 'Content with this slug already exists' })
    }
    throw err
  }
})
