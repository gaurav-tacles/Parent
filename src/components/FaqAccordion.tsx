import React, { useState } from 'react';
import type { FaqItem } from '@/data/faq';

interface FaqAccordionProps {
  items: FaqItem[];
}

type CategoryFilter = 'All' | FaqItem['category'];

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items }) => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [items[0]?.id ?? '']: true,
  });

  const categories: CategoryFilter[] = ['All', 'Organization', 'Portfolio', 'Collaboration'];

  const filteredItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-8">
      <div
        role="tablist"
        aria-label="Filter questions by topic"
        className="flex flex-wrap gap-2 border-b border-outline pb-5"
      >
        {categories.map((cat) => {
          const selected = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-sm font-label text-label-md border transition-colors duration-150 ${
                selected
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-elevated text-on-surface-muted border-outline hover:text-on-surface hover:border-outline-strong'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="border-t border-outline">
        {filteredItems.map((item) => {
          const isOpen = Boolean(openIds[item.id]);
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-btn-${item.id}`;

          return (
            <div key={item.id} className="border-b border-outline">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="w-full py-6 flex items-start justify-between gap-6 text-left group"
                >
                  <span className="flex flex-col gap-1.5">
                    <span className="text-label-sm uppercase text-accent-bronze">
                      {item.category}
                    </span>
                    <span className="text-title-lg text-on-surface group-hover:text-ocean-deep transition-colors">
                      {item.question}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className="mt-1 shrink-0 w-7 h-7 inline-flex items-center justify-center border border-outline rounded-sm bg-surface-elevated text-on-surface text-label-md"
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-6 pr-8 max-w-3xl"
              >
                <p className="text-body-md text-on-surface-muted text-pretty">
                  {item.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
