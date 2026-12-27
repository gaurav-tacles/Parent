export interface NavItem {
  label: string;
  href: string;
}

export interface FounderProfile {
  initials: string;
  name: string;
  role: 'Founder' | 'Co-founder';
  focus: string;
  verifiedResponsibilities: string[];
  bioNote: string;
}

export interface SiteConfig {
  name: string;
  stageLabel: string;
  temporaryIdentityNotice: string;
  tagline: string;
  description: string;
  siteUrl: string | null;
  isSiteUrlConfigured: boolean;
  contactEmail: string | null;
  isEmailConfigured: boolean;
  contactStatusNotice: string;
  founders: FounderProfile[];
  navItems: NavItem[];
}

function normalizeSiteUrl(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

const DEFAULT_CONTACT_EMAIL = 'ascedency.in@gmail.com';
const DEFAULT_SITE_URL = 'https://ascedency.pages.dev';
const explicitContactEmail =
  (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '';
const isEmailConfigured = explicitContactEmail.length > 0;
const resolvedContactEmail = isEmailConfigured
  ? explicitContactEmail
  : DEFAULT_CONTACT_EMAIL;
const siteUrl =
  normalizeSiteUrl(import.meta.env.PUBLIC_SITE_URL as string | undefined) ??
  DEFAULT_SITE_URL;

export const siteConfig: SiteConfig = {
  name: 'ASCEDENCY',
  stageLabel: 'Pre-Incorporation Organization',
  temporaryIdentityNotice:
    'ASCEDENCY is a planned parent technology organization at an early, pre-incorporation stage.',
  tagline: 'Building What Comes Next.',
  description:
    'ASCEDENCY is a pre-incorporation parent organization founded by Patel Gaurav and co-founded by Rana Jayraj, beginning in software and foundational technology while building toward long-term initiatives across additional industries.',
  siteUrl,
  isSiteUrlConfigured: true,
  contactEmail: resolvedContactEmail,
  isEmailConfigured,
  contactStatusNotice:
    'Listed pre-incorporation correspondence address; active inbox monitoring cadence and response commitments remain pending founder confirmation.',
  founders: [
    {
      initials: 'PG',
      name: 'Patel Gaurav',
      role: 'Founder',
      focus: 'Organizational direction, product architecture, and long-horizon initiative stewardship.',
      verifiedResponsibilities: [
        'Setting long-term direction across the parent organization charter',
        'Guiding product architecture and commercial launch readiness for Scarous',
        'Stewarding cross-initiative standards and pre-incorporation formation',
      ],
      bioNote: 'Extended public biography pending founder approval.',
    },
    {
      initials: 'RJ',
      name: 'Rana Jayraj',
      role: 'Co-founder',
      focus: 'Technical foundation, engineering execution, and systems development across active initiatives.',
      verifiedResponsibilities: [
        'Advancing core engineering foundations and technical execution',
        'Supporting software reliability and workflow discipline across initiatives',
        'Co-stewarding pre-incorporation technical priorities',
      ],
      bioNote: 'Extended public biography pending co-founder approval.',
    },
  ],
  navItems: [
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Join Us', href: '/join-us' },
    { label: 'Newsroom', href: '/newsroom' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Leadership', href: '/leadership' },
  ],
};
