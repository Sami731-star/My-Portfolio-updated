import React from 'react';
import { achievementsData } from '../data/achievements';
import { CheckCircle2 } from 'lucide-react';

export const AchievementsSection: React.FC = () => {
  return (
    <section id="achievements" className="py-16 sm:py-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6 space-y-1.5">
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
            07. Problem Solving &amp; Milestones
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Achievements &amp; Competitive Foundations
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
            Algorithmic problem-solving milestones, university engineering deliverables, and continuous technical growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievementsData.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-zinc-500 dark:text-zinc-400 truncate">
                    {item.category}
                  </span>
                  <span className="text-blue-600 dark:text-blue-400 font-medium shrink-0">
                    {item.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.description}
                </p>

                {item.items && item.items.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-300">
                    {item.items.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {item.placeholderNote && (
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[11px] font-mono text-zinc-500">
                  {item.placeholderNote}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
