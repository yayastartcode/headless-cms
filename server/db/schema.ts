import { pgTable, uuid, varchar, text, timestamp, jsonb, pgEnum, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Sites table
export const sites = pgTable('sites', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  slugIdx: index('sites_slug_idx').on(table.slug)
}))

// Content types table
export const contentTypes = pgTable('content_types', {
  id: uuid('id').primaryKey().defaultRandom(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  schema: jsonb('schema').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  siteIdIdx: index('content_types_site_id_idx').on(table.siteId),
  slugIdx: index('content_types_slug_idx').on(table.slug)
}))

// Content status enum
export const contentStatusEnum = pgEnum('content_status', ['draft', 'published', 'archived'])

// Contents table
export const contents = pgTable('contents', {
  id: uuid('id').primaryKey().defaultRandom(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  contentTypeId: uuid('content_type_id').notNull().references(() => contentTypes.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  body: jsonb('body').notNull(),
  status: contentStatusEnum('status').default('draft').notNull(),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  siteIdIdx: index('contents_site_id_idx').on(table.siteId),
  contentTypeIdIdx: index('contents_content_type_id_idx').on(table.contentTypeId),
  slugIdx: index('contents_slug_idx').on(table.slug),
  compositeIdx: index('contents_composite_idx').on(table.siteId, table.contentTypeId, table.status, table.publishedAt)
}))

// Relations
export const sitesRelations = relations(sites, ({ many }) => ({
  contentTypes: many(contentTypes),
  contents: many(contents)
}))

export const contentTypesRelations = relations(contentTypes, ({ one, many }) => ({
  site: one(sites, {
    fields: [contentTypes.siteId],
    references: [sites.id]
  }),
  contents: many(contents)
}))

export const contentsRelations = relations(contents, ({ one }) => ({
  site: one(sites, {
    fields: [contents.siteId],
    references: [sites.id]
  }),
  contentType: one(contentTypes, {
    fields: [contents.contentTypeId],
    references: [contentTypes.id]
  })
}))
