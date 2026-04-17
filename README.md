# Headless CMS

Multi-tenant headless CMS built with **Nuxt 3 SSR**, **PostgreSQL**, and **Redis** caching. Manage multiple sites with dynamic content types (blog, news, docs) from a single dashboard.

## Tech Stack

- **Nuxt 3** — SSR mode, Nitro server
- **PostgreSQL 16** — primary database with Drizzle ORM
- **Redis 7** — caching layer for <20ms API latency
- **Tailwind CSS** — via @nuxt/ui
- **Docker** — multi-stage build + docker-compose
- **Zod** — request validation

## Quick Start (Docker)

```bash
# Clone and start
cp .env.example .env
docker-compose up --build

# Access dashboard
open http://localhost:3000
```

## Quick Start (Development)

```bash
# Prerequisites: PostgreSQL + Redis running locally

cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

## API Endpoints

### Sites
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sites` | List all sites |
| POST | `/api/sites` | Create site |
| GET | `/api/sites/:slug` | Get site |
| PUT | `/api/sites/:slug` | Update site |
| DELETE | `/api/sites/:slug` | Delete site |

### Content Types
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sites/:siteSlug/content-types` | List content types |
| POST | `/api/sites/:siteSlug/content-types` | Create content type |
| PUT | `/api/sites/:siteSlug/content-types/:slug` | Update content type |
| DELETE | `/api/sites/:siteSlug/content-types/:slug` | Delete content type |

### Contents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sites/:siteSlug/:contentTypeSlug` | List contents (paginated) |
| POST | `/api/sites/:siteSlug/:contentTypeSlug` | Create content |
| GET | `/api/sites/:siteSlug/:contentTypeSlug/:slug` | Get single content |
| PUT | `/api/sites/:siteSlug/:contentTypeSlug/:slug` | Update content |
| DELETE | `/api/sites/:siteSlug/:contentTypeSlug/:slug` | Delete content |

### Pagination

List endpoints support `?page=1&limit=20` query params.

## Dashboard Pages

- `/` — Dashboard overview
- `/sites` — Site management (create, delete)
- `/sites/:slug` — Site detail + content types
- `/sites/:slug/:contentType` — Content list
- `/sites/:slug/:contentType/new` — Create content
- `/sites/:slug/:contentType/:id/edit` — Edit content

## Database

Schema managed via Drizzle ORM with migrations:

```bash
npm run db:generate   # Generate migration from schema changes
npm run db:migrate    # Run migrations
npm run db:studio     # Open Drizzle Studio
```

### Tables
- **sites** — multi-tenant sites
- **content_types** — dynamic content type definitions per site
- **contents** — actual content entries with JSONB body

### Performance Indexes
- Composite index on `(site_id, content_type_id, status, published_at)` for fast filtered queries
- Individual indexes on all slug and foreign key columns

## Caching Strategy

- **GET endpoints** check Redis first → fallback to PostgreSQL
- **Cache TTL:** 60s for lists, 300s for single items
- **Write operations** invalidate related cache keys
- **Graceful degradation:** app works without Redis (falls back to DB-only)

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://cms:cms@localhost:5432/cms` | PostgreSQL connection |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection |
| `NODE_ENV` | `development` | Environment |

## Docker Services

| Service | Port | Description |
|---------|------|-------------|
| app | 3000 | Nuxt SSR server |
| postgres | 5432 | PostgreSQL 16 |
| redis | 6379 | Redis 7 |

All services include health checks. The app waits for postgres and redis to be healthy before starting, then auto-runs migrations.

## License

MIT
