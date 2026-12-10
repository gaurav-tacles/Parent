export interface PerspectiveItem {
  index: string;
  title: string;
  description: string;
}

export interface PhilosophyPillar {
  label: string;
  title: string;
  description: string;
}

export const perspectiveItems: PerspectiveItem[] = [
  {
    index: '01',
    title: 'Long-term thinking',
    description:
      'Decisions are weighed against ten-year durability rather than quarterly optics, allowing foundational systems to mature properly.',
  },
  {
    index: '02',
    title: 'Responsible execution',
    description:
      'Quiet reliability, clear accountability, and rigorous technical standards guide how each project is built and maintained.',
  },
  {
    index: '03',
    title: 'Technology as an initial focus',
    description:
      'Software and digital infrastructure provide the leverage to build scalable, capital-efficient businesses from first principles.',
  },
  {
    index: '04',
    title: 'Sustainable development of ventures',
    description:
      'Each venture grows at a measured pace—earning real utility before expanding its scope or organizational footprint.',
  },
];

export const philosophyPillars: PhilosophyPillar[] = [
  {
    label: 'Craft',
    title: 'Enduring craft',
    description:
      'Every product begins with a concrete problem and a commitment to longevity over novelty. We value quiet reliability and measurable usefulness.',
  },
  {
    label: 'Stewardship',
    title: 'Measured autonomy',
    description:
      'Ventures operate with direct ownership of their roadmap while sharing foundational principles, engineering rigor, and deliberate governance.',
  },
  {
    label: 'Continuity',
    title: 'Institutional patience',
    description:
      'Meaningful institutions are built brick by brick. We compound knowledge across our ventures so each new initiative starts from a stronger foundation.',
  },
];

export const heroHighlights = [
  { label: 'Mandate', value: 'Independent Venture Creation' },
  { label: 'Horizon', value: 'Multi-Decade Stewardship' },
  { label: 'Active Portfolio', value: 'Four Current Ventures' },
];
