import React, { useEffect } from 'react';
import { Project } from '../data/projects';
import { resolveProjectImage } from '../utils/projectImages';
import {
  X,
  Github,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Sparkles,
  Layers,
  Wrench,
} from 'lucide-react';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[var(--background)] text-[var(--foreground)] rounded-[1.75rem] border border-[var(--line)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)] bg-[var(--surface)] sticky top-0 z-20">
          <div className="flex items-center gap-2.5 text-xs font-mono">
            <span className="font-semibold" style={{ color: 'var(--dinfo-accent)' }}>
              Case Study · {project.year}
            </span>
            <span className="opacity-45" aria-hidden="true">·</span>
            <span className="opacity-70 font-sans">{project.status}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center border border-[var(--line)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            aria-label="Close project modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          <div>
            <h2
              id="modal-project-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight"
            >
              {project.title}
            </h2>
            <p className="mt-2 text-base opacity-75 leading-relaxed">
              {project.tagline}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: 'var(--dinfo-accent)' }}>
              {project.technologies.map((tech, idx) => (
                <React.Fragment key={tech}>
                  <span>{tech}</span>
                  {idx < project.technologies.length - 1 && (
                    <span className="opacity-40" aria-hidden="true">·</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Project Preview */}
          <div className="relative rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--surface-2)]">
            <img
              src={resolveProjectImage(project.image)}
              alt={`${project.title} interface preview`}
              className="w-full aspect-video object-cover object-top"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition-opacity hover:opacity-90"
                style={{
                  background: 'var(--btn-bg)',
                  color: 'var(--btn-fg)',
                }}
              >
                <Github className="w-4 h-4" />
                <span>View on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75" />
              </a>
            ) : (
              <button
                disabled
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium opacity-55 bg-[var(--surface)] border border-[var(--line)] rounded-full cursor-not-allowed"
              >
                <Github className="w-4 h-4" />
                <span>GitHub (Private / Academic)</span>
              </button>
            )}

            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold border border-[var(--line)] hover:bg-[var(--surface)] rounded-full transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demo</span>
              </a>
            ) : (
              <button
                disabled
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium opacity-55 bg-[var(--surface)] border border-[var(--line)] rounded-full cursor-not-allowed"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demo (Local Environment)</span>
              </button>
            )}
          </div>

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[var(--line)]">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>The Problem</span>
              </div>
              <p className="text-sm opacity-80 leading-relaxed">{project.problem}</p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>The Solution</span>
              </div>
              <p className="text-sm opacity-80 leading-relaxed">{project.solution}</p>
            </div>
          </div>

          {/* Key Features */}
          <div className="space-y-3.5 pt-4 border-t border-[var(--line)]">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--dinfo-accent)' }} />
              <span>Key Features &amp; Modules</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm opacity-85">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex-shrink-0" style={{ color: 'var(--dinfo-accent)' }}>
                    ·
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Development Process */}
          <div className="space-y-3.5 pt-4 border-t border-[var(--line)]">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Layers className="w-4 h-4" style={{ color: 'var(--dinfo-accent)' }} />
              <span>Development Process &amp; Architecture</span>
            </h3>
            <div className="space-y-2.5">
              {project.developmentProcess.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm opacity-85">
                  <span
                    className="font-mono text-xs font-semibold mt-0.5 tabular-nums"
                    style={{ color: 'var(--dinfo-accent)' }}
                  >
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Challenges */}
          <div className="space-y-3.5 pt-4 border-t border-[var(--line)]">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Wrench className="w-4 h-4" style={{ color: 'var(--dinfo-accent)' }} />
              <span>Key Engineering Challenges</span>
            </h3>
            <ul className="space-y-2 text-sm opacity-85">
              {project.challenges.map((challenge, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="opacity-50 mt-0.5">—</span>
                  <span>{challenge}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Future Roadmap */}
          <div className="space-y-3.5 pt-4 border-t border-[var(--line)]">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Future Roadmap</span>
            </h3>
            <ul className="space-y-2 text-sm opacity-85">
              {project.futureImprovements.map((improvement, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <ArrowRight className="w-3.5 h-3.5 mt-1 flex-shrink-0" style={{ color: 'var(--dinfo-accent)' }} />
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[var(--surface)] border-t border-[var(--line)] flex items-center justify-between text-xs opacity-75">
          <span>Oakimul Sami · Case Study</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
