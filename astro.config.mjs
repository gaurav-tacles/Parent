import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Normalizes an explicitly configured site URL without ever inventing a fallback domain.
 * @param {string | undefined} raw
 * @returns {string | undefined}
 */
function normalizeEnvSiteUrl(raw) {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined;
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

const configuredSiteUrl = normalizeEnvSiteUrl(process.env.PUBLIC_SITE_URL);

/**
 * Escapes XML special characters inside sitemap elements.
 * @param {string} value
 * @returns {string}
 */
function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Emits sitemap.xml and sitemap-index.xml into dist/ ONLY when PUBLIC_SITE_URL is explicitly supplied,
 * preventing publication of unverified or fabricated canonical URLs on preview builds.
 * Emits trailing-slash directory URLs matching Astro's directory output and Cloudflare Pages 200 routes.
 * @param {string | undefined} siteUrl
 * @returns {import('astro').AstroIntegration}
 */
function conditionalSitemap(siteUrl) {
  return {
    name: 'parent-conditional-sitemap',
    hooks: {
      'astro:build:done': ({ dir, pages, logger }) => {
        if (!siteUrl) {
          logger.info('PUBLIC_SITE_URL not set — skipping sitemap generation (no fabricated domain).');
          return;
        }

        const outDir = fileURLToPath(dir);
        const excludedRoutes = new Set(['404/', '404', 'accessibility/', 'accessibility']);
        const uniquePaths = Array.from(
          new Set(
            pages
              .map((p) => p.pathname)
              .filter((pathname) => !excludedRoutes.has(pathname))
              .map((pathname) => {
                const trimmed = pathname.replace(/^\/+|\/+$/g, '');
                return trimmed === '' ? '/' : `/${trimmed}/`;
              })
          )
        ).sort();

        const urls = uniquePaths.map(
          (cleanPath) =>
            `  <url>\n    <loc>${escapeXml(`${siteUrl}${cleanPath}`)}</loc>\n  </url>`
        );

        const urlsetXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
        const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${escapeXml(`${siteUrl}/sitemap.xml`)}</loc>\n  </sitemap>\n</sitemapindex>\n`;

        fs.writeFileSync(path.join(outDir, 'sitemap.xml'), urlsetXml, 'utf-8');
        fs.writeFileSync(path.join(outDir, 'sitemap-index.xml'), indexXml, 'utf-8');
        logger.info(`Generated sitemap.xml (${urls.length} routes) and sitemap-index.xml for ${siteUrl}.`);
      },
    },
  };
}

export default defineConfig({
  ...(configuredSiteUrl ? { site: configuredSiteUrl } : {}),
  integrations: [react(), conditionalSitemap(configuredSiteUrl)],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Three.js WebGL runtime is isolated in its own dynamically imported async chunk (~546 KB raw, ~135 KB gzip)
      chunkSizeWarningLimit: 600,
    },
  },
});
