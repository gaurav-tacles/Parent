export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  temporaryIdentityNotice: string;
  tagline: string;
  description: string;
  contactEmail: string;
  contactEmailNote: string;
  navItems: NavItem[];
}

const configuredEmail =
  (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined)?.trim() ||
  'contact@parent-org.example';

export const siteConfig: SiteConfig = {
  name: 'PARENT',
  temporaryIdentityNotice:
    'PARENT is a temporary working name until the permanent global organization identity is finalized.',
  tagline: 'Building What Comes Next.',
  description:
    'PARENT is a future global parent organization bringing ideas, technology, and independent ventures together on a multi-decade horizon.',
  contactEmail: configuredEmail,
  contactEmailNote:
    'Configurable placeholder contact address (override via PUBLIC_CONTACT_EMAIL).',
  navItems: [
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Join Us', href: '/join-us' },
    { label: 'Newsroom', href: '/newsroom' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Leadership', href: '/leadership' },
  ],
};
