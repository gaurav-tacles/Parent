# PARENT Website — Production Implementation

Production website for **PARENT** (temporary working identity for a pre-incorporation parent organization founded by Patel Gaurav and co-founded by Rana Jayraj), combining both Stitch institutional designs with a genuinely rendered, photorealistic, interactive Three.js WebGL 3D Earth.

## Technology Stack

- **Astro** (`astro`) — Static-first multi-page website architecture
- **React & TypeScript** (`@astrojs/react`, `react`, `typescript`) — Interactive islands (3D Earth stage, FAQ accordion, Newsroom filter, Join Us correspondence helper)
- **Three.js** (`three`, `@types/three`) — Dynamically loaded real-time WebGL 3D Earth with custom GLSL shaders
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — Unified design tokens and responsive layout
- **Bundled Typography** (`@fontsource/buenard`, `@fontsource/inter`, `@fontsource/source-code-pro`) — Self-hosted Latin subset fonts with zero external font dependency

## Pages & Routes

1. `/` — Home (Integrated 3-column hero with interactive 3D Earth, scroll-to-background transition, Organization Intro, Perspective, Portfolio, Philosophy, Global Perspective, Closing)
2. `/about` — About (Founding Rationale, Present vs. Horizon, Initiative Architecture, Operating Philosophy)
3. `/join-us` — Join Us (Areas of Contribution, Recruitment Disclosure, What Happens Next, Local Draft Composer)
4. `/products` — Products (Overview + individual detail pages at `/products/scarous`, `/products/devlead-labs`, `/products/debpth`, `/products/regexvault`)
5. `/faq` — FAQ (Interactive accessible accordion with category filter and expand/collapse toggle)
6. `/leadership` — Leadership (Founder & Co-founder profiles, Governance Posture, transparency notice)
7. `/newsroom` — Newsroom (Official Press Record empty state + Editorial baseline & planned communications with filters)
8. `/privacy`, `/terms`, `/accessibility` — Pre-incorporation informational and accessibility notices
9. `/robots.txt`, `/404` (custom `404.html`), and `/sitemap.xml` (generated automatically when `PUBLIC_SITE_URL` is configured)

## Configuration

### Contact Email
The organization's contact email is configurable via environment variable:

```bash
PUBLIC_CONTACT_EMAIL=your-address@example.org
```

If unset, it defaults to the unverified placeholder `contact@parent-org.example` defined in `src/config/site.ts`, which is explicitly labeled in the UI as a placeholder rather than an active operational inbox.

### Production Domain (Canonical URLs & Sitemap)
The canonical site origin is configurable via environment variable (no domain is fabricated when unset):

```bash
PUBLIC_SITE_URL=https://your-confirmed-domain.example
```

When `PUBLIC_SITE_URL` is set, the build emits `<link rel="canonical">`, `og:url`, homepage `WebSite` JSON-LD metadata, `Sitemap:` inside `robots.txt`, and `dist/sitemap.xml`.

## Recommended Deployment Security Headers

Configure your static hosting provider / CDN with the following baseline security headers before public launch:

- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy` restricting `default-src 'self'`, `img-src 'self' data:`, `font-src 'self'`, `style-src 'self' 'unsafe-inline'` (or hashed Astro inline styles), and `script-src 'self' 'unsafe-inline'` (tightened for Astro inline scripts per chosen host).

## Local Development & Build

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check & Astro diagnostics
npm run check

# Create production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

## Asset Attribution

See `ATTRIBUTION.md` for full NASA Visible Earth texture sources and shader details.
