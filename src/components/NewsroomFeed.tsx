import React, { useState } from 'react';
import type { NewsEntry, NewsEntryKind } from '@/data/newsroom';

interface NewsroomFeedProps {
  published: NewsEntry[];
  records: NewsEntry[];
}

type CategoryFilter = 'All' | NewsEntry['category'];
type KindFilter = 'All' | NewsEntryKind;

export const NewsroomFeed: React.FC<NewsroomFeedProps> = ({ published, records }) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [kindFilter, setKindFilter] = useState<KindFilter>('All');

  const categories: CategoryFilter[] = ['All', 'Organization', 'Portfolio'];
  const kinds: KindFilter[] = ['All', 'Editorial Update', 'Planned Communication'];

  const visibleRecords = records.filter((entry) => {
    const matchesCat = categoryFilter === 'All' || entry.category === categoryFilter;
    const matchesKind = kindFilter === 'All' || entry.kind === kindFilter;
    return matchesCat && matchesKind;
  });

  return (
    <div className="flex flex-col gap-14">
      {/* Section A: Verified Published Announcements (Honest Pre-Incorporation Empty State) */}
      <section aria-labelledby="published-announcements-heading" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-outline pb-4">
          <div>
            <span className="text-label-sm uppercase text-accent-bronze block mb-1">
              Official Press Record
            </span>
            <h2 id="published-announcements-heading" className="text-headline-md text-on-surface">
              Published announcements
            </h2>
          </div>
          <span className="text-label-sm uppercase text-on-surface-muted">
            {published.length} Published
          </span>
        </div>

        {published.length === 0 ? (
          <div className="bg-surface-elevated border border-outline rounded-sm p-7 sm:p-9 flex flex-col gap-3">
            <span className="text-label-sm uppercase text-ocean-deep">
              Pre-Incorporation Status
            </span>
            <p className="text-body-lg text-on-surface text-pretty max-w-3xl">
              No formal external press announcements have been published yet.
            </p>
            <p className="text-body-md text-on-surface-muted text-pretty max-w-3xl">
              PARENT is at an early, pre-incorporation stage and intentionally withholds dated press releases until formal milestones—such as entity incorporation, permanent naming, or Scarous’s commercial release—are confirmed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {published.map((item) => (
              <article
                key={item.id}
                className="bg-surface-elevated border border-outline rounded-sm p-6 sm:p-9"
              >
                <h3 className="text-headline-sm text-on-surface">{item.title}</h3>
                <p className="text-body-md text-on-surface-muted mt-2">{item.summary}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section B: Editorial Updates & Planned Communications */}
      <section aria-labelledby="editorial-record-heading" className="flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-outline pb-5">
          <div>
            <span className="text-label-sm uppercase text-ocean-deep block mb-1">
              Context &amp; Upcoming Milestones
            </span>
            <h2 id="editorial-record-heading" className="text-headline-md text-on-surface">
              Editorial baseline &amp; planned communications
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
              {categories.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(cat)}
                    className={`min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-label-md border transition-colors duration-150 ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-elevated text-on-surface-muted border-outline hover:text-on-surface hover:border-outline-strong'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by entry type">
              {kinds.map((k) => {
                const active = kindFilter === k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setKindFilter(k)}
                    className={`min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-label-md border transition-colors duration-150 ${
                      active
                        ? 'bg-ocean-deep text-on-primary border-ocean-deep'
                        : 'bg-surface-elevated text-on-surface-muted border-outline hover:text-on-surface hover:border-outline-strong'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {visibleRecords.length} of {records.length} editorial and planned entries
        </p>

        {visibleRecords.length === 0 ? (
          <div className="bg-surface-elevated border border-outline rounded-sm p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-body-md text-on-surface-muted">
              No records match the selected topic and entry type combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setKindFilter('All');
              }}
              className="min-h-11 sm:min-h-0 px-4 py-2 bg-surface border border-outline-strong rounded-sm font-label text-label-md text-on-surface hover:bg-surface-tinted transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {visibleRecords.map((entry) => (
              <article
                key={entry.id}
                id={entry.id}
                className="bg-surface-elevated border border-outline rounded-sm p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8"
              >
                <div className="md:col-span-4 flex flex-col gap-2 border-b md:border-b-0 md:border-r border-outline pb-4 md:pb-0 md:pr-6">
                  <span className="text-label-sm uppercase text-accent-bronze">{entry.kind}</span>
                  <span className="text-label-sm text-on-surface-muted">{entry.statusLabel}</span>
                  <span className="text-label-sm uppercase text-ocean-deep mt-1">
                    {entry.category}
                  </span>
                </div>

                <div className="md:col-span-8 flex flex-col gap-3">
                  <h3 className="text-headline-sm text-on-surface text-balance">{entry.title}</h3>
                  <p className="text-body-lg text-on-surface text-pretty">{entry.summary}</p>
                  <div className="flex flex-col gap-2.5 pt-2 border-t border-outline">
                    {entry.body.map((paragraph, idx) => (
                      <p key={idx} className="text-body-md text-on-surface-muted text-pretty">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
