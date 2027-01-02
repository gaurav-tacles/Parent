export type NewsCategory =
  | 'Organization'
  | 'Product Development'
  | 'Technology'
  | 'Research and Perspectives';

export type NewsEntryKind =
  | 'Upcoming Launch Dispatch'
  | 'Development Briefing'
  | 'Research Note'
  | 'Editorial Perspective';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface NewsEntry {
  id: string;
  slug: string;
  featured?: boolean;
  publishedDate?: string;
  kind: NewsEntryKind;
  category: NewsCategory;
  dateOrStatus: string;
  readingTime: string;
  title: string;
  summary: string;
  sections: ArticleSection[];
  relatedPath?: { label: string; href: string };
}

export const newsCategories: NewsCategory[] = [
  'Organization',
  'Product Development',
  'Technology',
  'Research and Perspectives',
];

/**
 * Verified formal external press releases.
 * Preserved explicitly empty while pre-incorporation so unconfirmed release dates are never fabricated.
 */
export const publishedPressReleasesCount = 0;

/**
 * Verified editorial dispatches, product development updates, and organizational perspectives.
 */
export const newsroomEntries: NewsEntry[] = [
  {
    id: 'scarous-ai-launch-11-january-2027',
    slug: 'scarous-ai-launch-11-january-2027',
    featured: true,
    kind: 'Upcoming Launch Dispatch',
    category: 'Product Development',
    dateOrStatus: 'Target Launch Date: 11 January 2027',
    readingTime: '3 min read',
    title: 'Scarous AI Targeted for Commercial Launch on 11 January 2027',
    summary:
      'Scarous AI is designated as ASCEDENCY’s planned first commercial release targeting 11 January 2027, while pre-release engineering, privacy, auditing, and legal readiness sign-offs remain in progress.',
    sections: [
      {
        heading: 'Why Scarous AI Leads the Portfolio',
        paragraphs: [
          'Rather than launching multiple initiatives prematurely, ASCEDENCY is concentrating primary commercial readiness on Scarous AI. Focusing on resilient digital systems and foundational product architecture allows engineering quality, predictable behavior, and structural clarity to serve as the benchmark for everything that follows.',
          'Software infrastructure frequently degrades when early versions optimize only for speed over maintainability. Scarous AI approaches system design from first principles so core architecture stays dependable as complexity grows.',
        ],
      },
      {
        heading: 'Pre-Release Engineering & Readiness Scope',
        paragraphs: [
          'Work leading up to the 11 January 2027 target launch date remains in active pre-release development centered on architectural integrity and predictable failure handling. Required launch-readiness checks—including finalized product capabilities, privacy-first technical documentation, auditing scope, and formal legal reviews—are still underway and not yet completed.',
          'ASCEDENCY separates a scheduled target date from completed release readiness. Confirmed technical specifications, interface previews, and finalized launch documentation will be published on the Scarous AI product page only after verification and founder approval.',
        ],
      },
      {
        heading: 'Countdown Calibration & Release Timing',
        paragraphs: [
          'The announced target launch date is 11 January 2027. Public date-based countdown displays calibrate to the beginning of 11 January 2027 in India Standard Time (Asia/Kolkata) because a specific release hour has not yet been announced.',
          'Updates on launch availability and direct access links will appear both on the Scarous AI product page and inside this Newsroom.',
        ],
      },
    ],
    relatedPath: {
      label: 'Visit Scarous AI Product Page',
      href: '/products/scarous',
    },
  },
  {
    id: 'why-ascedency-starts-in-software',
    slug: 'why-ascedency-starts-in-software',
    kind: 'Editorial Perspective',
    category: 'Organization',
    dateOrStatus: 'Organizational Charter',
    readingTime: '4 min read',
    title: 'Why ASCEDENCY Begins in Software Before Expanding Across Industries',
    summary:
      'Software and foundational technology let a lean founding team prove engineering rigor and practical value before assuming broader organizational complexity or entering new sectors.',
    sections: [
      {
        heading: 'A Deliberate Starting Point',
        paragraphs: [
          'Founded by Patel Gaurav with co-founder Rana Jayraj, ASCEDENCY is designed as a parent organization capable of originating and stewarding independent ventures over a multi-decade horizon.',
          'Software provides the highest-leverage testing ground for that model. Core engineering work demands relatively low physical overhead while exposing immediately whether a system solves an authentic problem cleanly.',
        ],
      },
      {
        heading: 'Discipline Before Organizational Scale',
        paragraphs: [
          'Early-stage groups often build formal bureaucracy, inflated titles, or unfocused portfolios long before their products earn trust. ASCEDENCY maintains direct founder accountability during its pre-incorporation stage, preferring deliberate technical progress over premature optics.',
          'Each initiative starts with explicit ownership and clear stage classification—never blurring exploratory concepts with commercial commitments.',
        ],
      },
      {
        heading: 'Preparing for Additional Industries',
        paragraphs: [
          'While technology and software represent today’s initial foundation, long-term ambition extends to additional industries where patient capital allocation, sound engineering, and clear operational governance create lasting utility.',
        ],
      },
    ],
    relatedPath: {
      label: 'Read About ASCEDENCY',
      href: '/about',
    },
  },
  {
    id: 'engineering-discipline-devlead-and-regexvault',
    slug: 'engineering-discipline-devlead-and-regexvault',
    kind: 'Development Briefing',
    category: 'Technology',
    dateOrStatus: 'Active Development',
    readingTime: '3 min read',
    title: 'Advancing Practical Developer Workflows Across DevLead Labs and RegexVault',
    summary:
      'How two applied software initiatives inside ASCEDENCY target recurring engineering friction—helping teams clarify architectural decisions and replace fragile string utilities with verifiable primitives.',
    sections: [
      {
        heading: 'Clarity Over Heavy Process in DevLead Labs',
        paragraphs: [
          'Engineering teams frequently lose context across fragmented trackers and heavyweight tooling that obscure why architectural decisions were made. DevLead Labs explores focused workflow tools centered on decision rationale, delivery consistency, and practical technical coordination.',
        ],
      },
      {
        heading: 'Verifiable Text Primitives in RegexVault',
        paragraphs: [
          'Production failures routinely stem from copied, unverified regular expressions whose edge-case assumptions are undocumented. RegexVault treats everyday text matching with institutional rigor—pairing structured pattern libraries with readable assumptions and validation boundaries.',
        ],
      },
      {
        heading: 'Shared Engineering Standards',
        paragraphs: [
          'Together, DevLead Labs and RegexVault cultivate reusable engineering habits that strengthen code reliability and technical documentation across the wider ASCEDENCY portfolio.',
        ],
      },
    ],
    relatedPath: {
      label: 'Explore Technology Initiatives',
      href: '/products/devlead-labs',
    },
  },
  {
    id: 'calm-information-architecture-in-debpth',
    slug: 'calm-information-architecture-in-debpth',
    kind: 'Research Note',
    category: 'Research and Perspectives',
    dateOrStatus: 'Active Research',
    readingTime: '3 min read',
    title: 'Structured Knowledge Synthesis and Calm Reading Environments in DEBPTH',
    summary:
      'Why dense technical domains lose clarity inside high-noise software interfaces, and how DEBPTH investigates three-layer synthesis models for sustained analysis.',
    sections: [
      {
        heading: 'Diagnosing Surface Fragmentation',
        paragraphs: [
          'Modern digital tools excel at real-time notification streams while serving sustained deep inquiry poorly. Complex domains require explicit relationship structures, stable context, and typography designed for careful reading.',
        ],
      },
      {
        heading: 'Three-Layer Conceptual Architecture',
        paragraphs: [
          'DEBPTH structures exploration across three layers: raw technical specifications and primary sources at the base, explicit knowledge synthesis linking related concepts in the middle, and restrained, calm inquiry surfaces at the top.',
        ],
      },
    ],
    relatedPath: {
      label: 'Examine DEBPTH Architecture',
      href: '/products/debpth',
    },
  },
  {
    id: 'portfolio-maturity-and-early-concepts',
    slug: 'portfolio-maturity-and-early-concepts',
    kind: 'Editorial Perspective',
    category: 'Product Development',
    dateOrStatus: 'Portfolio Governance',
    readingTime: '3 min read',
    title: 'Separating Active Pre-Release Systems From Early Product Concepts',
    summary:
      'A transparent guide to how ASCEDENCY labels development stages across all eight initiatives—distinguishing planned 2027 target launch plans from scoping and conceptual work.',
    sections: [
      {
        heading: 'Stage Integrity Across Eight Initiatives',
        paragraphs: [
          'Scarous AI carries an announced target launch date of 11 January 2027 (with pre-release engineering, privacy, auditing, and legal sign-offs still underway) and receives primary engineering focus. DevLead Labs, DEBPTH, and RegexVault progress as active engineering, research, and utility initiatives.',
          'Broader product explorations—Slycie (browser extension awaiting final public scope confirmation), Mycie (prompt enhancement extension concept), Roamly (trip-planning web application concept), and NearNest (local community borrowing concept)—are explicitly identified as early concepts or scoping tracks rather than launched products.',
        ],
      },
      {
        heading: 'Credibility Through Restraint',
        paragraphs: [
          'Separating active development from conceptual work protects clarity for prospective collaborators and users alike. Capabilities appear in public documentation only when built or formally confirmed.',
        ],
      },
    ],
    relatedPath: {
      label: 'View All Portfolio Initiatives',
      href: '/products',
    },
  },
];

export function getNewsArticleHref(slug: string): string {
  return `/newsroom/${slug}`;
}

export function getNewsArticleBySlug(slug: string): NewsEntry {
  const found = newsroomEntries.find((entry) => entry.slug === slug);
  if (!found) {
    throw new Error(`Unknown newsroom article slug: ${slug}`);
  }
  return found;
}
