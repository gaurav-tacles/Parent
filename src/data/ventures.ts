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

export type VentureSlug =
  | 'scarous'
  | 'devlead-labs'
  | 'debpth'
  | 'regexvault'
  | 'slycie'
  | 'mycie'
  | 'roamly'
  | 'nearnest';

export interface Venture {
  slug: VentureSlug;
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
    name: 'Scarous AI',
    priority: 'primary-launch',
    status: 'Pre-Release — Target Launch Date: 11 January 2027',
    stage: 'Pre-Release, Active Development',
    category: 'Digital Infrastructure',
    launchNote: 'Target launch date: 11 January 2027 (readiness checks in progress)',
    purpose:
      'To build resilient digital infrastructure and disciplined software architecture designed for multi-year operational reliability.',
    problemStatement:
      'Foundational software systems frequently accumulate structural fragility when optimized for rapid, short-lived iteration rather than architectural clarity and predictable behavior over time.',
    summary:
      'ASCEDENCY’s planned first commercial initiative targeting 11 January 2027 (pre-release readiness pending), focused on resilient digital systems, foundational infrastructure, and disciplined product architecture.',
    overview: [
      'Scarous AI investigates how core digital infrastructure can remain legible, durable, and dependable across changing technical environments. Rather than treating foundational architecture as an afterthought, it places structural soundness at the center of product design.',
      'As ASCEDENCY’s planned first commercial release targeting 11 January 2027, Scarous AI is intended to establish the engineering discipline, operational standards, and product-quality benchmark for subsequent initiatives while technical, privacy, auditing, and legal readiness checks remain in progress.',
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
        'Designated as ASCEDENCY’s primary planned commercial initiative with an announced target launch date of 11 January 2027, anchored in digital infrastructure and resilient system design.',
      inDevelopment:
        'Core product architecture, reliability standards, and foundational system design under pre-incorporation stewardship.',
      plannedDirection:
        'Advancing pre-release engineering and launch-readiness checks ahead of the 11 January 2027 target launch date; technical specifications, privacy disclosures, auditing scope, and legal reviews are not yet finalized.',
      longTermHorizon:
        'Serving as a durable infrastructure cornerstone that informs technical standards across future ASCEDENCY ventures.',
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
    stage: 'Pre-Incorporation, Active Exploration',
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
      'Within the wider ASCEDENCY portfolio, DevLead Labs acts as an applied engineering workbench, shaping practical workflow tools and decision-clarity practices without adding administrative overhead.',
    ],
    capabilities: [
      {
        title: 'Practical Developer Workflows',
        description:
          'Streamlined engineering processes designed around day-to-day technical work rather than procedural noise.',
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
        'Defined as ASCEDENCY’s applied engineering initiative studying practical developer workflows and leadership tooling.',
      inDevelopment:
        'Exploratory tooling concepts, architectural review patterns, and decision-clarity practices.',
      plannedDirection:
        'Refining practical developer utilities tested against everyday multi-project engineering needs.',
      longTermHorizon:
        'Supporting durable engineering culture across ASCEDENCY initiatives and potential external developer tooling releases.',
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
    stage: 'Pre-Incorporation, Active Research',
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
      'Currently progressing as an active research initiative inside ASCEDENCY, DEBPTH pairs disciplined knowledge structuring with calm, legible reading and synthesis environments.',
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
        'Active research track within ASCEDENCY focused on structured knowledge systems and calm information interfaces.',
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
    stage: 'Pre-Incorporation, Active Development',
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
        'Focused utility initiative under ASCEDENCY dedicated to pattern libraries, validation, documentation, and text-processing primitives.',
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
  {
    slug: 'slycie',
    index: '05',
    name: 'Slycie',
    priority: 'supporting',
    status: 'Scope Confirmation Pending',
    stage: 'Pre-Incorporation, Scope Under Clarification',
    category: 'Browser Extension',
    launchNote: 'Positioning awaiting founder clarity',
    purpose:
      'Pre-release browser extension initiative awaiting founder confirmation between documented AI-editor slash-command insertion and image-enhancement workflows.',
    problemStatement:
      'Existing project repository documentation describes Slycie as a Chrome extension for slash-command discovery and insertion inside AI prompt editors, whereas portfolio planning briefs reference a browser extension for image enhancement.',
    summary:
      'Browser extension initiative under ASCEDENCY whose public product scope is currently awaiting founder confirmation between documented slash-command insertion and image-enhancement directions.',
    overview: [
      'Slycie is included within the ASCEDENCY portfolio as an early-stage browser extension project prior to public launch.',
      'Because internal project documentation describes slash-command discovery and literal insertion for AI prompt editors while portfolio records reference image enhancement, ASCEDENCY is withholding a single final product claim on this page until founder clarification is confirmed.',
    ],
    capabilities: [],
    focusAreas: [
      'Browser extension architecture',
      'Positioning pending founder confirmation',
    ],
    maturity: {
      established:
        'Recognized as an early pre-incorporation browser extension initiative within ASCEDENCY.',
      inDevelopment:
        'Consolidating repository documentation and portfolio planning scope under founder review.',
      plannedDirection:
        'Publishing a unified product specification and supported browser compatibility matrix once clarified.',
      longTermHorizon:
        'Releasing a focused, privacy-respecting browser utility within ASCEDENCY’s portfolio.',
    },
    pendingDocumentation: [
      'Founder resolution of image-enhancement vs. AI slash-command scope',
      'Confirmed v1 feature list and supported browser targets',
      'Store packaging and verified release documentation',
    ],
    assets: [],
    featuredSpan: 'wide',
    surfaceVariant: 'ivory',
  },
  {
    slug: 'mycie',
    index: '06',
    name: 'Mycie',
    priority: 'supporting',
    status: 'Early Concept',
    stage: 'Pre-Incorporation, Early Concept',
    category: 'Browser Extension',
    launchNote: 'Prompt enhancement concept',
    purpose: 'Browser extension for prompt enhancement.',
    problemStatement:
      'Detailed product problem framing and technical workflow specifications remain under preparation pending founder documentation.',
    summary: 'Browser extension for prompt enhancement.',
    overview: [
      'Mycie is an early-concept browser extension initiative under ASCEDENCY dedicated to prompt enhancement.',
      'Detailed capabilities, supported browsers, and release documentation have not been published.',
    ],
    capabilities: [],
    focusAreas: ['Browser extension', 'Prompt enhancement'],
    maturity: {
      established:
        'Included in the ASCEDENCY pre-incorporation portfolio as an early concept for a prompt-enhancement browser extension.',
      inDevelopment:
        'Early conceptual framing and initial technical scoping prior to active release engineering.',
      plannedDirection:
        'Confirming core prompt-enhancement workflows, browser support targets, and local privacy architecture.',
      longTermHorizon:
        'Providing a dependable, independent prompt-refinement utility.',
    },
    pendingDocumentation: [
      'Confirmed prompt-enhancement workflow and capabilities',
      'Supported browser list and extension packaging details',
      'Interface previews and public documentation links',
    ],
    assets: [],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'roamly',
    index: '07',
    name: 'Roamly',
    priority: 'supporting',
    status: 'Early Concept',
    stage: 'Pre-Incorporation, Early Concept',
    category: 'Web Application',
    launchNote: 'Trip planning & routes concept',
    purpose:
      'Web application for planning trips, discovering places, finding accommodation, and organizing travel routes.',
    problemStatement:
      'Detailed architectural and user-experience specifications remain under preparation pending founder documentation.',
    summary:
      'Web application for planning trips, discovering places, finding accommodation, and organizing travel routes.',
    overview: [
      'Roamly is an early-concept web application initiative under ASCEDENCY centered on planning trips, discovering places, finding accommodation, and organizing travel routes.',
      'It has not launched; architecture, supported regions, and release milestones remain pending.',
    ],
    capabilities: [],
    focusAreas: [
      'Planning trips',
      'Discovering places',
      'Finding accommodation',
      'Organizing travel routes',
    ],
    maturity: {
      established:
        'Defined within ASCEDENCY’s portfolio as an early concept for planning trips, discovering places, finding accommodation, and organizing travel routes.',
      inDevelopment:
        'Conceptual scoping and initial problem framing prior to active engineering.',
      plannedDirection:
        'Establishing validated route-organization and place-discovery workflows before any public beta.',
      longTermHorizon:
        'Developing a calm, dependable travel-planning web application.',
    },
    pendingDocumentation: [
      'Verified technical architecture and mapping data sources',
      'Product scope across accommodation discovery and route organization',
      'Public web application URL and launch schedule',
    ],
    assets: [],
    featuredSpan: 'standard',
    surfaceVariant: 'white',
  },
  {
    slug: 'nearnest',
    index: '08',
    name: 'NearNest',
    priority: 'supporting',
    status: 'Early Concept',
    stage: 'Pre-Incorporation, Early Concept',
    category: 'Web Application',
    launchNote: 'Local borrowing concept',
    purpose:
      'Web application for local borrowing and lending of items within nearby communities or zones.',
    problemStatement:
      'Detailed operational rules, community guidelines, and technical specifications remain under preparation pending founder documentation.',
    summary:
      'Web application for local borrowing and lending of items within nearby communities or zones.',
    overview: [
      'NearNest is an early-concept web application initiative under ASCEDENCY focused on local borrowing and lending of items within nearby communities or zones.',
      'It has not launched; community zone mechanics, safety guidelines, and operational rules are not yet published.',
    ],
    capabilities: [],
    focusAreas: ['Local borrowing and lending', 'Nearby communities or zones'],
    maturity: {
      established:
        'Defined within ASCEDENCY’s portfolio as an early concept for local borrowing and lending of items within nearby communities or zones.',
      inDevelopment:
        'Conceptual scoping and zone-based community model exploration.',
      plannedDirection:
        'Finalizing product specifications, trust boundaries, and local-zone workflows prior to engineering.',
      longTermHorizon:
        'Supporting practical neighborhood resource sharing through dependable web tooling.',
    },
    pendingDocumentation: [
      'Community zone definition and item-listing guidelines',
      'Confirmed safety, privacy, and operational rules',
      'Public web application URL and availability timeline',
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
