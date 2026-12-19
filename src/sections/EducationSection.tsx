import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { CompanyLogo } from '../components/CompanyLogo';
import { EducationItem } from '../data/education';

export const EducationSection: React.FC = () => {
  const { educations } = usePortfolio();
  const { elementRef, isIntersecting } = useIntersectionObserver<HTMLElement>({
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  });

  const getDegreeTag = (item: EducationItem) => {
    const deg = (item.degree || '').toLowerCase();
    const lvl = (item.level || '').toLowerCase();
    if (deg.includes('b.sc') || deg.includes('bsc') || deg.includes('bachelor') || lvl === 'university')
      return 'B.Sc.';
    if (deg.includes('hsc') || deg.includes('higher secondary') || lvl === 'college') return 'HSC';
    if (deg.includes('ssc') || deg.includes('secondary school') || lvl === 'school') return 'SSC';
    if (deg.includes('m.sc') || deg.includes('master')) return 'M.Sc.';
    return item.level || 'Degree';
  };

  return (
    <section
      id="education"
      ref={elementRef}
      className="py-14 sm:py-16 px-4 sm:px-6 relative z-10"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div
          className={`space-y-1.5 transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
            04. Academic Background
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Education
          </h2>
        </div>

        <div
          className={`rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 divide-y divide-zinc-200/80 dark:divide-zinc-800 overflow-hidden transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {educations.map((item) => (
            <div
              key={item.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex-shrink-0">
                  <CompanyLogo company={item.institution} logoUrl={item.logoUrl} size="md" />
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                      {getDegreeTag(item)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.status}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-white tracking-tight">
                    {item.institution}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    {item.degree}
                  </p>
                </div>
              </div>

              <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0 sm:text-right">
                <div>{item.period}</div>
                {item.location && <div className="text-zinc-400 dark:text-zinc-500">{item.location}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
