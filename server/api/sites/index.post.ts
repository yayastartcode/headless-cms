import { db } from '~/server/db'
import { sites } from '~/server/db/schema'
import { invalidateCache } from '~/server/utils/cache'
import { z } from 'zod'

const createSiteSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/),
  description: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = createSiteSchema.safeParse(body)
  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.issues.map(i => i.message).join(', ') })
  }

  const parsed = result.data

  try {
    const [site] = await db.insert(sites).values({
      name: parsed.name,
      slug: parsed.slug,
      description: parsed.description || null
    }).returning()

    await invalidateCache('cms:sites:*')
    return site
  } catch (err: any) {
    if (err.code === '23505') {
      throw createError({ statusCode: 409, message: 'Site with this slug already exists' })
    }
    throw err
  }
})
