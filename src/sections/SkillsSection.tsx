import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';

export const SkillsSection: React.FC = () => {
  const { personal, skills } = usePortfolio();
  const { elementRef, isIntersecting } = useIntersectionObserver<HTMLElement>({
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
  });

  return (
    <section
      id="skills"
      ref={elementRef}
      className="py-16 sm:py-24 px-4 sm:px-6 relative z-10 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start transition-all duration-700 ease-out ${
            isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Left Column (5 cols): Editorial About Narrative */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
                02. About &amp; Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
                Engineering clarity from{' '}
                <span className="font-editorial italic font-medium text-blue-600 dark:text-blue-400">
                  first principles.
                </span>
              </h2>
            </div>

            <div className="space-y-3.5 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {personal.extendedBio.slice(0, 2).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {personal.currentlyLearning && personal.currentlyLearning.length > 0 && (
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  Currently Exploring
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {personal.currentlyLearning.map((item, idx) => (
                    <React.Fragment key={item}>
                      <span>{item}</span>
                      {idx < personal.currentlyLearning.length - 1 && (
                        <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (7 cols): Clean Hairline Tech Matrix */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {skills.map((category) => (
              <div
                key={category.id}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                    {category.title}
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 tabular-nums">
                    {String(category.skills.length).padStart(2, '0')}
                  </span>
                </div>

                {category.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {category.description}
                  </p>
                )}

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap gap-x-3 gap-y-1.5 text-xs sm:text-[13px] font-medium text-zinc-800 dark:text-zinc-200">
                  {category.skills.map((skillName, sIdx) => (
                    <React.Fragment key={skillName}>
                      <span>{skillName}</span>
                      {sIdx < category.skills.length - 1 && (
                        <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                          /
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
