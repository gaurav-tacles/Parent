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
  contactEmail: string;
  isEmailConfigured: boolean;
  contactEmailNote: string;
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

const rawConfiguredEmail = (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '';
const isEmailConfigured = rawConfiguredEmail.length > 0;
const siteUrl = normalizeSiteUrl(import.meta.env.PUBLIC_SITE_URL as string | undefined);

export const siteConfig: SiteConfig = {
  name: 'PARENT',
  stageLabel: 'Pre-Incorporation Working Organization',
  temporaryIdentityNotice:
    'PARENT is a temporary working name for a planned parent technology organization at an early, pre-incorporation stage.',
  tagline: 'Building What Comes Next.',
  description:
    'PARENT is a pre-incorporation working identity for a planned parent organization founded by Patel Gaurav and co-founded by Rana Jayraj, starting in technology with long-term ambitions across additional industries.',
  siteUrl,
  isSiteUrlConfigured: Boolean(siteUrl),
  contactEmail: isEmailConfigured ? rawConfiguredEmail : 'contact@parent-org.example',
  isEmailConfigured,
  contactEmailNote: isEmailConfigured
    ? 'Configured contact address.'
    : 'Placeholder field only — no monitored operational email inbox is currently configured (override via PUBLIC_CONTACT_EMAIL).',
  founders: [
    {
      initials: 'PG',
      name: 'Patel Gaurav',
      role: 'Founder',
      focus: 'Organizational direction, product architecture, and long-horizon initiative stewardship.',
      verifiedResponsibilities: [
        'Setting long-term direction across the parent working charter',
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
