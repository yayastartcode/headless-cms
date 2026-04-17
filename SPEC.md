# Headless CMS - Nuxt SSR + PostgreSQL

## Overview
Multi-tenant headless CMS built with Nuxt 3 SSR and PostgreSQL. Each "site" manages its own dynamic content (blog, news, docs). Packaged in Docker containers with docker-compose.

## Requirements
- **Framework:** Nuxt 3 with SSR (server-side rendering)
- **Database:** PostgreSQL with connection pooling
- **Latency:** API responses < 20ms (with proper indexing + caching)
- **Deployment:** Docker container + docker-compose
- **Multi-site:** Add/manage multiple sites from one dashboard
- **Content Types:** Blog, News, Docs — all dynamic per site

## Architecture

### Tech Stack
- Nuxt 3 (SSR mode)
- PostgreSQL 16
- Drizzle ORM (lightweight, fast, type-safe)
- Redis (caching layer for <20ms latency)
- Docker + Docker Compose

### Database Schema
```
sites
├── id (uuid, pk)
├── name (varchar)
├── slug (varchar, unique, indexed)
├── description (text)
├── created_at, updated_at

content_types
├── id (uuid, pk)
├── site_id (fk → sites)
├── name (varchar) — e.g. "blog", "news", "docs"
├── slug (varchar, indexed)
├── schema (jsonb) — dynamic field definitions
├── created_at, updated_at

contents
├── id (uuid, pk)
├── site_id (fk → sites, indexed)
├── content_type_id (fk → content_types, indexed)
├── title (varchar)
├── slug (varchar, indexed)
├── body (jsonb) — dynamic content based on content_type schema
├── status (enum: draft, published, archived)
├── published_at (timestamp)
├── created_at, updated_at

-- Composite indexes for fast queries:
-- (site_id, content_type_id, status, published_at DESC)
-- (site_id, slug)
```

### API Endpoints

#### Sites
- `GET /api/sites` — list all sites
- `POST /api/sites` — create site
- `GET /api/sites/:slug` — get site detail
- `PUT /api/sites/:slug` — update site
- `DELETE /api/sites/:slug` — delete site

#### Content Types
- `GET /api/sites/:siteSlug/content-types` — list content types
- `POST /api/sites/:siteSlug/content-types` — create content type
- `PUT /api/sites/:siteSlug/content-types/:slug` — update
- `DELETE /api/sites/:siteSlug/content-types/:slug` — delete

#### Contents
- `GET /api/sites/:siteSlug/:contentTypeSlug` — list contents (paginated)
- `POST /api/sites/:siteSlug/:contentTypeSlug` — create content
- `GET /api/sites/:siteSlug/:contentTypeSlug/:slug` — get single content
- `PUT /api/sites/:siteSlug/:contentTypeSlug/:slug` — update
- `DELETE /api/sites/:siteSlug/:contentTypeSlug/:slug` — delete

### Caching Strategy (for <20ms)
- Redis cache on GET endpoints
- Cache key pattern: `cms:{siteSlug}:{contentType}:{slug}`
- TTL: 60s for lists, 300s for single items
- Cache invalidation on write operations
- PostgreSQL connection pooling via pg-pool

### Docker Setup
- `Dockerfile` — multi-stage build for Nuxt SSR
- `docker-compose.yml` — services: app, postgres, redis
- Health checks on all services
- Volume mounts for DB persistence

### Dashboard (SSR Pages)
- `/` — Dashboard overview
- `/sites` — Site management
- `/sites/:slug` — Site detail + content types
- `/sites/:slug/:contentType` — Content list
- `/sites/:slug/:contentType/new` — Create content
- `/sites/:slug/:contentType/:id/edit` — Edit content

### UI
- Nuxt UI or Tailwind CSS for clean admin interface
- Server-side rendered for fast initial load
- Client-side navigation after hydration

## Performance Targets
- API GET (cached): < 5ms
- API GET (uncached): < 20ms
- API POST/PUT: < 50ms
- Dashboard page load: < 200ms
