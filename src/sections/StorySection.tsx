import React, { useState, useEffect, useRef, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ChevronDown, ChevronUp, ExternalLink, Briefcase, GraduationCap, BookOpen, Cpu } from 'lucide-react';

interface StoryChapter {
  id: string;
  anchorId?: string;
  year: string;
  period: string;
  tag: string;
  title: string;
  org: string;
  summary: string;
  details: string[];
  tags: string[];
  glowColor: string;
  icon: 'edu' | 'research' | 'work' | 'code';
  linkUrl?: string;
  linkLabel?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const OdometerDigit: React.FC<{ digit: string }> = ({ digit }) => {
  const num = Number.isNaN(Number(digit)) ? 0 : Number(digit);
  return (
    <span className="odometer-digit" aria-hidden="true">
      <span
        className="odometer-col"
        style={{ transform: `translateY(-${num * 1}em)` }}
      >
        {DIGITS.map((d) => (
          <i key={d}>{d}</i>
        ))}
      </span>
    </span>
  );
};

export const StorySection: React.FC = () => {
  const { workExperiences, educations, researchPapers } = usePortfolio();
  const [activeIdx, setActiveIdx] = useState(0);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const chapters: StoryChapter[] = useMemo(() => {
    const uttara = educations[0];
    const college = educations[1];
    const school = educations[2];
    const mnCorp = workExperiences.find((w) => w.company.toLowerCase().includes('mn')) || workExperiences[0];
    const aci = workExperiences.find((w) => w.company.toLowerCase().includes('aci')) || workExperiences[1];
    const paper = researchPapers[0];

    const list: StoryChapter[] = [
      {
        id: 'story-2026',
        anchorId: 'education',
        year: '2026',
        period: uttara?.period || '2024 — Present',
        tag: 'University & Systems',
        title: uttara?.degree || 'B.Sc. in Computer Science & Engineering',
        org: uttara?.institution || 'Uttara University · Dhaka',
        summary:
          uttara?.academicFocus ||
          'Pursuing core computer science coursework while building full-stack software architectures, healthcare portals, and intelligent AI tools.',
        details: uttara?.coursework || [
          'Structured Programming Language (C) & OOP (C++)',
          'Data Structures, Algorithms & Discrete Mathematics',
          'Database Management Systems & Software Engineering',
        ],
        tags: ['Uttara University', 'Full-Stack React', 'MySQL 3NF'],
        glowColor: 'rgba(164, 85, 44, 0.16)',
        icon: 'edu',
      },
      {
        id: 'story-2025',
        anchorId: 'research',
        year: '2025',
        period: paper?.year || '2025',
        tag: 'IEEE Publication',
        title: paper?.title || 'Reinforcement Learning for Optimizing Bowling Strategies in ODIs',
        org: paper?.venue || 'IEEE ICCIT 2025 (IEEE Xplore)',
        summary:
          paper?.description ||
          'Published peer-reviewed research in IEEE Xplore applying Deep Q-Networks (DQN) and Reinforcement Learning to sports analytics.',
        details: paper?.bulletPoints || [
          'Published in IEEE Xplore as part of 28th ICCIT 2025.',
          'Modeled ODI cricket match states with Reinforcement Learning & DQN.',
        ],
        tags: paper?.topics?.slice(0, 3) || ['Reinforcement Learning', 'DQN', 'IEEE Xplore'],
        glowColor: 'rgba(122, 134, 112, 0.18)',
        icon: 'research',
        linkUrl: paper?.ieeeUrl || paper?.paperUrl,
        linkLabel: 'View on IEEE Xplore',
      },
      {
        id: 'story-2024',
        anchorId: 'experience',
        year: '2024',
        period: aci?.period || 'Oct — Dec 2024',
        tag: 'Retail Tech & ERP',
        title: `${aci?.role || 'POS Operator'} & University ERP Build`,
        org: `${aci?.company || 'ACI Logistic Limited'} · Academic Builds`,
        summary:
          'Operated high-throughput POS billing counters at ACI Logistic Limited while engineering a 9-module University ERP and Apparel POS suite.',
        details: aci?.responsibilities || [
          'Operated POS systems for daily retail transactions and invoicing.',
          'Built normalized PHP & MySQL backend portals with role-based access.',
        ],
        tags: aci?.skills?.slice(0, 3) || ['POS Systems', 'PHP & MySQL', 'Operations'],
        glowColor: 'rgba(46, 61, 89, 0.18)',
        icon: 'work',
      },
      {
        id: 'story-2023',
        year: '2023',
        period: mnCorp?.period || 'Mar 2023 — Present',
        tag: 'Leadership · Continuing',
        title: `${mnCorp?.role || 'General Manager'}`,
        org: `${mnCorp?.company || 'MN Corporation'} · Dhaka`,
        summary:
          'Leading day-to-day company administration, VAT & Tax compliance, RTGS banking transactions, sales contracts, and financial ledgers alongside university studies.',
        details: mnCorp?.responsibilities || [
          'Managed day-to-day administrative and operational workflows.',
          'Handled VAT/Tax documentation, RTGS banking, and client contracts.',
        ],
        tags: mnCorp?.skills?.slice(0, 3) || ['Operations', 'VAT & Tax', 'RTGS Banking'],
        glowColor: 'rgba(74, 53, 64, 0.18)',
        icon: 'work',
      },
      {
        id: 'story-2022',
        year: '2022',
        period: college?.period || '2022',
        tag: 'College · Foundations',
        title: college?.institution || 'Chandpur Government Technical School and College',
        org: `${college?.board || 'Technical Board'} · Passing Year 2022`,
        summary:
          college?.academicFocus ||
          'Completed college studies under the Technical Board (Passing Year: 2022) and built foundational fluency in C, C++ memory management, sorting, and logical decomposition.',
        details: (college?.coursework || [
          'Physics',
          'Chemistry',
          'Higher Mathematics',
          'ICT (Information & Communication Technology)',
        ]).filter((s) => !s.toLowerCase().includes('biology')),
        tags: [college?.board || 'Technical Board', 'Passed 2022', 'C / C++'],
        glowColor: 'rgba(164, 85, 44, 0.14)',
        icon: 'code',
      },
      {
        id: 'story-2020',
        year: '2020',
        period: school?.period || '2020',
        tag: 'School',
        title: school?.institution || 'Chandpur Government Technical School and College',
        org: `${school?.board || 'Technical Board'} · Passing Year 2020`,
        summary:
          school?.academicFocus ||
          'Completed secondary school education under the Technical Board (Passing Year: 2020), building strong foundations in Mathematics, Physics, Chemistry, and Information Technology.',
        details: (school?.coursework || [
          'General Science',
          'Higher Mathematics',
          'Physics & Chemistry',
          'Information & Communication Technology (ICT)',
        ]).filter((s) => !s.toLowerCase().includes('biology')),
        tags: [school?.board || 'Technical Board', 'Passed 2020', 'Mathematics & ICT'],
        glowColor: 'rgba(46, 61, 89, 0.16)',
        icon: 'edu',
      },
    ];

    return list;
  }, [workExperiences, educations, researchPapers]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxStr = (entry.target as HTMLElement).dataset.index;
            if (idxStr !== undefined) {
              setActiveIdx(Number(idxStr));
            }
          }
        });
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0.1,
      }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters.length]);

  const activeChapter = chapters[activeIdx] || chapters[0];
  const yearDigits = activeChapter.year.padStart(4, '2').slice(0, 4).split('');

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToChapter = (idx: number) => {
    const target = chapterRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveIdx(idx);
    }
  };

  const renderIcon = (type: StoryChapter['icon']) => {
    switch (type) {
      case 'edu':
        return <GraduationCap className="w-4 h-4" />;
      case 'research':
        return <BookOpen className="w-4 h-4" />;
      case 'work':
        return <Briefcase className="w-4 h-4" />;
      default:
        return <Cpu className="w-4 h-4" />;
    }
  };

  return (
    <section id="about" className="story-section relative z-10 py-20 sm:py-28 px-5 sm:px-8 overflow-x-clip">
      {/* Reactive Warm Ambient Glow behind Sticky Stage */}
      <div
        className="pointer-events-none fixed lg:absolute inset-0 transition-all duration-700 opacity-75"
        style={{
          background: `radial-gradient(50% 45% at 24% 38%, ${activeChapter.glowColor}, transparent 70%)`,
        }}
      />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Sticky Left Stage: Title + Giant 4-digit Year Odometer */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--foreground)]/55">
                My story · Experience &amp; Education
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--foreground)]">
                Let&apos;s go back in time.
              </h2>
            </div>

            {/* Rolling 4-Digit Year Odometer */}
            <div className="py-2">
              <div
                className="text-[4.75rem] sm:text-[6.25rem] lg:text-[7rem] font-bold tracking-[-0.05em] leading-none text-[var(--foreground)] font-mono select-none"
                aria-label={`Timeline year ${activeChapter.year}`}
              >
                {yearDigits.map((d, i) => (
                  <OdometerDigit key={i} digit={d} />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-xs font-mono text-[var(--foreground)]/65">
                <span>{activeChapter.period}</span>
                <span className="tabular-nums font-semibold text-[var(--foreground)]">
                  {String(activeIdx + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
                </span>
              </div>
              <div className="mt-2 h-[2px] w-full bg-[var(--line)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--foreground)] transition-all duration-500"
                  style={{ width: `${((activeIdx + 1) / chapters.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Quick Year Jump Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer border ${
                    activeIdx === idx
                      ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] border-transparent font-semibold'
                      : 'border-[var(--line)] text-[var(--foreground)]/70 hover:text-[var(--foreground)] bg-[var(--background)]/70'
                  }`}
                >
                  {ch.year}
                </button>
              ))}
            </div>
          </div>

          {/* Right Scrolling Rail */}
          <div className="lg:col-span-7 relative space-y-6 sm:space-y-8 pl-6 sm:pl-9 border-l border-[var(--line)]">
            {chapters.map((ch, idx) => {
              const isActive = activeIdx === idx;
              const isExpanded = Boolean(expandedIds[ch.id]);
              return (
                <article
                  key={ch.id}
                  id={ch.anchorId}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-index={idx}
                  onClick={() => setActiveIdx(idx)}
                  className={`relative rounded-[1.5rem] border p-6 sm:p-8 transition-all duration-300 ${
                    isActive
                      ? 'border-[var(--foreground)]/35 bg-[var(--background)] shadow-lg'
                      : 'border-[var(--line)] bg-[var(--background)]/65 opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Timeline Node Dot on Left Rail */}
                  <span
                    className={`absolute -left-[31px] sm:-left-[43px] top-8 w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-[var(--foreground)] border-[var(--background)] scale-125 shadow-sm'
                        : 'bg-[var(--background)] border-[var(--foreground)]/40'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--foreground)]/65">
                      {renderIcon(ch.icon)}
                      <span>{ch.tag}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--foreground)]/75">
                      {ch.period}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)] leading-snug">
                    {ch.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[var(--foreground)]/65 mt-1">
                    {ch.org}
                  </p>

                  <p className="mt-4 text-sm sm:text-[15px] text-[var(--foreground)]/82 leading-relaxed">
                    {ch.summary}
                  </p>

                  {/* Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {ch.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded-md text-[11px] font-mono border border-[var(--line)] bg-[var(--surface)]/65 text-[var(--foreground)]/85"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Expandable "See more" + External Link */}
                  <div className="mt-5 pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(ch.id);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] hover:opacity-75 transition-opacity cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide details' : 'See more details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {ch.linkUrl && (
                      <a
                        href={ch.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dinfo-accent)] hover:underline"
                      >
                        <span>{ch.linkLabel || 'Read paper'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {isExpanded && ch.details.length > 0 && (
                    <ul className="mt-4 space-y-2 text-xs sm:text-sm text-[var(--foreground)]/78 pl-4 border-l-2 border-[var(--line)]">
                      {ch.details.map((item) => (
                        <li key={item} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
