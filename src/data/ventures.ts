export interface ProductCapability {
  title: string;
  description: string;
}

export interface ProductAsset {
  src: string;
  alt: string;
  caption: string;
}

export interface MaturityBreakdown {
  established: string;
  inDevelopment: string;
  plannedDirection: string;
  longTermHorizon: string;
}

export interface Venture {
  slug: 'scarous' | 'devlead-labs' | 'debpth' | 'regexvault';
  index: string;
  name: string;
  priority: 'primary-launch' | 'supporting';
  status: string;
  stage: string;
  category: string;
  launchNote: string;
  purpose: string;
  problemStatement: string;
  summary: string;
  overview: string[];
  capabilities: ProductCapability[];
  focusAreas: string[];
  maturity: MaturityBreakdown;
  pendingDocumentation: string[];
  intendedAudience?: string;
  publicUrl?: string;
  assets: ProductAsset[];
  featuredSpan: 'wide' | 'standard';
  surfaceVariant: 'ivory' | 'white';
}

export const ventures: Venture[] = [
  {
    slug: 'scarous',
    index: '01',
    name: 'Scarous',
    priority: 'primary-launch',
    status: 'First Planned Commercial Launch',
    stage: 'Pre-Release · Active Development',
    category: 'Digital Infrastructure',
    launchNote: 'Primary commercial release track',
    purpose:
      'To build resilient digital infrastructure and disciplined software architecture designed for multi-year operational reliability.',
    problemStatement:
      'Foundational software systems frequently accumulate structural fragility when optimized for rapid, short-lived iteration rather than architectural clarity and predictable behavior over time.',
    summary:
      'PARENT’s first planned commercial launch, focused on resilient digital systems, foundational infrastructure, and disciplined product architecture built for long-horizon reliability.',
    overview: [
      'Scarous investigates how core digital infrastructure can remain legible, durable, and dependable across changing technical environments. Rather than treating foundational architecture as an afterthought, it places structural soundness at the center of product design.',
      'As PARENT’s first planned commercial launch, Scarous sets the engineering discipline, operational standards, and product-quality benchmark that will guide subsequent initiatives across the organization.',
    ],
    capabilities: [
      {
        title: 'Resilient Digital Systems',
        description:
          'System design centered on predictable failure handling, clear boundaries, and dependable runtime behavior.',
      },
      {
        title: 'Foundational Product Architecture',
        description:
          'Clean structural foundations built to remain maintainable and adaptable over multi-year lifecycles.',
      },
      {
        title: 'Long-Horizon Reliability',
        description:
          'Engineering choices evaluated for durability and operational clarity rather than short-term novelty.',
      },
    ],
    focusAreas: [
      'Resilient digital systems',
      'Foundational product architecture',
      'Dependable operational reliability',
    ],
    maturity: {
      established:
        'Designated as PARENT’s flagship priority track and first planned commercial launch, anchored in digital infrastructure and resilient system design.',
      inDevelopment:
        'Core product architecture, reliability standards, and foundational system design under pre-incorporation stewardship.',
      plannedDirection:
        'Preparation for Scarous’s initial commercial release once core engineering, privacy, auditing, and documentation specifications are finalized.',
      longTermHorizon:
        'Serving as a durable infrastructure cornerstone that informs technical standards across future PARENT ventures.',
    },
    pendingDocumentation: [
      'Intended user experience & interface documentation',
      'Privacy-first design principles & data-handling model',
      'Auditing capabilities & verification scope',
      'Confirmed technical architecture & release portal URL',
    ],
    assets: [],
    featuredSpan: 'wide',
    surfaceVariant: 'ivory',
  },
  {
    slug: 'devlead-labs',
    index: '02',
    name: 'DevLead Labs',
    priority: 'supporting',
    status: 'Engineering Initiative',
    stage: 'Pre-Incorporation · Active Exploration',
    category: 'Engineering Workflows',
    launchNote: 'Applied engineering & tooling',
    purpose:
      'To improve everyday software engineering workflows and technical decision clarity for builders and engineering leads.',
    problemStatement:
      'Software teams often lose clarity across fragmented workflows and heavy procedural tooling that obscures rather than supports sound technical judgment.',
    summary:
      'An applied engineering project focused on practical developer workflows, technical leadership tooling, and engineering decision clarity.',
    overview: [
      'DevLead Labs examines the daily craft of software engineering and technical coordination from first principles. It studies how builders and technical leads reason through architecture, preserve code quality, and coordinate complex deliverables.',
      'Within the wider PARENT portfolio, DevLead Labs acts as an applied engineering workbench—shaping practical workflow tools and decision-clarity practices without adding administrative overhead.',
    ],
    capabilities: [
      {
        title: 'Practical Developer Workflows',
        description:
          'Streamlined engineering processes designed around real technical work rather than procedural noise.',
      },
      {
        title: 'Technical Leadership Tooling',
        description:
          'Focused tooling supporting architectural review, ownership clarity, and consistent delivery standards.',
      },
      {
        title: 'Engineering Decision Clarity',
        description:
          'Structured ways to capture trade-offs, system assumptions, and technical rationale cleanly.',
      },
    ],
    focusAreas: [
      'Practical developer workflows',
      'Technical leadership tooling',
      'Engineering decision clarity',
    ],
    maturity: {
      established:
        'Defined as PARENT’s applied engineering initiative studying practical developer workflows and leadership tooling.',
      inDevelopment:
        'Exploratory tooling concepts, architectural review patterns, and decision-clarity practices.',
      plannedDirection:
        'Refining practical developer utilities tested against real multi-project engineering needs.',
      longTermHorizon:
        'Supporting durable engineering culture across PARENT initiatives and potential external developer tooling releases.',
    },
    pendingDocumentation: [
      'Specific tool scope and release format',
      'Intended engineering team audience confirmation',
      'Distribution model (internal vs. public release)',
    ],
    assets: [],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'debpth',
    index: '03',
    name: 'DEBPTH',
    priority: 'supporting',
    status: 'Research Initiative',
    stage: 'Pre-Incorporation · Active Research',
    category: 'Knowledge Systems',
    launchNote: 'Structured analysis & interfaces',
    purpose:
      'To explore structured knowledge systems, analytical depth, and calm interfaces for navigating complex information.',
    problemStatement:
      'Dense technical and institutional information is commonly presented in noisy, fragmented interfaces that hinder deep comprehension and structured synthesis.',
    summary:
      'A dedicated initiative examining foundational technology, structured knowledge systems, analytical depth, and calm interfaces for complex information.',
    overview: [
      'DEBPTH approaches information architecture from first principles, investigating how structured analysis and restrained interface design help practitioners work through complex domains without distraction.',
      'Currently progressing as an active research initiative inside PARENT, DEBPTH pairs disciplined knowledge structuring with quiet, legible reading and synthesis environments.',
    ],
    capabilities: [
      {
        title: 'Structured Knowledge Systems',
        description:
          'Organizing complex technical concepts and relationships into clear, navigable structures.',
      },
      {
        title: 'Analytical Depth & Synthesis',
        description:
          'Supporting thorough inquiry and structured reasoning across interconnected topics.',
      },
      {
        title: 'Calm Information Interfaces',
        description:
          'Restrained, high-clarity interaction models free of decorative visual clutter.',
      },
    ],
    focusAreas: [
      'Structured knowledge systems',
      'Analytical depth and synthesis',
      'Calm interfaces for complex information',
    ],
    maturity: {
      established:
        'Active research track within PARENT focused on structured knowledge systems and calm information interfaces.',
      inDevelopment:
        'Conceptual information models, structured synthesis workflows, and distraction-free interface studies.',
      plannedDirection:
        'Validating structured knowledge prototypes across dense technical and research material.',
      longTermHorizon:
        'Establishing foundational knowledge tools that endure beyond transient information feeds.',
    },
    pendingDocumentation: [
      'Target knowledge domains and supported content formats',
      'Interactive reading and synthesis prototype artifacts',
      'Confirmed intended practitioner audience',
    ],
    assets: [],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'regexvault',
    index: '04',
    name: 'RegexVault',
    priority: 'supporting',
    status: 'Utility Initiative',
    stage: 'Pre-Incorporation · Active Development',
    category: 'Developer Utilities',
    launchNote: 'Pattern libraries & validation',
    purpose:
      'To provide structured pattern libraries, clear validation tooling, and dependable text-processing primitives for software engineers.',
    problemStatement:
      'Everyday text matching and pattern validation frequently rely on opaque, ad-hoc regular expressions that introduce subtle edge-case bugs and maintenance risk.',
    summary:
      'A focused software project dedicated to structured pattern libraries, pattern validation, developer documentation, and reliable text-processing primitives.',
    overview: [
      'RegexVault treats foundational developer utilities with institutional care. Rather than leaving pattern matching as fragile one-off snippets, it organizes reusable pattern libraries paired with clear documentation and explicit validation.',
      'By emphasizing transparency and predictable behavior in text-processing primitives, RegexVault aims to reduce ambiguity in everyday engineering work.',
    ],
    capabilities: [
      {
        title: 'Structured Pattern Libraries',
        description:
          'Curated, well-documented pattern definitions organized for clarity and safe reuse.',
      },
      {
        title: 'Pattern Validation & Documentation',
        description:
          'Clear behavior verification and readable explanations that remove guesswork from pattern behavior.',
      },
      {
        title: 'Reliable Text-Processing Primitives',
        description:
          'Dependable building blocks engineered to prevent fragile ad-hoc string-matching edge cases.',
      },
    ],
    focusAreas: [
      'Structured pattern libraries',
      'Pattern validation & documentation',
      'Dependable text-processing primitives',
    ],
    maturity: {
      established:
        'Focused utility initiative under PARENT dedicated to pattern libraries, validation, documentation, and text-processing primitives.',
      inDevelopment:
        'Structuring curated pattern definitions alongside readable behavior explanations and validation checks.',
      plannedDirection:
        'Delivering dependable, well-documented text-processing primitives for routine engineering tasks.',
      longTermHorizon:
        'Expanding into a trusted reference utility for predictable pattern engineering.',
    },
    pendingDocumentation: [
      'Supported regular expression flavors and runtime targets',
      'Public library catalog and distribution mechanism',
      'Verified technical documentation links',
    ],
    assets: [],
    featuredSpan: 'wide',
    surfaceVariant: 'ivory',
  },
];

export function getVentureBySlug(slug: Venture['slug']): Venture {
  const found = ventures.find((venture) => venture.slug === slug);
  if (!found) {
    throw new Error(`Unknown venture slug: ${slug}`);
  }
  return found;
}

export function getProductHref(slug: Venture['slug']): string {
  return `/products/${slug}`;
}
