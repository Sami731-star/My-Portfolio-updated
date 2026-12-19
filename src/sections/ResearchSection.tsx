import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ResearchPaper } from '../data/research';
import { ExternalLink, Quote, Check } from 'lucide-react';

export const ResearchSection: React.FC = () => {
  const { researchPapers } = usePortfolio();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const handleCopyCitation = (paper: ResearchPaper) => {
    const citation =
      paper.citationBibtex ||
      `${paper.authors.join(', ')} (${paper.year}). "${paper.title}". ${paper.venue}.`;

    navigator.clipboard.writeText(citation).then(() => {
      setCopiedId(paper.id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const allTopics = Array.from(new Set(researchPapers.flatMap((p) => p.topics || [])));

  const filteredPapers =
    activeFilter === 'all'
      ? researchPapers
      : researchPapers.filter((p) => p.topics?.includes(activeFilter));

  return (
    <section
      id="research"
      className="py-16 sm:py-20 px-4 sm:px-6 relative z-10 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
              06. Publications
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Research &amp; Papers
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
              Academic investigations into Reinforcement Learning, algorithmic optimization, and intelligent systems.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {researchPapers.length} {researchPapers.length === 1 ? 'Paper' : 'Papers'}
            </span>
          </div>
        </div>

        {/* Topic Filters */}
        {allTopics.length > 0 && (
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              All Topics
            </button>
            {allTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setActiveFilter(topic)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === topic
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        )}

        {/* Papers List */}
        <div className="space-y-5">
          {filteredPapers.map((paper) => (
            <article
              key={paper.id}
              className="group p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {paper.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{paper.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans text-zinc-600 dark:text-zinc-300">{paper.venue}</span>
                </div>

                {paper.doi && <span className="tabular-nums">DOI: {paper.doi}</span>}
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tracking-tight leading-snug">
                {paper.title}
              </h3>

              <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-xs text-zinc-400">Authors:</span>
                {paper.authors.map((author, aIdx) => (
                  <span
                    key={aIdx}
                    className={
                      author.includes('Oakimul Sami')
                        ? 'text-zinc-950 dark:text-white font-semibold underline decoration-blue-600/50 underline-offset-4'
                        : ''
                    }
                  >
                    {author}
                    {aIdx < paper.authors.length - 1 ? ',' : ''}
                  </span>
                ))}
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {paper.description}
              </p>

              {paper.bulletPoints && paper.bulletPoints.length > 0 && (
                <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 pt-1">
                  {paper.bulletPoints.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2.5">
                      <span className="text-blue-600 dark:text-blue-400 select-none">·</span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {paper.topics && paper.topics.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {paper.topics.map((topic, tIdx) => (
                    <React.Fragment key={topic}>
                      <span>{topic}</span>
                      {tIdx < paper.topics!.length - 1 && <span aria-hidden="true">·</span>}
                    </React.Fragment>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  {(paper.ieeeUrl || paper.paperUrl) && (
                    <a
                      href={paper.ieeeUrl || paper.paperUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>IEEE Xplore</span>
                    </a>
                  )}

                  {paper.researchGateUrl && (
                    <a
                      href={paper.researchGateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-200 font-medium transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>ResearchGate</span>
                    </a>
                  )}

                  {paper.doi && (
                    <a
                      href={`https://doi.org/${paper.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 px-2 py-1"
                    >
                      DOI: {paper.doi}
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCitation(paper)}
                  className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {copiedId === paper.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Citation Copied
                      </span>
                    </>
                  ) : (
                    <>
                      <Quote className="w-3.5 h-3.5" />
                      <span>Cite BibTeX</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
