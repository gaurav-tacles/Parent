export interface NavItem {
  label: string;
  href: string;
}

export interface FounderProfile {
  name: string;
  role: 'Founder' | 'Co-founder';
  focus: string;
}

export interface SiteConfig {
  name: string;
  stageLabel: string;
  temporaryIdentityNotice: string;
  tagline: string;
  description: string;
  contactEmail: string;
  isEmailConfigured: boolean;
  contactEmailNote: string;
  founders: FounderProfile[];
  navItems: NavItem[];
}

const rawConfiguredEmail = (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() || '';
const isEmailConfigured = rawConfiguredEmail.length > 0;

export const siteConfig: SiteConfig = {
  name: 'PARENT',
  stageLabel: 'Pre-Incorporation Working Organization',
  temporaryIdentityNotice:
    'PARENT is a temporary working name for an early-stage, pre-incorporation initiative until a permanent organization name is finalized.',
  tagline: 'Building What Comes Next.',
  description:
    'PARENT is a pre-incorporation parent organization founded by Patel Gaurav and co-founded by Rana Jayraj, developing technology initiatives first with long-term ambitions across additional industries.',
  contactEmail: isEmailConfigured ? rawConfiguredEmail : 'contact@parent-org.example',
  isEmailConfigured,
  contactEmailNote: isEmailConfigured
    ? 'Configured contact address.'
    : 'Unverified placeholder address — not an active operational inbox (configure via PUBLIC_CONTACT_EMAIL).',
  founders: [
    {
      name: 'Patel Gaurav',
      role: 'Founder',
      focus: 'Organizational direction, product architecture, and long-horizon venture stewardship.',
    },
    {
      name: 'Rana Jayraj',
      role: 'Co-founder',
      focus: 'Technical foundation, engineering execution, and systems development across active initiatives.',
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
