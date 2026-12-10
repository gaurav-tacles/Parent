export interface FaqItem {
  id: string;
  category: 'Organization' | 'Portfolio' | 'Collaboration';
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: 'temporary-identity',
    category: 'Organization',
    question: 'Why is the organization currently named PARENT?',
    answer:
      'PARENT is a temporary working name used while the organization establishes its foundational ventures and finalizes its permanent institutional identity. The name reflects the structural role of the organization: originating, stewarding, and uniting independent ventures.',
  },
  {
    id: 'what-parent-does',
    category: 'Organization',
    question: 'What is the purpose of PARENT?',
    answer:
      'PARENT brings ideas, foundational technology, and independent ventures together with a multi-decade perspective. Rather than optimizing for short-term cycles, the organization focuses on steady governance, engineering craft, and sustainable venture development.',
  },
  {
    id: 'current-portfolio',
    category: 'Portfolio',
    question: 'Which ventures and projects are currently active?',
    answer:
      'The active developing portfolio currently includes Scarous (digital infrastructure and resilient systems), DevLead Labs (engineering workflows and leadership tooling), DEBPTH (structured knowledge systems and analytical depth), and RegexVault (structured pattern libraries and developer utilities).',
  },
  {
    id: 'technology-focus',
    category: 'Organization',
    question: 'Is PARENT exclusively a software company?',
    answer:
      'Technology and software serve as our initial foundation because they provide disciplined leverage for building durable systems from first principles. Over a long horizon, technology is our starting point rather than a permanent boundary.',
  },
  {
    id: 'venture-autonomy',
    category: 'Portfolio',
    question: 'How do ventures operate within the organization?',
    answer:
      'Each venture begins as a focused inquiry into a concrete technical or operational problem. Teams work with direct ownership and measured autonomy while sharing common engineering standards, ethical restraint, and institutional continuity.',
  },
  {
    id: 'earth-visualization',
    category: 'Organization',
    question: 'Why does the homepage feature an interactive 3D Earth?',
    answer:
      'The Earth reflects PARENT’s global perspective—grounded in the physical world rather than abstract startup tropes. It is rendered in real time using Three.js and WebGL with NASA Visible Earth Blue Marble and Black Marble imagery, independent cloud motion, day/night terminator shading, and atmospheric scattering.',
  },
  {
    id: 'getting-in-touch',
    category: 'Collaboration',
    question: 'How can builders, researchers, or partners contact PARENT?',
    answer:
      'Prospective collaborators and builders can review our open principles on the Join Us page and reach out directly through the configured organization contact address listed in the footer and on the Join Us page.',
  },
];
