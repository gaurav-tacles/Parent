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
      'PARENT is a temporary working name used during our early, pre-incorporation stage while the permanent organization name is still being finalized. It describes our intended role: originating, stewarding, and uniting independent initiatives under one roof.',
  },
  {
    id: 'who-founded-parent',
    category: 'Organization',
    question: 'Who is behind PARENT and what stage is it in?',
    answer:
      'PARENT was founded by Patel Gaurav with co-founder Rana Jayraj. The organization is currently at an early, pre-incorporation stage, focused on building foundational products and engineering discipline before formal incorporation.',
  },
  {
    id: 'technology-and-future-industries',
    category: 'Organization',
    question: 'Is PARENT limited solely to software and technology?',
    answer:
      'Technology is PARENT’s initial focus because software and digital infrastructure allow a small, focused team to build durable capabilities from first principles. Over a longer horizon, our ambition may extend into other industries as our foundational initiatives mature.',
  },
  {
    id: 'current-portfolio',
    category: 'Portfolio',
    question: 'Which initiatives are currently active?',
    answer:
      'Current initiatives under PARENT include Scarous (our first planned commercial launch), DevLead Labs (applied engineering workflows and leadership tooling), DEBPTH (structured knowledge systems and analytical interfaces), and RegexVault (pattern libraries and developer utilities). These are active projects and initiatives rather than incorporated subsidiaries.',
  },
  {
    id: 'first-commercial-launch',
    category: 'Portfolio',
    question: 'Which initiative is planned to launch commercially first?',
    answer:
      'Scarous is the first planned commercial launch within the PARENT portfolio, focused on resilient digital systems and dependable product architecture.',
  },
  {
    id: 'earth-visualization',
    category: 'Organization',
    question: 'Why does the homepage feature an interactive 3D Earth?',
    answer:
      'The Earth reflects PARENT’s long-term, globally minded perspective—grounded in the physical world rather than abstract startup clichés. It is rendered in real time using Three.js and WebGL with NASA Visible Earth Blue Marble and Black Marble imagery, independent cloud motion, day/night terminator shading, and atmospheric scattering.',
  },
  {
    id: 'getting-in-touch',
    category: 'Collaboration',
    question: 'How is contact handled during the pre-incorporation stage?',
    answer:
      'Formal communication channels are still being established alongside incorporation planning. Any example address displayed on this site is a configurable placeholder unless explicitly set to a verified operational inbox via environment configuration.',
  },
];
