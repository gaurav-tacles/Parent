import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site';

export const prerender = true;

export const GET: APIRoute = () => {
  if (siteConfig.siteUrl) {
    const lines = [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${siteConfig.siteUrl}/sitemap.xml`,
    ];
    return new Response(`${lines.join('\n')}\n`, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }

  const previewLines = [
    'User-agent: *',
    'Disallow: /',
    '',
    '# Indexing disabled and sitemap omitted until PUBLIC_SITE_URL is configured for production deployment.',
  ];

  return new Response(`${previewLines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
