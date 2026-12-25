# ASCEDENCY Website — Production Implementation

Corporate website for **ASCEDENCY** (pre-incorporation parent organization founded by Patel Gaurav and co-founded by Rana Jayraj), built with Astro, React, TypeScript, Tailwind CSS v4, and a real-time Three.js WebGL 3D Earth.

## Technology Stack

- **Astro** (`astro`) — Static-first multi-page website architecture
- **React & TypeScript** (`@astrojs/react`, `react`, `typescript`) — Interactive islands (3D Earth stage, FAQ accordion, Newsroom filter, Join Us local draft composer, Cookie consent manager)
- **Three.js** (`three`, `@types/three`) — Dynamically loaded real-time WebGL 3D Earth with custom GLSL shaders
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — Unified design tokens and responsive layout
- **Bundled Typography** (`@fontsource/buenard`, `@fontsource/inter`, `@fontsource/source-code-pro`) — Self-hosted Latin subset fonts with zero external font dependency

## Pages & Routes

1. `/` — Home (Integrated 3-column hero with interactive 3D Earth and skeleton handoff, scroll-to-background transition, Organization Intro, Perspective, Portfolio, Philosophy, Global Perspective, Closing)
2. `/about` — About (Founding Rationale, Present vs. Horizon, Initiative Architecture, Operating Philosophy)
3. `/join-us` — Join Us (Areas of Contribution, Recruitment Disclosure, Correspondence Status, Local Draft Composer)
4. `/products` — Products (Overview + detail routes at `/products/scarous`, `/products/devlead-labs`, `/products/debpth`, `/products/regexvault`, `/products/slycie`, `/products/mycie`, `/products/roamly`, `/products/nearnest`)
5. `/faq` — FAQ (Interactive accessible accordion with category filter and expand/collapse toggle)
6. `/leadership` — Leadership (Founder & Co-founder profiles, Governance Posture, pre-incorporation transparency notice)
7. `/newsroom` & `/newsroom/[slug]` — Newsroom editorial hub (Featured Scarous AI launch dispatch, categorized briefings, and dedicated article pages)
8. `/privacy`, `/cookie-policy`, `/terms` — Pre-incorporation privacy, cookie/local storage consent, and terms & conditions notices
9. `/robots.txt`, the hosting provider's 404 page (`dist/404.html`, generated from `src/pages/404.astro`), and `/sitemap.xml` (generated automatically when `PUBLIC_SITE_URL` is configured, excluding 404 and removed routes)

## Configuration

### Contact Email
The organization's contact email defaults to `ascedency.in@gmail.com` and can be overridden via environment variable:

```bash
PUBLIC_CONTACT_EMAIL=ascedency.in@gmail.com
```

### Production Domain (Canonical URLs & Sitemap)
The canonical site origin is configurable via environment variable (no domain is fabricated when unset):

```bash
PUBLIC_SITE_URL=https://your-confirmed-domain.example
```

When `PUBLIC_SITE_URL` is set, the build emits `<link rel="canonical">`, `og:url`, `index, follow` robots meta tags, `Allow: /` + `Sitemap:` inside `robots.txt`, and `dist/sitemap.xml`. When unset (preview or unconfigured builds), pages emit `noindex, nofollow` and `robots.txt` outputs `Disallow: /` so unverified preview deployments are not indexed.

## Requirements

- **Node.js:** `>=22.23.4` (declared in `package.json` `engines` and `.nvmrc`)

## Recommended Deployment Security Headers

Configure your static hosting provider / CDN with the following baseline security headers before public launch:

- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy` restricting `default-src 'self'`, `img-src 'self' data:`, `font-src 'self'`, `style-src 'self' 'unsafe-inline'`, and `script-src 'self' 'unsafe-inline'` per chosen host.

## Local Development & Build

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check & Astro diagnostics
npm run check

# Run Chromium browser tests (install the browser once per machine)
npx playwright install chromium
npm test

# Create production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

`npm test` rebuilds the site, then Playwright starts and stops an Astro preview server automatically. It runs Chromium only; install the browser with `npx playwright install chromium` after installing project dependencies.

## Asset Attribution

See `ATTRIBUTION.md` for full NASA Visible Earth texture sources and shader details.
