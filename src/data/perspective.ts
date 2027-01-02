export interface PerspectiveItem {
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
    title: 'Long-term thinking',
    description:
      'Decisions are weighed against ten-year durability rather than quarterly optics, allowing foundational systems and ideas to mature properly.',
  },
  {
    title: 'Responsible execution',
    description:
      'Dependable engineering, clear accountability, and rigorous technical standards guide how each project is built and maintained.',
  },
  {
    title: 'Technology as an initial focus',
    description:
      'Software and digital infrastructure provide our starting foundation, creating practical capability first while preserving room to expand into additional industries over time.',
  },
  {
    title: 'Sustainable development of initiatives',
    description:
      'Each initiative progresses at a measured pace, demonstrating practical usefulness before expanding its scope or organizational footprint.',
  },
];

export const philosophyPillars: PhilosophyPillar[] = [
  {
    label: 'Craft',
    title: 'Enduring craft',
    description:
      'Every project begins with a concrete problem and a commitment to longevity over novelty. We prioritize consistent reliability and measurable usefulness.',
  },
  {
    label: 'Stewardship',
    title: 'Measured autonomy',
    description:
      'Initiatives operate with direct technical ownership while sharing foundational engineering principles and founder stewardship.',
  },
  {
    label: 'Continuity',
    title: 'Institutional patience',
    description:
      'Enduring organizations are built brick by brick. We compound knowledge across our projects so each new initiative begins from a stronger foundation.',
  },
];

export const heroHighlights = [
  { label: 'Organization Stage', value: 'Pre-Incorporation' },
  { label: 'Primary Discipline', value: 'Software & Infrastructure' },
  { label: 'Upcoming Launch', value: 'Scarous AI — 11 Jan 2027' },
];
