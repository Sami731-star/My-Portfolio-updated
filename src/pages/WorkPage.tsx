import React, { useState, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Project } from '../data/projects';
import { resolveProjectImage } from '../utils/projectImages';
import {
  ArrowLeft,
  ArrowUpRight,
  Github,
  ExternalLink,
  Search,
  Layers,
  Code2,
  Mail,
} from 'lucide-react';

interface WorkPageProps {
  onBackHome: () => void;
  onOpenInquiry: () => void;
  onSelectProject: (project: Project) => void;
}

type CategoryFilter = 'all' | 'completed' | 'active' | 'ai' | 'web';

export const WorkPage: React.FC<WorkPageProps> = ({
  onBackHome,
  onOpenInquiry,
  onSelectProject,
}) => {
  const { projects } = usePortfolio();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const stats = useMemo(() => {
    const completed = projects.filter((p) => p.status === 'Completed').length;
    const techSet = new Set(projects.flatMap((p) => p.technologies || []));
    return {
      total: projects.length,
      completed,
      techCount: techSet.size,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        (project.technologies || []).some((t) => t.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (filter === 'completed') return project.status === 'Completed';
      if (filter === 'active') return project.status !== 'Completed';
      if (filter === 'ai') {
        const text = `${project.title} ${project.tagline} ${(project.technologies || []).join(' ')}`.toLowerCase();
        return (
          text.includes('ai') ||
          text.includes('machine learning') ||
          text.includes('computer vision') ||
          text.includes('gemini')
        );
      }
      if (filter === 'web') {
        const text = `${project.title} ${(project.technologies || []).join(' ')}`.toLowerCase();
        return (
          text.includes('php') ||
          text.includes('mysql') ||
          text.includes('react') ||
          text.includes('node')
        );
      }
      return true;
    });
  }, [projects, searchQuery, filter]);

  const filterTabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: `All (${projects.length})` },
    { id: 'web', label: 'Web & Systems' },
    { id: 'ai', label: 'AI & Vision' },
    { id: 'completed', label: 'Completed' },
    { id: 'active', label: 'In Development' },
  ];

  return (
    <div className="pt-24 sm:pt-28 pb-24 px-5 sm:px-8 relative z-10 min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/75 hover:bg-[var(--surface)] text-xs sm:text-sm font-semibold transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </button>

          <div className="inline-flex items-center gap-2 text-xs font-mono opacity-65">
            <span>Home</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold opacity-100">Work Archive</span>
          </div>
        </div>

        {/* Page Header */}
        <div className="pb-8 border-b border-[var(--line)] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-[0.18em] opacity-55">
                Engineering Archive
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-balance">
                All Projects &amp; builds
              </h1>
              <p className="text-sm sm:text-base opacity-72 leading-relaxed">
                Full-stack web applications, normalized relational database portals, and applied AI
                systems engineered for practical reliability.
              </p>
            </div>

            <div className="flex items-center gap-8 shrink-0">
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums">
                  {String(stats.total).padStart(2, '0')}
                </div>
                <div className="text-xs opacity-60">Projects</div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums">
                  {String(stats.completed).padStart(2, '0')}
                </div>
                <div className="text-xs opacity-60">Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums">
                  {stats.techCount}+
                </div>
                <div className="text-xs opacity-60">Technologies</div>
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full border border-[var(--line)] bg-[var(--surface)]/75">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] shadow-xs'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 opacity-45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search project or stack..."
                className="w-full pl-9 pr-4 py-2 rounded-full border border-[var(--line)] bg-[var(--story-bg)] text-xs sm:text-sm text-[var(--foreground)] placeholder:opacity-45 focus:outline-none focus:border-[var(--foreground)]"
              />
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-12 rounded-[1.5rem] border border-[var(--line)] bg-[var(--story-bg)] text-center space-y-3">
            <Layers className="w-9 h-9 opacity-45 mx-auto" />
            <h3 className="text-lg font-bold">No matching projects found</h3>
            <p className="text-sm opacity-65">
              Try clearing your search or selecting another filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilter('all');
              }}
              className="mt-2 px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{
                background: 'var(--btn-bg)',
                color: 'var(--btn-fg)',
              }}
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredProjects.map((project, idx) => {
              const resolvedImg = resolveProjectImage(project.image);
              return (
                <article
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[var(--line)] bg-[var(--story-bg)] hover:border-[var(--foreground)]/35 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-2)] border-b border-[var(--line)]">
                      {resolvedImg ? (
                        <img
                          src={resolvedImg}
                          alt={project.title}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-50">
                          <Code2 className="w-9 h-9" />
                          <span className="text-xs font-medium">{project.title}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-mono opacity-60 tabular-nums">
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year || '2025'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.status}</span>
                      </div>

                      <h2 className="text-lg sm:text-xl font-bold flex items-start justify-between gap-2 group-hover:underline">
                        <span>{project.title}</span>
                        <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 shrink-0 mt-1 transition-opacity" />
                      </h2>

                      <p className="text-xs sm:text-sm opacity-75 leading-relaxed line-clamp-3">
                        {project.tagline || project.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[var(--line)] space-y-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono opacity-65">
                      {(project.technologies || []).slice(0, 4).map((tech, tIdx) => (
                        <React.Fragment key={tech}>
                          <span>{tech}</span>
                          {tIdx < Math.min(4, (project.technologies || []).length) - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(project);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                        style={{
                          background: 'var(--btn-bg)',
                          color: 'var(--btn-fg)',
                        }}
                      >
                        <span>Case Study</span>
                      </button>

                      {project.githubUrl && project.githubUrl !== '#' && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full border border-[var(--line)] hover:bg-[var(--surface)] font-medium transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>Code</span>
                        </a>
                      )}

                      {project.liveDemoUrl && project.liveDemoUrl !== '#' && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full border border-[var(--line)] hover:bg-[var(--surface)] font-medium transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Collaboration CTA */}
        <div className="p-6 sm:p-8 rounded-[1.5rem] border border-[var(--line)] bg-[var(--story-bg)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold">
              Have a project idea or role in mind?
            </h3>
            <p className="text-xs sm:text-sm opacity-70">
              Let&apos;s build something practical together. Reach out anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-transform hover:scale-[1.02] cursor-pointer shrink-0"
            style={{
              background: 'var(--btn-bg)',
              color: 'var(--btn-fg)',
            }}
          >
            <Mail className="w-4 h-4" />
            <span>Hire me</span>
          </button>
        </div>
      </div>
    </div>
  );
};
