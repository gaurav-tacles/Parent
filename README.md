# PARENT Website — Production Implementation

Production website for **PARENT** (temporary working identity for a pre-incorporation parent organization founded by Patel Gaurav and co-founded by Rana Jayraj), combining both Stitch institutional designs with a genuinely rendered, photorealistic, interactive Three.js WebGL 3D Earth.

## Technology Stack

- **Astro** (`astro`) — Static-first multi-page website architecture
- **React & TypeScript** (`@astrojs/react`, `react`, `typescript`) — Interactive islands (3D Earth stage, FAQ accordion, Newsroom filter, Join Us correspondence helper)
- **Three.js** (`three`, `@types/three`) — Real-time WebGL 3D Earth with custom GLSL shaders
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — Unified design tokens and responsive layout
- **Bundled Typography** (`@fontsource/buenard`, `@fontsource/inter`, `@fontsource/source-code-pro`) — Self-hosted fonts with zero external font dependency

## Pages

1. `/` — Home (Integrated 3-column hero with interactive 3D Earth, scroll-to-background transition, Organization Intro, Perspective, Portfolio, Philosophy, Global Perspective, Closing)
2. `/about` — About (Charter, Institutional Structure, Perspective, Guiding Principles)
3. `/join-us` — Join Us (Builder principles & email correspondence composer)
4. `/products` — Products (Overview + individual detail pages at `/products/scarous`, `/products/devlead-labs`, `/products/debpth`, `/products/regexvault`)
5. `/faq` — FAQ (Interactive accessible accordion with category filtering)
6. `/leadership` — Leadership (Governance philosophy & transparency notice)
7. `/newsroom` — Newsroom (Official dispatches with category filter)

## Configuration

The organization's contact email is configurable via environment variable:

```bash
PUBLIC_CONTACT_EMAIL=your-address@example.org
```

If unset, it defaults to the unverified placeholder `contact@parent-org.example` defined in `src/config/site.ts`, which is explicitly labeled in the UI as a placeholder rather than an active operational inbox.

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
