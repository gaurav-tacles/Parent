export type NewsEntryKind =
  | 'Published Announcement'
  | 'Editorial Update'
  | 'Planned Communication';

export interface NewsEntry {
  id: string;
  kind: NewsEntryKind;
  statusLabel: string;
  category: 'Organization' | 'Portfolio';
  title: string;
  summary: string;
  body: string[];
}

/**
 * Verified published external press announcements.
 * Intentionally empty during pre-incorporation so sample/placeholder dates are never represented as historical announcements.
 */
export const publishedAnnouncements: NewsEntry[] = [];

/**
 * Verified pre-incorporation editorial context and planned communication milestones.
 */
export const newsroomRecords: NewsEntry[] = [
  {
    id: 'working-identity-baseline',
    kind: 'Editorial Update',
    statusLabel: 'Current Pre-Incorporation Baseline',
    category: 'Organization',
    title: 'Operating Under the Temporary Working Identity PARENT',
    summary:
      'PARENT serves as the pre-incorporation working name while Founder Patel Gaurav and Co-founder Rana Jayraj develop initial technology initiatives.',
    body: [
      'No permanent corporate name, incorporated holding company, or monitored public press inbox has been finalized at this stage.',
      'This public site documents the organization’s working charter, active initiatives, and pre-release progress transparently without overstated milestones.',
    ],
  },
  {
    id: 'scarous-planned-launch-track',
    kind: 'Planned Communication',
    statusLabel: 'Future Milestone · Not Yet Published',
    category: 'Portfolio',
    title: 'Planned Commercial Release Notice: Scarous',
    summary:
      'Scarous is designated as PARENT’s first planned commercial launch. Formal release notes, technical documentation, and launch timing remain pending.',
    body: [
      'Updates covering Scarous’s commercial availability, user experience, and verified product specifications will be published here once confirmed.',
    ],
  },
  {
    id: 'permanent-identity-formation-notice',
    kind: 'Planned Communication',
    statusLabel: 'Future Milestone · Not Yet Published',
    category: 'Organization',
    title: 'Permanent Organization Identity & Incorporation Notice',
    summary:
      'Formal entity naming, incorporation status, and verified public communication channels will be announced upon completion.',
    body: [
      'Until that milestone is confirmed, all initiatives—Scarous, DevLead Labs, DEBPTH, and RegexVault—remain pre-incorporation projects.',
    ],
  },
];
