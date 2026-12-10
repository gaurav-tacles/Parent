export interface Venture {
  slug: string;
  index: string;
  name: string;
  status: string;
  category: string;
  summary: string;
  detail: string;
  focusAreas: string[];
  featuredSpan: 'wide' | 'standard';
  surfaceVariant: 'ivory' | 'white';
}

export const ventures: Venture[] = [
  {
    slug: 'scarous',
    index: '01',
    name: 'Scarous',
    status: 'Active Venture',
    category: 'Digital Infrastructure',
    summary:
      'An ongoing venture exploring resilient digital systems, foundational digital infrastructure, and disciplined product architecture built for long-horizon reliability.',
    detail:
      'Scarous investigates how core software infrastructure can remain legible, durable, and dependable across changing technical environments. Its work centers on structural soundness, predictable operational behavior, and architecture designed for multi-year stewardship rather than short-term iteration.',
    focusAreas: [
      'Resilient digital systems',
      'Foundational product architecture',
      'Dependable operational foundations',
    ],
    featuredSpan: 'wide',
    surfaceVariant: 'ivory',
  },
  {
    slug: 'devlead-labs',
    index: '02',
    name: 'DevLead Labs',
    status: 'Engineering Project',
    category: 'Engineering Workflows',
    summary:
      'An applied engineering project focused on practical developer workflows, technical leadership tooling, and engineering decision clarity.',
    detail:
      'DevLead Labs examines the daily craft of software engineering and technical leadership. By studying how engineering teams reason through architecture, maintain quality, and coordinate complex deliverables, it builds practical tools that favor clarity and utility over procedural noise.',
    focusAreas: [
      'Practical developer workflows',
      'Technical leadership tooling',
      'Engineering decision clarity',
    ],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'debpth',
    index: '03',
    name: 'DEBPTH',
    status: 'Research Venture',
    category: 'Knowledge Systems',
    summary:
      'A dedicated initiative examining foundational technology, structured knowledge systems, analytical depth, and calm interfaces for complex information.',
    detail:
      'DEBPTH approaches information architecture from first principles. It explores how structured analysis and restrained interface design can help practitioners navigate dense technical domains without distraction, prioritizing rigor and thoughtful systems design.',
    focusAreas: [
      'Structured knowledge systems',
      'Analytical depth and synthesis',
      'Calm interfaces for complex information',
    ],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'regexvault',
    index: '04',
    name: 'RegexVault',
    status: 'Utility Project',
    category: 'Developer Utilities',
    summary:
      'A focused software project dedicated to structured pattern libraries, pattern validation, developer documentation, and reliable text-processing primitives.',
    detail:
      'RegexVault treats everyday developer utilities with institutional care. By organizing pattern libraries, validation tooling, and clear documentation around dependable text-processing primitives, it helps engineers reduce ambiguity and avoid fragile ad-hoc implementations.',
    focusAreas: [
      'Structured pattern libraries',
      'Pattern validation & documentation',
      'Dependable text-processing primitives',
    ],
    featuredSpan: 'wide',
    surfaceVariant: 'ivory',
  },
];
