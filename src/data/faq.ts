export interface FaqItem {
  id: string;
  category: 'Organization' | 'Portfolio' | 'Collaboration' | 'Expansion';
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: 'what-is-ascedency',
    category: 'Organization',
    question: 'What is ASCEDENCY?',
    answer:
      'ASCEDENCY is a planned parent technology organization founded by Patel Gaurav with co-founder Rana Jayraj. Its goal is to originate, develop, and steward independent initiatives with long-term practical value.',
  },
  {
    id: 'organizational-status',
    category: 'Organization',
    question: 'What is ASCEDENCY’s current organizational status?',
    answer:
      'ASCEDENCY is at an early, pre-incorporation stage. It does not yet operate as a formally incorporated holding company or registered legal entity.',
  },
  {
    id: 'today-focus',
    category: 'Organization',
    question: 'What does the organization focus on today?',
    answer:
      'Today, ASCEDENCY focuses on software, digital infrastructure, engineering workflows, knowledge systems, developer utilities, browser extensions, and web applications.',
  },
  {
    id: 'current-initiatives',
    category: 'Portfolio',
    question: 'What are the current initiatives under ASCEDENCY?',
    answer:
      'Current portfolio initiatives include Scarous AI (digital infrastructure — target launch date 11 January 2027; pre-release), DevLead Labs (applied engineering workflows), DEBPTH (structured knowledge systems), RegexVault (pattern libraries and developer utilities), Slycie (browser extension initiative awaiting final scope confirmation), Mycie (browser extension for prompt enhancement), Roamly (web application concept for trip planning, place discovery, accommodation, and travel routes), and NearNest (web application concept for local community borrowing and lending).',
  },
  {
    id: 'relationship-to-initiatives',
    category: 'Portfolio',
    question: 'What is the relationship between ASCEDENCY and these initiatives?',
    answer:
      'Scarous, DevLead Labs, DEBPTH, RegexVault, Slycie, Mycie, Roamly, and NearNest are pre-incorporation initiatives and concepts organized under ASCEDENCY. None are separately incorporated legal subsidiaries.',
  },
  {
    id: 'scarous-status',
    category: 'Portfolio',
    question: 'What is the current development status across initiatives?',
    answer:
      'None of the eight initiatives have commercially launched yet. Scarous AI leads as ASCEDENCY’s planned first commercial release with an announced target launch date of 11 January 2027—while engineering, privacy, auditing, and legal sign-offs remain pending—alongside ongoing foundational engineering and research work (DevLead Labs, DEBPTH, RegexVault), while newer product initiatives (Slycie, Mycie, Roamly, NearNest) remain at early conceptual or scoping stages.',
  },
  {
    id: 'collaboration',
    category: 'Collaboration',
    question: 'How can someone express interest in collaborating?',
    answer:
      'Visitors can review areas of potential contribution on the Join Us page, prepare an introduction draft locally, or write directly to ascedency.in@gmail.com. No salaried job vacancies are currently advertised during pre-incorporation.',
  },
  {
    id: 'updates',
    category: 'Collaboration',
    question: 'Where can someone find updates about ASCEDENCY?',
    answer:
      'Verified organizational milestones and future public announcements will be published in the Newsroom and on individual initiative pages under Products once confirmed.',
  },
  {
    id: 'future-expansion',
    category: 'Expansion',
    question: 'How does ASCEDENCY approach expansion beyond technology?',
    answer:
      'Technology serves as our initial foundation rather than a permanent boundary. As core software initiatives mature and demonstrate practical utility, ASCEDENCY may explore additional industries where the same engineering and operational discipline applies.',
  },
  {
    id: 'earth-visualization',
    category: 'Organization',
    question: 'Why does the homepage feature an interactive 3D Earth?',
    answer:
      'The Earth reflects a globally grounded, long-term perspective. It is rendered dynamically in the browser with Three.js and WebGL using public-domain NASA Visible Earth Blue Marble and Black Marble imagery.',
  },
];
