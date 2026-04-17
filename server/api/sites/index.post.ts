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
  
  // Validate input
  const parsed = createSiteSchema.parse(body)
  
  // Insert site
  const [site] = await db.insert(sites).values({
    name: parsed.name,
    slug: parsed.slug,
    description: parsed.description || null
  }).returning()
  
  // Invalidate cache
  await invalidateCache('cms:sites:*')
  
  return site
})
