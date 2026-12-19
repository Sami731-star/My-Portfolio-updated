import React, { useState, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Project } from '../data/projects';
import { resolveProjectImage } from '../utils/projectImages';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Github,
  Copy,
  CheckCircle2,
  Code2,
  BookOpen,
  Award,
  Layers,
} from 'lucide-react';

export type DoorId = 'web' | 'ai' | 'research' | 'skills';

interface DoorDetailPageProps {
  doorId: DoorId;
  onSelectDoor: (doorId: DoorId) => void;
  onBackDoors: () => void;
  onSelectProject: (project: Project) => void;
  onViewAllWork: () => void;
  onOpenInquiry: () => void;
}

const DOOR_META: Record<
  DoorId,
  {
    number: string;
    title: string;
    accent: string;
    lead: string;
    nextDoor: DoorId;
    nextLabel: string;
  }
> = {
  web: {
    number: '01',
    title: 'Web Systems',
    accent: '#2e3d59',
    lead: 'Full-stack web applications, institutional ERPs, retail POS terminals, and healthcare diagnostic portals built end to end with React, PHP, and normalized MySQL schemas.',
    nextDoor: 'ai',
    nextLabel: 'Next room: AI & Vision',
  },
  ai: {
    number: '02',
    title: 'AI & Vision',
    accent: '#4a3540',
    lead: 'Applied intelligence platforms, computer vision gesture translators, and structured LLM tools built with Gemini APIs, Python, React, and modern AI Studio workflows.',
    nextDoor: 'research',
    nextLabel: 'Next room: Research & RL',
  },
  research: {
    number: '03',
    title: 'Research & RL',
    accent: '#7a8670',
    lead: 'Peer-reviewed IEEE ICCIT 2025 research in Deep Q-Networks & Cricket Analytics alongside algorithmic problem-solving foundations in C and C++.',
    nextDoor: 'skills',
    nextLabel: 'Next room: Skills & Stack',
  },
  skills: {
    number: '04',
    title: 'Skills & Stack',
    accent: '#a4552c',
    lead: 'Core programming languages, component-driven frontend frameworks, relational databases, and practical engineering tools powering every system.',
    nextDoor: 'web',
    nextLabel: 'Next room: Web Systems',
  },
};

export const DoorDetailPage: React.FC<DoorDetailPageProps> = ({
  doorId,
  onSelectDoor,
  onBackDoors,
  onSelectProject,
  onViewAllWork,
  onOpenInquiry,
}) => {
  const { projects, researchPapers, skills, achievements, building } =
    usePortfolio();
  const [copiedBibtexId, setCopiedBibtexId] = useState<string | null>(null);

  const meta = DOOR_META[doorId];

  const aiProjects = useMemo(
    () =>
      projects.filter((p) => {
        const text = `${p.id} ${p.title} ${p.tagline} ${(p.technologies || []).join(' ')}`.toLowerCase();
        return (
          text.includes('ai') ||
          text.includes('vision') ||
          text.includes('perfume') ||
          text.includes('sign') ||
          text.includes('nova') ||
          text.includes('gemini') ||
          text.includes('studio') ||
          text.includes('llm')
        );
      }),
    [projects]
  );

  const webProjects = useMemo(() => {
    const aiIds = new Set(aiProjects.map((p) => p.id));
    return projects.filter((p) => {
      const text = `${p.id} ${p.title} ${(p.technologies || []).join(' ')}`.toLowerCase();
      return (
        text.includes('erp') ||
        text.includes('clothing') ||
        text.includes('diagnostic') ||
        (text.includes('php') && !text.includes('perfume')) ||
        !aiIds.has(p.id)
      );
    });
  }, [projects, aiProjects]);

  const activeProjects = doorId === 'web' ? webProjects : aiProjects;

  const skillCards = useMemo(() => {
    const langs = skills.find((s) => s.id === 'languages');
    const frontend = skills.find((s) => s.id === 'frontend');
    const backend = skills.find((s) => s.id === 'backend');
    const dbs = skills.find((s) => s.id === 'databases');
    const ai = skills.find((s) => s.id === 'ai');
    const others = skills.find((s) => s.id === 'others');

    return [
      {
        id: 'stack-core',
        meta: '01 · FOUNDATIONS',
        title: 'Languages & Logic',
        sub: 'Systems programming & problem solving',
        desc:
          langs?.description ||
          'Core languages spanning low-level C/C++ pointers & DSA to backend PHP, Python scripting, and modern JavaScript.',
        items: langs?.skills || ['C', 'C++', 'Python', 'JavaScript', 'PHP'],
        monitorTitle: 'core_languages.cpp',
        monitorLines: [
          'const stack = {',
          '  systems: ["C", "C++", "Data Structures"],',
          '  scripting: ["Python", "JavaScript", "PHP"],',
          '  focus: "Memory safety & clean modularity"',
          '};',
        ],
      },
      {
        id: 'stack-frontend',
        meta: '02 · INTERFACES',
        title: 'Frontend & UI Craft',
        sub: 'Component-driven responsive web apps',
        desc:
          frontend?.description ||
          'Fast interactive single-page applications built with modular React hooks, Tailwind CSS design tokens, and semantic HTML5.',
        items: frontend?.skills || ['React', 'Tailwind CSS', 'HTML', 'CSS'],
        monitorTitle: 'ui_architecture.tsx',
        monitorLines: [
          '<PortfolioTheme palette="warm-stone">',
          '  <Hero3DCalendar roles={["Web", "AI"]} />',
          '  <ResponsiveGrid fluid={true} />',
          '</PortfolioTheme>',
        ],
      },
      {
        id: 'stack-backend',
        meta: '03 · SERVERS & DATA',
        title: 'Backend & Relational DBs',
        sub: 'Normalized schemas & REST APIs',
        desc:
          'Server runtimes and third-normal-form relational schemas engineered with strict role permissions and prepared SQL queries.',
        items: [
          ...(backend?.skills || ['Node.js', 'Express.js', 'REST API']),
          ...(dbs?.skills || ['MySQL', 'PostgreSQL', 'Firebase']),
        ],
        monitorTitle: 'schema_3nf.sql',
        monitorLines: [
          'CREATE TABLE enrollments (',
          '  id INT PRIMARY KEY AUTO_INCREMENT,',
          '  student_id INT REFERENCES students(id),',
          '  status ENUM("Active", "Completed")',
          ');',
        ],
      },
      {
        id: 'stack-ai-tools',
        meta: '04 · APPLIED AI & WORKFLOW',
        title: 'AI, Data & Core Tools',
        sub: building[0]?.title || 'Reinforcement Learning & Prompt Pipelines',
        desc:
          building[0]?.description ||
          'Combining Reinforcement Learning research, structured prompt engineering, Pandas/NumPy analysis, and Git/Linux engineering hygiene.',
        items: [
          ...(ai?.skills || ['Reinforcement Learning', 'Prompt Engineering', 'Pandas', 'NumPy']),
          ...(others?.skills || ['Git', 'GitHub', 'Linux', 'Data Structures']),
        ],
        monitorTitle: 'rl_agent.py',
        monitorLines: [
          'model = DeepQNetwork(state_dim=18, actions=6)',
          'policy = model.optimize_bowling_over(match_ctx)',
          '# IEEE ICCIT 2025 · Published Research',
        ],
      },
    ];
  }, [skills, building]);

  const copyBibtex = (id: string, bibtex?: string) => {
    if (!bibtex) return;
    navigator.clipboard?.writeText(bibtex);
    setCopiedBibtexId(id);
    setTimeout(() => setCopiedBibtexId(null), 2200);
  };

  const countText =
    doorId === 'web' || doorId === 'ai'
      ? `${String(activeProjects.length).padStart(2, '0')} PROJECTS · DOOR ${meta.number}`
      : doorId === 'research'
      ? `${String(researchPapers.length).padStart(2, '0')} IEEE PAPER · ${achievements.length} MILESTONES · DOOR ${meta.number}`
      : `${skills.length} CATEGORIES · DOOR ${meta.number}`;

  return (
    <div key={doorId} className="relative bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      {/* Room Entry Light Reveal */}
      <div className="room-glow" aria-hidden="true" />

      <div className="max-w-[88rem] mx-auto px-4 sm:px-8 lg:px-[88px] pt-24 sm:pt-28 pb-12">
        {/* Top Navigation Row: Back to Doors + Door Switcher Chips */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-10 sm:pb-14">
          <button
            type="button"
            onClick={onBackDoors}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[rgba(var(--fg-rgb),0.14)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to the doors</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['web', 'ai', 'research', 'skills'] as DoorId[]).map((id) => {
              const cfg = DOOR_META[id];
              const isCurrent = id === doorId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectDoor(id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] border-transparent font-semibold'
                      : 'border-[rgba(var(--fg-rgb),0.14)] text-[var(--foreground)]/75 hover:bg-[rgba(var(--fg-rgb),0.05)]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: cfg.accent }}
                  />
                  <span>{cfg.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Page Intro Header */}
        <section className="flex flex-col items-start gap-5 pb-14 sm:pb-16 text-left">
          <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.14em] text-[var(--dinfo-accent)] font-semibold">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: meta.accent }}
            />
            <span>{countText}</span>
          </div>

          <h1 className="text-[clamp(2.35rem,7.5vw,6rem)] font-semibold tracking-[-0.025em] leading-[0.95] text-[var(--foreground)]">
            {meta.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 w-full">
            <p className="max-w-[54ch] text-base sm:text-[17px] leading-[1.55] text-[var(--foreground)]/70">
              {meta.lead}
            </p>
          </div>
        </section>

        {/* Stacked Sticky Showcase Cards + 3D Perspective Desktop Monitor */}
        <section className="door-stack" aria-label={meta.title}>
          {/* DOORS 01 & 02: PROJECTS WITH 3D MONITOR SHOWCASE */}
          {(doorId === 'web' || doorId === 'ai') &&
            activeProjects.map((project, idx) => {
              const isFlip = idx % 2 === 1;
              const img = resolveProjectImage(project.image);
              return (
                <article
                  key={project.id}
                  className={`stack-card ${isFlip ? 'flip' : ''}`}
                  style={{ '--i': Math.min(idx, 5) } as React.CSSProperties}
                >
                  <div className="stack-card__in">
                    {/* Left / Text Info */}
                    <div className="stack-card__info space-y-5">
                      <p className="flex items-center gap-3 font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--dinfo-accent)]">
                        <span className="opacity-45">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="w-5 h-[1px] bg-current opacity-50" />
                        <span>
                          {project.status} · {project.year || '2025'}
                        </span>
                      </p>

                      <div>
                        <h2 className="text-[clamp(1.75rem,3.3vw,2.75rem)] font-semibold tracking-[-0.02em] leading-[1.04]">
                          {project.title}
                        </h2>
                        <p className="mt-2.5 text-[15px] font-medium text-[var(--foreground)]/70">
                          {project.tagline}
                        </p>
                      </div>

                      <p className="text-[15.5px] leading-[1.6] text-[var(--foreground)]/75 max-w-[44ch]">
                        {project.description}
                      </p>

                      <ul className="flex flex-wrap gap-2">
                        {(project.technologies || []).slice(0, 5).map((tech) => (
                          <li
                            key={tech}
                            className="px-3 py-1.5 rounded-full border border-[rgba(var(--fg-rgb),0.14)] text-[12.5px] font-medium text-[var(--foreground)]/80"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-2.5 h-11 px-5 rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm font-semibold hover:-translate-y-0.5 transition-transform cursor-pointer"
                        >
                          <span>Inspect Case Study</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>

                        {project.liveDemoUrl && project.liveDemoUrl !== '#' && (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[rgba(var(--fg-rgb),0.18)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-semibold transition-colors"
                          >
                            <span>Open Live App</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {project.githubUrl && project.githubUrl !== '#' && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 h-11 px-4 rounded-full border border-[rgba(var(--fg-rgb),0.14)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-medium transition-colors"
                          >
                            <Github className="w-4 h-4" />
                            <span>Code</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Right / 3D Angled Desktop Monitor Stage */}
                    <div
                      className="stage cursor-pointer"
                      onClick={() => onSelectProject(project)}
                      title={`Click to open ${project.title} case study`}
                    >
                      <div className="mon">
                        <div className="mon__body">
                          <div className="mon__screen">
                            {img ? (
                              <img
                                src={img}
                                alt={`${project.title} preview`}
                                className="w-full h-full object-cover object-top"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#E8E4E0] bg-gradient-to-br from-[#232020] to-[#110F0F] space-y-2">
                                <Code2 className="w-10 h-10 opacity-70" />
                                <div className="font-bold text-base">{project.title}</div>
                                <div className="text-xs font-mono opacity-60">
                                  {(project.technologies || []).slice(0, 3).join(' · ')}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mon__neck" />
                        <div className="mon__foot" />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

          {/* DOOR 03: RESEARCH PAPERS & ALGORITHMIC MILESTONES */}
          {doorId === 'research' && (
            <>
              {researchPapers.map((paper, idx) => {
                const isFlip = idx % 2 === 1;
                return (
                  <article
                    key={paper.id}
                    className={`stack-card ${isFlip ? 'flip' : ''}`}
                    style={{ '--i': Math.min(idx, 5) } as React.CSSProperties}
                  >
                    <div className="stack-card__in">
                      <div className="stack-card__info space-y-5">
                        <p className="flex items-center gap-3 font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--dinfo-accent)]">
                          <span className="opacity-45">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="w-5 h-[1px] bg-current opacity-50" />
                          <span>
                            {paper.status} · {paper.year}
                          </span>
                        </p>

                        <div>
                          <h2 className="text-[clamp(1.65rem,3vw,2.5rem)] font-semibold tracking-[-0.02em] leading-[1.08]">
                            {paper.title}
                          </h2>
                          <p className="mt-2.5 text-[14.5px] font-medium text-[var(--foreground)]/70">
                            {paper.venue}
                          </p>
                        </div>

                        <p className="text-[15px] leading-[1.6] text-[var(--foreground)]/75 max-w-[46ch]">
                          {paper.description}
                        </p>

                        <ul className="flex flex-wrap gap-2">
                          {(paper.topics || []).slice(0, 5).map((topic) => (
                            <li
                              key={topic}
                              className="px-3 py-1.5 rounded-full border border-[rgba(var(--fg-rgb),0.14)] text-[12.5px] font-medium text-[var(--foreground)]/80"
                            >
                              {topic}
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {(paper.ieeeUrl || paper.paperUrl) && (
                            <a
                              href={paper.ieeeUrl || paper.paperUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm font-semibold hover:-translate-y-0.5 transition-transform"
                            >
                              <BookOpen className="w-4 h-4" />
                              <span>IEEE Xplore</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {paper.researchGateUrl && (
                            <a
                              href={paper.researchGateUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[rgba(var(--fg-rgb),0.18)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-semibold transition-colors"
                            >
                              <span>ResearchGate</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {paper.citationBibtex && (
                            <button
                              type="button"
                              onClick={() => copyBibtex(paper.id, paper.citationBibtex)}
                              className="inline-flex items-center gap-2 h-11 px-4 rounded-full border border-[rgba(var(--fg-rgb),0.14)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-medium transition-colors cursor-pointer"
                            >
                              {copiedBibtexId === paper.id ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  <span>BibTeX Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4" />
                                  <span>Copy BibTeX</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 3D Monitor displaying Paper Blueprint */}
                      <div className="stage">
                        <div className="mon">
                          <div className="mon__body">
                            <div className="mon__screen">
                              <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#232721] via-[#191B18] to-[#0E100E] text-[#E8E4E0]">
                                <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
                                  <span>IEEE XPLORE · ICCIT 2025</span>
                                  <span>DOI: {paper.doi || '10.1109/ICCIT'}</span>
                                </div>

                                <div className="space-y-3 my-auto">
                                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#7a8670]/30 text-[11px] font-mono">
                                    Deep Q-Network (DQN) · Sports Analytics
                                  </div>
                                  <h3 className="text-lg sm:text-xl font-bold leading-snug">
                                    {paper.title}
                                  </h3>
                                  {paper.bulletPoints && paper.bulletPoints.length > 0 && (
                                    <ul className="space-y-1.5 text-xs opacity-80">
                                      {paper.bulletPoints.slice(0, 3).map((pt) => (
                                        <li key={pt} className="line-clamp-1">
                                          • {pt}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>

                                <div className="flex items-center justify-between text-[11px] font-mono opacity-60 pt-2 border-t border-white/10">
                                  <span>Author: {paper.authors.join(', ')}</span>
                                  <span>Status: {paper.status}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mon__neck" />
                          <div className="mon__foot" />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              {achievements.slice(0, 3).map((ach, aIdx) => {
                const idx = researchPapers.length + aIdx;
                const isFlip = idx % 2 === 1;
                return (
                  <article
                    key={ach.id}
                    className={`stack-card ${isFlip ? 'flip' : ''}`}
                    style={{ '--i': Math.min(idx, 5) } as React.CSSProperties}
                  >
                    <div className="stack-card__in">
                      <div className="stack-card__info space-y-5">
                        <p className="flex items-center gap-3 font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--dinfo-accent)]">
                          <span className="opacity-45">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="w-5 h-[1px] bg-current opacity-50" />
                          <span>{ach.category}</span>
                        </p>

                        <div>
                          <h2 className="text-[clamp(1.65rem,3vw,2.5rem)] font-semibold tracking-[-0.02em] leading-[1.08]">
                            {ach.title}
                          </h2>
                          <p className="mt-2.5 text-[15px] font-medium text-[var(--foreground)]/70">
                            {ach.subtitle}
                          </p>
                        </div>

                        <p className="text-[15.5px] leading-[1.6] text-[var(--foreground)]/75 max-w-[44ch]">
                          {ach.description}
                        </p>

                        {ach.items && (
                          <ul className="space-y-1.5 text-sm text-[var(--foreground)]/80">
                            {ach.items.map((it) => (
                              <li key={it} className="flex items-start gap-2">
                                <Award className="w-4 h-4 mt-0.5 shrink-0 text-[var(--dinfo-accent)]" />
                                <span>{it}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="stage">
                        <div className="mon">
                          <div className="mon__body">
                            <div className="mon__screen">
                              <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#232020] to-[#121010] text-[#E8E4E0]">
                                <div className="text-[11px] font-mono uppercase tracking-widest opacity-60">
                                  {ach.category} · {ach.status}
                                </div>
                                <div className="space-y-3 my-auto font-mono text-xs sm:text-sm">
                                  <div className="text-[#D9C6C6]">$ ./inspect-milestone.sh</div>
                                  <div className="text-white/90 font-sans text-lg font-bold">
                                    {ach.title}
                                  </div>
                                  {(ach.items || []).map((item, i) => (
                                    <div key={item} className="text-emerald-400/90">
                                      [✓] 0{i + 1}: {item}
                                    </div>
                                  ))}
                                </div>
                                <div className="text-[11px] font-mono opacity-55">
                                  Uttara University · Computer Science &amp; Engineering
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mon__neck" />
                          <div className="mon__foot" />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </>
          )}

          {/* DOOR 04: SKILLS & ENGINEERING STACK */}
          {doorId === 'skills' &&
            skillCards.map((card, idx) => {
              const isFlip = idx % 2 === 1;
              return (
                <article
                  key={card.id}
                  className={`stack-card ${isFlip ? 'flip' : ''}`}
                  style={{ '--i': Math.min(idx, 5) } as React.CSSProperties}
                >
                  <div className="stack-card__in">
                    <div className="stack-card__info space-y-5">
                      <p className="flex items-center gap-3 font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--dinfo-accent)]">
                        <span>{card.meta}</span>
                      </p>

                      <div>
                        <h2 className="text-[clamp(1.75rem,3.3vw,2.75rem)] font-semibold tracking-[-0.02em] leading-[1.04]">
                          {card.title}
                        </h2>
                        <p className="mt-2.5 text-[15px] font-medium text-[var(--foreground)]/70">
                          {card.sub}
                        </p>
                      </div>

                      <p className="text-[15.5px] leading-[1.6] text-[var(--foreground)]/75 max-w-[44ch]">
                        {card.desc}
                      </p>

                      <ul className="flex flex-wrap gap-2">
                        {card.items.map((skill) => (
                          <li
                            key={skill}
                            className="px-3.5 py-1.5 rounded-full border border-[rgba(var(--fg-rgb),0.14)] text-[13px] font-medium text-[var(--foreground)]/85"
                          >
                            {skill}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="stage">
                      <div className="mon">
                        <div className="mon__body">
                          <div className="mon__screen">
                            <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#271F1C] via-[#1C1716] to-[#110E0E] text-[#E8E4E0]">
                              <div className="flex items-center justify-between text-[11px] font-mono opacity-60">
                                <span>{card.monitorTitle}</span>
                                <span>STACK ROOM 04</span>
                              </div>
                              <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-[#E8D7CE] whitespace-pre-wrap my-auto">
                                {card.monitorLines.join('\n')}
                              </pre>
                              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10 text-[11px] font-mono opacity-75">
                                {card.items.slice(0, 4).map((t) => (
                                  <span key={t}>#{t.replace(/\s+/g, '')}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mon__neck" />
                        <div className="mon__foot" />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
        </section>

        {/* Bottom Outro Navigation Strip */}
        <section className="py-16 sm:py-20 text-center space-y-6 border-t border-[var(--line)]">
          <p className="text-sm sm:text-base text-[var(--foreground)]/65">
            Ready to inspect another doorway or discuss a build?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onSelectDoor(meta.nextDoor)}
              className="inline-flex items-center gap-2.5 h-12 px-6 rounded-full bg-[var(--btn-bg)] text-[var(--btn-fg)] text-sm font-semibold hover:scale-[1.02] transition-transform cursor-pointer"
            >
              <span>{meta.nextLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onViewAllWork}
              className="inline-flex items-center gap-2 h-12 px-5 rounded-full border border-[rgba(var(--fg-rgb),0.18)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>All Projects ({projects.length})</span>
            </button>

            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex items-center gap-2 h-12 px-5 rounded-full border border-[rgba(var(--fg-rgb),0.18)] hover:bg-[rgba(var(--fg-rgb),0.05)] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Hire me →</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
