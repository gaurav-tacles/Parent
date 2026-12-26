import { siteConfig } from '@/config/site';

export type SchemaWebPageType =
  | 'WebPage'
  | 'AboutPage'
  | 'ContactPage'
  | 'CollectionPage'
  | 'FAQPage';

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface PageSchemaOptions {
  fullTitle: string;
  description: string;
  path: string;
  pageType?: SchemaWebPageType;
  mainEntity?: Record<string, unknown> | Record<string, unknown>[];
  breadcrumbs?: BreadcrumbEntry[];
  extraNodes?: Record<string, unknown>[];
}

export function normalizePublicPath(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '/' : `/${trimmed}/`;
}

function absoluteOrUndefined(path: string): string | undefined {
  if (!siteConfig.siteUrl) return undefined;
  return `${siteConfig.siteUrl}${normalizePublicPath(path)}`;
}

export function buildPageStructuredData(options: PageSchemaOptions): string {
  const {
    fullTitle,
    description,
    path,
    pageType = 'WebPage',
    mainEntity,
    breadcrumbs,
    extraNodes = [],
  } = options;

  const orgId = siteConfig.siteUrl
    ? `${siteConfig.siteUrl}/#organization`
    : '#organization';
  const websiteId = siteConfig.siteUrl
    ? `${siteConfig.siteUrl}/#website`
    : '#website';
  const pageUrl = absoluteOrUndefined(path);
  const pageId = pageUrl ? `${pageUrl}#webpage` : '#webpage';

  const organizationNode: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: siteConfig.name,
    description: siteConfig.description,
    ...(siteConfig.siteUrl ? { url: `${siteConfig.siteUrl}/` } : {}),
    ...(siteConfig.contactEmail ? { email: siteConfig.contactEmail } : {}),
    founder: siteConfig.founders.map((f) => ({
      '@type': 'Person',
      name: f.name,
    })),
  };

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteConfig.name,
    description: siteConfig.description,
    publisher: { '@id': orgId },
    ...(siteConfig.siteUrl ? { url: `${siteConfig.siteUrl}/` } : {}),
  };

  const webpageNode: Record<string, unknown> = {
    '@type': pageType,
    '@id': pageId,
    name: fullTitle,
    description,
    isPartOf: { '@id': websiteId },
    about: { '@id': orgId },
    ...(pageUrl ? { url: pageUrl } : {}),
    ...(mainEntity ? { mainEntity } : {}),
  };

  const graph: Record<string, unknown>[] = [organizationNode, websiteNode, webpageNode];

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => {
        const resolved = absoluteOrUndefined(crumb.path);
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          ...(resolved ? { item: resolved } : {}),
        };
      }),
    });
  }

  for (const node of extraNodes) {
    graph.push(node);
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
