The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)

# Release Notes
Possible groups:
- Added(for new features)
- Changed(for changes in existing functionality)
- Deprecated(for soon-to-be removed features)
- Removed(for now removed features)
- Fixed(for any bug fixes)
- Security(in case of vulnerabilities)
- Improvement(improvement in existing user flow, or functionality)

### Next release
### Added
- [[Webinars] Project scaffold from the container-pages pattern (Strapi + Next.js monorepo, shared Header/Footer)]()
- [[Webinars] `webinar` content type in Strapi (title, slug, excerpt, description, coverImage, start/end datetime, product/audience, videoUrl, registrationUrl, speaker fields, SEO)]()
- [[Webinars] Home page listing with Upcoming / Past sections (`WebinarListing`, `WebinarCard`)]()
- [[Webinars] `getAllWebinars` / `getWebinarBySlug` Strapi client fetchers with ISR tags]()
- [[Webinars] i18n strings for the webinars section across en/es/pt/cn/tr]()
- [[Webinars] `cms/railway.json` — Dockerfile builder + `/_health` healthcheck for Railway deploys]()
- Stack initialization.

### Changed
- [[Webinars] Postgres connection pool capped (`DATABASE_POOL_MIN`/`DATABASE_POOL_MAX`) for Supabase pooler limits]()
- [[Webinars] `.env.example` files document all variables required in production]()
