import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { CompanyLogo } from '../components/CompanyLogo';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';

export const WorkExperienceSection: React.FC = () => {
  const { workExperiences } = usePortfolio();
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const { elementRef, isIntersecting } = useIntersectionObserver<HTMLElement>({
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  });

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="experience"
      ref={elementRef}
      className="py-16 sm:py-20 px-4 sm:px-6 relative z-10 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
              03. Career Roles
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Work Experience
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            {workExperiences.length} roles · Expand any role for key responsibilities
          </p>
        </div>

        {/* Clean Hairline Ledger */}
        <div
          className={`rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 divide-y divide-zinc-200/80 dark:divide-zinc-800 overflow-hidden transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {workExperiences.map((item) => {
            const isExpanded = !!expandedCards[item.id];
            const hasDetails =
              item.responsibilities.length > 0 || !!(item.skills && item.skills.length > 0);

            return (
              <div key={item.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <CompanyLogo company={item.company} logoUrl={item.logoUrl} size="sm" />
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-white tracking-tight">
                        {item.role}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {item.company}
                        </span>
                        {item.department && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.department}</span>
                          </>
                        )}
                        {item.status && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.status}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 md:justify-end">
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {item.period}
                      {item.location ? ` · ${item.location}` : ''}
                    </div>

                    {hasDetails && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer shrink-0"
                      >
                        {isExpanded ? (
                          <>
                            <span>See less</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            <span>See more ({item.responsibilities.length})</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-4">
                    {item.responsibilities.length > 0 && (
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                        {item.responsibilities.map((resp, i) => (
                          <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                            <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.skills && item.skills.length > 0 && (
                      <div className="pt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        <span className="text-zinc-400 dark:text-zinc-500">Focus:</span>
                        {item.skills.map((skill, sIdx) => (
                          <React.Fragment key={skill}>
                            <span>{skill}</span>
                            {sIdx < item.skills!.length - 1 && <span aria-hidden="true">·</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
