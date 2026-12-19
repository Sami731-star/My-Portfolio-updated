import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Project } from '../data/projects';
import { resolveProjectImage } from '../utils/projectImages';
import { ArrowUpRight, ArrowRight, Code2 } from 'lucide-react';

interface SelectedWorksSectionProps {
  onSelectProject: (project: Project) => void;
  onViewAllWork: () => void;
}

export const SelectedWorksSection: React.FC<SelectedWorksSectionProps> = ({
  onSelectProject,
  onViewAllWork,
}) => {
  const { projects } = usePortfolio();
  const featured = projects.slice(0, 4);

  return (
    <section id="selected-work" className="py-16 sm:py-24 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div className="space-y-2">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
              01. Selected Works
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Engineered systems &amp;{' '}
              <span className="font-editorial italic font-medium text-blue-600 dark:text-blue-400">
                case studies
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewAllWork}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <span>View All Projects ({projects.length})</span>
            <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </button>
        </div>

        {/* 2-Column Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-8">
          {featured.map((project, idx) => {
            const imgSrc = resolveProjectImage(project.image);
            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="group rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-200/50 dark:hover:shadow-black/50 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Aspect-Video Preview Container */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200/80 dark:border-zinc-800">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={project.title}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400">
                        <Code2 className="w-9 h-9" />
                        <span className="text-xs font-medium">{project.title}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Copy with Unboxed Metadata */}
                  <div className="p-6 sm:p-7 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.year || '2025'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.status}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="w-5 h-5 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                    </div>

                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {project.tagline || project.description}
                    </p>
                  </div>
                </div>

                {/* Clean Unboxed Stack Line + Case Study Trigger */}
                <div className="px-6 sm:px-7 pb-6 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-zinc-500 dark:text-zinc-400 font-mono truncate">
                    {(project.technologies || []).slice(0, 3).map((tech, tIdx) => (
                      <React.Fragment key={tech}>
                        <span>{tech}</span>
                        {tIdx < Math.min(3, (project.technologies || []).length) - 1 && (
                          <span aria-hidden="true">·</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 whitespace-nowrap shrink-0">
                    Case Study
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
