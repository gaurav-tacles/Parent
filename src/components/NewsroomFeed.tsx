import React, { useState } from 'react';
import type { NewsDispatch } from '@/data/newsroom';

interface NewsroomFeedProps {
  dispatches: NewsDispatch[];
}

type CategoryFilter = 'All' | NewsDispatch['category'];

export const NewsroomFeed: React.FC<NewsroomFeedProps> = ({ dispatches }) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const categories: CategoryFilter[] = ['All', 'Organization', 'Portfolio'];

  const visible =
    filter === 'All'
      ? dispatches
      : dispatches.filter((d) => d.category === filter);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter dispatches">
          {categories.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-sm font-label text-label-md border transition-colors duration-150 ${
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

        <span className="text-label-sm text-on-surface-muted uppercase">
          {visible.length} {visible.length === 1 ? 'Dispatch' : 'Dispatches'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {visible.map((dispatch) => (
          <article
            key={dispatch.id}
            id={dispatch.id}
            className="bg-surface-elevated border border-outline rounded-sm p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10"
          >
            <div className="md:col-span-3 flex flex-col gap-2 border-b md:border-b-0 md:border-r border-outline pb-4 md:pb-0 md:pr-6">
              <time dateTime={dispatch.date} className="text-label-sm text-on-surface-muted">
                {dispatch.date}
              </time>
              <span className="text-label-sm uppercase text-accent-bronze">
                {dispatch.category}
              </span>
            </div>

            <div className="md:col-span-9 flex flex-col gap-4">
              <h2 className="text-headline-md text-on-surface text-balance">
                {dispatch.title}
              </h2>
              <p className="text-body-lg text-on-surface text-pretty">
                {dispatch.summary}
              </p>
              <div className="flex flex-col gap-3 pt-2 border-t border-outline">
                {dispatch.body.map((paragraph, idx) => (
                  <p key={idx} className="text-body-md text-on-surface-muted text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
