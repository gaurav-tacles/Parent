export interface NewsDispatch {
  id: string;
  date: string;
  category: 'Organization' | 'Portfolio';
  title: string;
  summary: string;
  body: string[];
}

export const newsDispatches: NewsDispatch[] = [
  {
    id: 'establishing-parent-identity',
    date: '2026-12',
    category: 'Organization',
    title: 'Establishing PARENT: A Working Identity for Long-Horizon Venture Stewardship',
    summary:
      'Introducing the temporary working identity PARENT and the institutional framework guiding our early software and infrastructure initiatives.',
    body: [
      'PARENT serves as the temporary working name for an emerging global parent organization dedicated to originating, building, and stewarding independent ventures over a multi-decade horizon.',
      'Our founding premise is straightforward: enduring technology and useful products require patience, clear ownership, and architectural discipline. Until a permanent organization name is finalized, all public communications and early initiatives operate under the PARENT working charter.',
    ],
  },
  {
    id: 'initial-portfolio-overview',
    date: '2026-12',
    category: 'Portfolio',
    title: 'Developing Portfolio: Scarous, DevLead Labs, DEBPTH, and RegexVault',
    summary:
      'An overview of the four active ventures and engineering projects currently progressing inside the organization.',
    body: [
      'PARENT’s initial portfolio spans four focused initiatives across software infrastructure, developer tooling, and knowledge systems: Scarous, DevLead Labs, DEBPTH, and RegexVault.',
      'Each initiative addresses a distinct technical problem with an emphasis on calm interfaces, dependable architecture, and measurable practical utility.',
    ],
  },
  {
    id: 'charter-and-stewardship',
    date: '2026-11',
    category: 'Organization',
    title: 'Guiding Principles: Technology as an Initial Foundation',
    summary:
      'Why our early focus begins with software and digital infrastructure while preserving room for broader institutional growth.',
    body: [
      'Software and digital infrastructure allow small, disciplined teams to build enduring capabilities from first principles without premature organizational complexity.',
      'As each venture demonstrates real utility, knowledge and engineering standards compound across the organization—establishing the basis for future initiatives.',
    ],
  },
];
