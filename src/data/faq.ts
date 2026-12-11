export interface FaqItem {
  id: string;
  category: 'Organization' | 'Portfolio' | 'Collaboration' | 'Expansion';
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: 'what-is-parent',
    category: 'Organization',
    question: 'What is PARENT?',
    answer:
      'PARENT is a temporary working name for a planned parent organization founded by Patel Gaurav with co-founder Rana Jayraj. Its goal is to originate, develop, and steward independent initiatives with long-term practical value.',
  },
  {
    id: 'organizational-status',
    category: 'Organization',
    question: 'What is PARENT’s current organizational status?',
    answer:
      'PARENT is at an early, pre-incorporation stage. Neither the permanent organization name nor a formal incorporated holding entity has been finalized yet.',
  },
  {
    id: 'today-focus',
    category: 'Organization',
    question: 'What does the organization focus on today?',
    answer:
      'Today, PARENT focuses on software, digital infrastructure, engineering workflows, knowledge systems, and developer utilities—building foundational technical capabilities first.',
  },
  {
    id: 'current-initiatives',
    category: 'Portfolio',
    question: 'What are the current initiatives under PARENT?',
    answer:
      'Current initiatives are Scarous (digital infrastructure), DevLead Labs (applied engineering workflows), DEBPTH (structured knowledge systems), and RegexVault (pattern libraries and developer utilities).',
  },
  {
    id: 'relationship-to-initiatives',
    category: 'Portfolio',
    question: 'What is the relationship between PARENT and these initiatives?',
    answer:
      'Scarous, DevLead Labs, DEBPTH, and RegexVault are active pre-incorporation initiatives and projects developed under the PARENT working identity. They are not separately incorporated legal subsidiaries.',
  },
  {
    id: 'scarous-status',
    category: 'Portfolio',
    question: 'What is Scarous’s current status and commercial availability?',
    answer:
      'Scarous is designated as PARENT’s first planned commercial launch. None of the four initiatives have commercially launched yet; all remain in active pre-release development.',
  },
  {
    id: 'collaboration',
    category: 'Collaboration',
    question: 'How can someone express interest in collaborating?',
    answer:
      'Visitors can review areas of potential contribution on the Join Us page and prepare a structured introduction note. No live public vacancies are advertised during pre-incorporation, and formal contact channels are still being finalized.',
  },
  {
    id: 'updates',
    category: 'Collaboration',
    question: 'Where can someone find updates about PARENT?',
    answer:
      'Verified organizational milestones and future public announcements will be published in the Newsroom and on individual initiative pages under Products as they are confirmed.',
  },
  {
    id: 'future-expansion',
    category: 'Expansion',
    question: 'How does PARENT approach expansion beyond technology?',
    answer:
      'Technology serves as our initial foundation rather than a permanent boundary. As core software initiatives mature and demonstrate real utility, PARENT may explore additional industries where the same engineering and operational discipline applies.',
  },
  {
    id: 'earth-visualization',
    category: 'Organization',
    question: 'Why does the homepage feature an interactive 3D Earth?',
    answer:
      'The Earth reflects a long-term, globally grounded perspective. It is rendered in real time with Three.js and WebGL using public-domain NASA Visible Earth Blue Marble and Black Marble imagery.',
  },
];
