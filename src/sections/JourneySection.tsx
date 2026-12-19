import React, { useState } from 'react';
import { journeyTimeline } from '../data/journey';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

const INITIAL_MILESTONES = 4;

export const JourneySection: React.FC = () => {
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);

  const { elementRef, isIntersecting } = useIntersectionObserver<HTMLElement>({
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  });

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const visibleItems = showAll ? journeyTimeline : journeyTimeline.slice(0, INITIAL_MILESTONES);
  const remainingCount = Math.max(0, journeyTimeline.length - INITIAL_MILESTONES);

  return (
    <section id="journey" ref={elementRef} className="py-12 sm:py-16 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-zinc-200 dark:border-zinc-800 transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-1">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
              05. Milestones
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Engineering Journey
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Progression across software builds and academics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleItems.map((item) => {
            const isExpanded = !!expandedCards[item.id];
            const hasMore =
              (item.details && item.details.length > 0) ||
              (item.keyTechnologies && item.keyTechnologies.length > 0);

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                      <span>{item.period}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.organization || item.category}</span>
                    </div>
                    <h3 className="text-base font-bold text-zinc-950 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <p
                  className={`text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {item.summary}
                </p>

                {isExpanded && (
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                    {item.details && item.details.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                        {item.details.map((detail, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.keyTechnologies && item.keyTechnologies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        {item.keyTechnologies.map((tech, tIdx) => (
                          <React.Fragment key={tech}>
                            <span>{tech}</span>
                            {tIdx < item.keyTechnologies!.length - 1 && <span aria-hidden="true">·</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {hasMore && (
                  <button
                    type="button"
                    onClick={() => toggleCard(item.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <span>See less</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        <span>See more</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {remainingCount > 0 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-white dark:bg-[#111114] hover:border-zinc-400 dark:hover:border-zinc-600 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
            >
              {showAll ? (
                <>
                  <span>Show fewer milestones</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Show all milestones (+{remainingCount} more)</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
