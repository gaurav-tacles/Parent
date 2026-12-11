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
    title: 'Establishing PARENT: A Pre-Incorporation Working Identity',
    summary:
      'Introducing the temporary working identity PARENT, founded by Patel Gaurav and co-founded by Rana Jayraj, as we build toward formal organization formation.',
    body: [
      'PARENT serves as the temporary working name for an early-stage, pre-incorporation parent organization founded by Patel Gaurav with co-founder Rana Jayraj. Until a permanent name is finalized, our early software and infrastructure initiatives progress under the PARENT working charter.',
      'Our initial focus is technology—building durable software systems first while preserving a longer-term ambition that may extend into additional industries over time.',
    ],
  },
  {
    id: 'initial-portfolio-overview',
    date: '2026-12',
    category: 'Portfolio',
    title: 'Current Initiatives: Scarous, DevLead Labs, DEBPTH, and RegexVault',
    summary:
      'An overview of the four active projects progressing within PARENT, with Scarous designated as the first planned commercial launch.',
    body: [
      'PARENT’s current initiatives span infrastructure, developer workflows, knowledge systems, and pattern utilities: Scarous, DevLead Labs, DEBPTH, and RegexVault.',
      'Scarous serves as the first planned commercial launch, establishing architectural reliability and craftsmanship standards alongside ongoing engineering and research work across DevLead Labs, DEBPTH, and RegexVault.',
    ],
  },
  {
    id: 'charter-and-stewardship',
    date: '2026-11',
    category: 'Organization',
    title: 'Founding Approach: Technology First, Multi-Industry Horizon',
    summary:
      'Why our early work begins in software and digital infrastructure before considering broader sectors.',
    body: [
      'Starting in technology allows disciplined engineering work to compound without premature organizational overhead or overstated institutional claims.',
      'As individual initiatives validate their practical usefulness, lessons learned will guide both future technology projects and potential expansion into other industries.',
    ],
  },
];
