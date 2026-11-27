# Munichclimbs frontend migration plan

## Goal and architecture

Replace the public Symfony frontend with the existing Next.js application at `munichclimbs.de`. Host the Symfony backoffice and its public API at `munichclimbs.com`, with separate repositories and deployments. Symfony owns the database, Doctrine entities and repositories, migrations, administration, content uploads and public read API. Next.js consumes that API; it does not connect directly to the database or need the PHP domain package.

Keep the existing Symfony frontend available for comparison and rollback until the new frontend has been verified after launch. Migrate the existing Next.js project rather than starting over.

## Status and evidence

Status below is based on source inspection and the existing project documentation, not a fresh run or production verification. “Implemented” means code exists; it does not imply acceptance testing has passed. Existing recorded checks in `docs/migration-inventory.md` and `reference-screenshots.md` are useful historical evidence and should be rerun against the current versions before release.

- **Implemented; verify:** Next.js App Router, TypeScript, Tailwind, shadcn-style components, German/English route families, shared navigation, home, area, rock, latest routes, maps, search, gallery display, metadata, sitemap and robots. The server-only `lib/api.ts` fetches climbing data and uses five-minute revalidation; the search route proxies requests without caching.
- **Implemented; verify:** Symfony backoffice API Platform read resources and derived home, search, latest routes, top-routes and railway-access endpoints. `docs/migration-inventory.md` maps many API fields to the Next frontend; confirm this against the actual deployed API and current pages.
- **Incomplete or requires a decision:** email forms, production API and media configuration, legal content, API and route parity, deployment, repository extraction and launch verification.
- **Removed from scope:** public photo uploads, including the rock gallery contribution flow. Continue to display existing photos and retain backoffice image management. Decide redirects for retired upload URLs and remove public upload links and wording.
- **Forms:** retain contact and rock improvement forms, sending email only, without storing new submissions in the database. In the existing Symfony frontend, the contact form currently saves a `Contact` before sending email; decide retention of existing records before any removal. The improvement form sends email. In Next, the rock page currently links to `mailto:` and the German Impressum page has no contact form.

## Decisions and constraints

1. Preserve existing public URLs and search visibility where practical; document and test redirects where they change. German and English remain supported.
2. Preserve the existing design and shadcn-style interactive primitives, including accessible keyboard behaviour and the shared Tabs appearance. Keep page data and markup server-rendered where practical and interactive client components focused.
3. Keep API credentials and mail provider secrets on the server. Never send email directly from browser code.
4. **Open decision:** send form email through a Next.js server endpoint or a Symfony backoffice endpoint. Symfony's existing mailer makes it a useful default to evaluate, but neither option is approved yet. Both forms need server-side validation, spam protection, rate limiting, a configured sender with visitor address in reply-to, and user-visible success/error states.
5. Backoffice edits should become visible within an agreed freshness window. Existing page data uses 300-second revalidation; verify actual cache behaviour and whether on-demand invalidation is necessary before adding it.
6. Keep production data and uploads safe: no destructive cleanup, database migration or DNS cutover without a tested backup and rollback procedure.

## Remaining work

### 1. Establish a current baseline

- [ ] Run the Next.js app and Symfony backoffice against a suitable development database/API. Record the exact API URL and environment, without exposing secrets.
- [ ] Run the available lint, build and relevant checks. Record failures and whether they are pre-existing. Avoid treating historical checked boxes as current test results.
- [ ] Review `docs/migration-inventory.md`, the backoffice API inventory and `reference-screenshots.md` against the present code. List gaps and remove or mark stale claims.
- [ ] Compare representative German and English home, area, rock, latest-routes, legal and search journeys with the existing site, including mobile and keyboard behaviour.

**Done when:** an updated checklist separates implemented and verified features, missing features, intentional removals and issues to fix.

### 2. Align API, media and data ownership

- [ ] Verify every page's API fields, filters, relationships, pagination and error responses against the backoffice API, including search, maps, translations, closures, route data, topos, photos and comments. Add or adjust backoffice endpoints only where a documented gap exists.
- [ ] Test that unpublished or private content is absent from public collection, item and derived endpoints. Preserve read-only access for public climbing data.
- [ ] Configure the Next server API origin consistently. The current `.env.example` and search proxy refer to `www.munichclimbs.de`, while `lib/api.ts` defaults to `munichclimbs.com` in production; verify actual deployed URLs instead of relying on defaults.
- [ ] Decide where existing and future uploaded media will be hosted, migrate or expose it there, and replace hard-coded old-site media URLs with consistent configuration. Verify all existing image variants, backoffice uploads and Next image host settings after the domain switch.
- [ ] Verify cache freshness and error handling, including API outages, empty data, pagination and newly edited content. Configure CORS on the backoffice only for any requests made directly by browsers across origins.
- [ ] Keep Doctrine, migrations and database-related scheduled jobs with the backoffice. Inventory frontend commands, including travel-time import and weekly reports, and assign each an owner or deliberate retirement.

**Done when:** all selected pages work against the target backoffice API and media host without connecting Next to the database or relying on the old public frontend.

### 3. Restore email-only forms

- [ ] Choose the mail-sending owner and hosting/provider configuration; document request and response contracts for both forms.
- [ ] Implement the German and English contact and rock improvement experiences with the existing form fields and rock context as appropriate. Do not introduce public photo upload.
- [ ] Validate inputs on the server, protect against spam and abusive submission rates, and handle delivery errors without falsely reporting success. Keep secrets server-side and use an authorized sender with reply-to for visitor addresses.
- [ ] Test valid, invalid, spam/rate-limited and delivery-failure cases; verify received emails and that no new database records are written.
- [ ] Decide whether to retain existing `Contact` records; do not delete them as part of the migration by default. Update `docs/protected-write-contract.md` to supersede the old photo-upload and Symfony-form ownership assumptions.

**Done when:** both forms send the intended email reliably in both languages and public uploads are absent.

### 4. Complete parity and release hardening

- [ ] Close baseline gaps for home, areas, rocks, navigation, search, latest routes, grade comparisons and legal/privacy content. Replace placeholders, including the German `app/impressum/page.tsx` text, with reviewed content.
- [ ] Check route statuses, redirects, titles, canonical URLs, hreflang, sitemap, robots, Open Graph and structured data against the existing URL inventory. Decide and test legacy upload URL redirects.
- [ ] Verify responsive layouts, maps, gallery, topo tabs, keyboard and screen-reader access, focus handling, themes and preference persistence. Check actual public content rather than relying on mock data alone.
- [ ] Add focused automated and browser checks for critical routes, API contract and forms; compare representative mobile performance to the existing site.
- [ ] Review cookie/analytics behaviour and legal content for the actual deployment configuration.

**Done when:** every agreed route and feature passes its acceptance checks in staging, and omissions are explicitly accepted.

### 5. Separate and deploy the backoffice

- [ ] Prepare the Symfony backoffice as its own repository, including its currently shared `packages/domain` code, migrations and required configuration. Update Composer and monorepo-relative paths, including service registration, Doctrine and API mapping, without duplicating the domain into Next.
- [ ] Establish independent build, configuration, secrets, deployment and rollback procedures for the existing Next repository and the new backoffice repository. Test fresh installs outside the current monorepo layout.
- [ ] Deploy a staging backoffice with a safe database and media setup and connect a noindex Next preview. Verify admin login, edits, API visibility, image delivery, email forms, scheduled jobs and migrations end to end.

**Done when:** both repositories can be built and deployed independently, and an edit in backoffice appears correctly on the preview frontend.

### 6. Cutover and observe

- [ ] Prepare backup, DNS and routing changes, TLS, redirect rules, monitoring and a tested rollback. Confirm the API and media endpoints remain reachable when `munichclimbs.de` moves to Next.
- [ ] Route `munichclimbs.de` to Next and `munichclimbs.com` to the Symfony backoffice/API. Verify admin access, public routes, redirects, forms, assets, sitemap, errors and cache refresh immediately after cutover.
- [ ] Monitor errors, 404s, delivery and search indexing during an agreed observation period. Retain the old Symfony frontend as a rollback option until the period is complete.
- [ ] Only after sign-off, retire obsolete frontend code and infrastructure in a separate reviewed change.

**Done when:** both sites run independently in production, agreed features work, the monitoring period is complete and rollback is no longer required.

## References

- `docs/migration-inventory.md`: prior read API and parity inventory; refresh its status against current code.
- `docs/protected-write-contract.md`: prior write-flow assumptions; update for email-only forms and removal of public uploads.
- `reference-screenshots.md`: visual comparison references.
- `../munich/apps/backoffice/docs/public-frontend-api-inventory.json`: existing route/API inventory, if available in the local checkout.
