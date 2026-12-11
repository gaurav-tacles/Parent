import type { APIRoute } from 'astro';
import { siteConfig } from '@/config/site';

export const prerender = true;

export const GET: APIRoute = () => {
  const lines = ['User-agent: *', 'Allow: /'];

  if (siteConfig.siteUrl) {
    lines.push('', `Sitemap: ${siteConfig.siteUrl}/sitemap.xml`);
  } else {
    lines.push(
      '',
      '# Sitemap directive omitted until PUBLIC_SITE_URL is configured for production deployment.'
    );
  }

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
