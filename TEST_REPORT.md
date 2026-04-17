# Test Report — Headless CMS

**Date:** 2026-04-17
**Server:** http://localhost:3001 (production build)
**All tests: ✅ PASS (30/30)**

## API Routes (Updated)

| Resource | Method | Endpoint |
|----------|--------|----------|
| Sites | GET | `/api/sites` |
| Sites | POST | `/api/sites` |
| Sites | GET | `/api/sites/:slug` |
| Sites | PUT | `/api/sites/:slug` |
| Sites | DELETE | `/api/sites/:slug` |
| Content Types | GET | `/api/content-types/:siteSlug` |
| Content Types | POST | `/api/content-types/:siteSlug` |
| Content Types | PUT | `/api/content-types/:siteSlug/:ctSlug` |
| Content Types | DELETE | `/api/content-types/:siteSlug/:ctSlug` |
| Contents | GET | `/api/contents/:siteSlug/:contentTypeSlug` |
| Contents | POST | `/api/contents/:siteSlug/:contentTypeSlug` |
| Contents | GET | `/api/contents/:siteSlug/:contentTypeSlug/:slug` |
| Contents | PUT | `/api/contents/:siteSlug/:contentTypeSlug/:slug` |
| Contents | DELETE | `/api/contents/:siteSlug/:contentTypeSlug/:slug` |

## Test Results

### Sites CRUD
| # | Test | Status | Code |
|---|------|--------|------|
| 1 | Create site | ✅ PASS | 200 |
| 2 | List sites | ✅ PASS | 200 |
| 3 | Get site by slug | ✅ PASS | 200 |
| 4 | Update site | ✅ PASS | 200 |
| 5 | Delete site | ✅ PASS | 200 |

### Content Types CRUD
| # | Test | Status | Code |
|---|------|--------|------|
| 6 | Create content type (blog) | ✅ PASS | 200 |
| 7 | Create content type (news) | ✅ PASS | 200 |
| 8 | List content types | ✅ PASS | 200 |
| 9 | Update content type | ✅ PASS | 200 |
| 10 | Delete content type | ✅ PASS | 200 |

### Contents CRUD
| # | Test | Status | Code |
|---|------|--------|------|
| 11 | Create content | ✅ PASS | 200 |
| 12 | Create multiple contents | ✅ PASS | 200 |
| 13 | List contents | ✅ PASS | 200 |
| 14 | List contents (pagination) | ✅ PASS | 200 |
| 15 | Get single content | ✅ PASS | 200 |
| 16 | Update content | ✅ PASS | 200 |
| 17 | Delete content | ✅ PASS | 200 |

### Validation & Error Handling
| # | Test | Status | Code |
|---|------|--------|------|
| 18 | Bad slug format | ✅ PASS | 400 |
| 19 | Missing required field | ✅ PASS | 400 |
| 20 | Duplicate slug | ✅ PASS | 409 |
| 21 | Non-existent site | ✅ PASS | 404 |
| 22 | Non-existent content type | ✅ PASS | 404 |
| 23 | Non-existent content | ✅ PASS | 404 |

### Cascade Deletes
| # | Test | Status | Code |
|---|------|--------|------|
| 24 | Delete CT → contents gone | ✅ PASS | 404 |
| 25 | Delete site → all gone | ✅ PASS | 404 |

### Frontend Pages (SSR)
| # | Page | Status | Code |
|---|------|--------|------|
| 26 | Dashboard `/` | ✅ PASS | 200 |
| 27 | Sites list `/sites` | ✅ PASS | 200 |
| 28 | Site detail `/sites/:slug` | ✅ PASS | 200 |
| 29 | Content list `/sites/:slug/:ct` | ✅ PASS | 200 |
| 30 | Create form `/sites/:slug/:ct/new` | ✅ PASS | 200 |

## Bugs Found & Fixed

### Bug 1: Nitro Route Conflict (Critical)
**Problem:** Nested dynamic routes `[siteSlug]/content-types/` conflicted with `[siteSlug]/[contentTypeSlug]/` in Nitro's route resolution.
**Fix:** Separated API into three top-level route groups: `/api/sites/`, `/api/content-types/`, `/api/contents/`

### Bug 2: Zod Validation Returns 500 (Medium)
**Problem:** `z.parse()` throws unhandled ZodError → Nitro returns 500.
**Fix:** Changed to `z.safeParse()` with explicit `createError({ statusCode: 400 })`.

### Bug 3: No Duplicate Slug Handling (Medium)
**Problem:** Inserting duplicate slug throws unhandled PostgreSQL unique constraint error → 500.
**Fix:** Catch `err.code === '23505'` and return 409 Conflict.

## Summary

All 14 API endpoints working correctly. All 5 frontend pages rendering via SSR. Validation returns proper 400/404/409 codes. Cascade deletes verified. Redis caching active with graceful degradation.
