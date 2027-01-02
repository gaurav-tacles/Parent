import React, { useState } from 'react';
import {
  newsCategories,
  type NewsCategory,
  type NewsEntry,
} from '@/data/newsroom';

interface NewsroomFeedProps {
  entries: NewsEntry[];
  publishedCount: number;
  contactEmail: string | null;
}

type CategoryFilter = 'All' | NewsCategory;

export const NewsroomFeed: React.FC<NewsroomFeedProps> = ({
  entries,
  publishedCount,
  contactEmail,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');

  const featuredEntry = entries.find((item) => item.featured) ?? entries[0];
  const secondaryEntries = entries.filter((item) => item.id !== featuredEntry?.id);

  const visibleList =
    selectedCategory === 'All'
      ? secondaryEntries
      : secondaryEntries.filter((item) => item.category === selectedCategory);

  const filterOptions: CategoryFilter[] = ['All', ...newsCategories];

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      {/* B. Featured Lead Story */}
      {featuredEntry && (
        <section aria-labelledby="featured-dispatch-heading" className="flex flex-col gap-6">
          <div className="border-b border-outline pb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="featured-dispatch-heading"
              className="text-headline-md text-on-surface"
            >
              Featured Dispatch
            </h2>
            <span className="text-label-sm uppercase text-accent-bronze">
              {featuredEntry.dateOrStatus}
            </span>
          </div>

          <article className="bg-surface-elevated border border-outline rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 card-hover-lift">
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-label-sm">
                  <span className="uppercase text-ocean-deep">{featuredEntry.category}</span>
                  <span className="text-on-surface-muted">{featuredEntry.readingTime}</span>
                </div>

                <h3 className="text-display-lg text-on-surface text-balance">
                  <a
                    href={`/newsroom/${featuredEntry.slug}`}
                    className="hover:text-ocean-deep transition-colors"
                  >
                    {featuredEntry.title}
                  </a>
                </h3>

                <p className="text-body-lg text-on-surface-muted text-pretty max-w-2xl leading-relaxed">
                  {featuredEntry.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-outline flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`/newsroom/${featuredEntry.slug}`}
                  className="btn-square-fill inline-flex items-center justify-center px-6 py-3 bg-primary text-on-primary border border-primary rounded-sm font-label text-label-md"
                >
                  <span>Read Full Dispatch</span>
                </a>
                {featuredEntry.relatedPath && (
                  <a
                    href={featuredEntry.relatedPath.href}
                    className="pen-underline font-label text-label-md text-on-surface hover:text-ocean-deep transition-colors"
                  >
                    {featuredEntry.relatedPath.label}
                  </a>
                )}
              </div>
            </div>

            {/* Restrained typographic release graphic panel (authentic metadata, zero stock art) */}
            <div className="lg:col-span-5 bg-footer-surface text-on-footer p-7 sm:p-10 flex flex-col justify-between gap-8 border-t lg:border-t-0 lg:border-l border-outline">
              <div className="flex flex-col gap-2">
                <span className="text-label-sm uppercase text-accent">
                  Announced Target Launch Date
                </span>
                <p className="font-display text-3xl sm:text-4xl font-bold text-on-footer">
                  11 January 2027
                </p>
                <p className="text-body-sm text-on-footer-muted text-pretty max-w-xs">
                  Target commercial launch date for Scarous AI; engineering, privacy, auditing, and legal readiness sign-offs remain in progress.
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-4 pt-6 border-t border-on-footer-muted/20">
                <div className="flex flex-col gap-1">
                  <dt className="text-label-sm uppercase text-on-footer-muted">Focus</dt>
                  <dd className="text-body-sm text-on-footer font-medium">Digital Infrastructure</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-label-sm uppercase text-on-footer-muted">Timezone</dt>
                  <dd className="text-body-sm text-on-footer font-medium">Asia/Kolkata (IST)</dd>
                </div>
              </dl>
            </div>
          </article>
        </section>
      )}

      {/* C & D. Editorial Updates & Categorized Briefings */}
      <section aria-labelledby="latest-updates-heading" className="flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-outline pb-5">
          <div className="flex flex-col gap-1.5">
            <h2 id="latest-updates-heading" className="text-headline-md text-on-surface">
              Latest updates &amp; perspectives
            </h2>
            <p className="text-body-sm text-on-surface-muted max-w-xl">
              Product development briefings, technical notes, and organizational perspectives.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter dispatches by category">
            {filterOptions.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-11 sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-label-md border transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-elevated text-on-surface-muted border-outline hover:text-on-surface hover:border-outline-strong'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {visibleList.length} editorial entries in {selectedCategory}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {visibleList.map((entry) => (
            <article
              key={entry.id}
              id={entry.id}
              className="bg-surface-elevated border border-outline rounded-sm p-7 sm:p-8 flex flex-col justify-between gap-6 card-hover-lift"
            >
              <div className="flex flex-col gap-3.5">
                <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline">
                  <span className="text-label-sm uppercase text-ocean-deep">
                    {entry.category}
                  </span>
                  <span className="text-label-sm text-accent-bronze">{entry.dateOrStatus}</span>
                </header>

                <h3 className="text-headline-sm text-on-surface text-balance">
                  <a
                    href={`/newsroom/${entry.slug}`}
                    className="hover:text-ocean-deep transition-colors"
                  >
                    {entry.title}
                  </a>
                </h3>

                <p className="text-body-md text-on-surface-muted text-pretty leading-relaxed">
                  {entry.summary}
                </p>
              </div>

              <footer className="pt-4 border-t border-outline flex items-center justify-between gap-4">
                <a
                  href={`/newsroom/${entry.slug}`}
                  className="pen-underline font-label text-label-md text-on-surface hover:text-ocean-deep transition-colors"
                >
                  Read Briefing
                </a>
                <span className="text-label-sm text-on-surface-muted">{entry.readingTime}</span>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* F. Honest Press Record & Pre-Incorporation Clarification */}
      <section
        aria-labelledby="press-disclosure-heading"
        className="border-t border-outline pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-5 flex flex-col gap-2">
          <h2 id="press-disclosure-heading" className="text-title-lg text-on-surface">
            External Press &amp; Archive Status
          </h2>
          <span className="text-label-sm uppercase text-on-surface-muted">
            {publishedCount} Dated Historical Press Releases
          </span>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
          <p className="text-body-md text-on-surface-muted text-pretty max-w-prose">
            ASCEDENCY has not issued historical third-party press releases or external financing announcements. Dispatches above reflect milestone announcements—including Scarous AI’s target 11 January 2027 launch date (with pre-release readiness checks still underway)—and direct engineering perspectives.
          </p>
          {contactEmail && (
            <p className="text-body-sm text-on-surface-muted text-pretty max-w-prose">
              Editorial or media inquiries may be sent directly to{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="text-on-surface underline decoration-outline-strong underline-offset-4 hover:decoration-accent"
              >
                {contactEmail}
              </a>
              .
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
