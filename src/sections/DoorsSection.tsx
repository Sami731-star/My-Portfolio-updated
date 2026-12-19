import React, { useState, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { DoorId } from '../pages/DoorDetailPage';
import { ArrowUpRight } from 'lucide-react';

interface DoorsSectionProps {
  onOpenDoor: (doorId: DoorId) => void;
  onViewAllWork: () => void;
}

interface DoorConfig {
  id: DoorId;
  index: number;
  plateTitle: string;
  title: string;
  eyebrow: string;
  color: string;
  checklist: string[];
}

const DOORS: DoorConfig[] = [
  {
    id: 'web',
    index: 0,
    plateTitle: 'Web Systems',
    title: 'Web Systems',
    eyebrow: 'End to end · Full-stack & databases',
    color: '#2e3d59',
    checklist: [
      'University ERP with 9 role-based modules',
      'Clothing Shop POS & inventory ledger',
      'Diagnostic Center lab & billing portal',
      'Normalized 3NF MySQL & PDO security',
      'Responsive React & PHP architectures',
    ],
  },
  {
    id: 'ai',
    index: 1,
    plateTitle: 'AI & Vision',
    title: 'AI & Vision',
    eyebrow: 'Applied models · LLMs & computer vision',
    color: '#4a3540',
    checklist: [
      'Nova AI streaming Gemini chat workspace',
      'AI Perfume olfactory scent recommender',
      'Sign Language 21-landmark detection app',
      'Structured JSON prompting & REST APIs',
      'Real-time canvas & accessibility UX',
    ],
  },
  {
    id: 'research',
    index: 2,
    plateTitle: 'Research & RL',
    title: 'Research & RL',
    eyebrow: 'Peer-reviewed · IEEE ICCIT 2025 & DSA',
    color: '#7a8670',
    checklist: [
      'IEEE Xplore ICCIT 2025 publication',
      'Deep Q-Network (DQN) bowling optimizer',
      'Cricket analytics & reward modeling',
      'ResearchGate indexed & BibTeX ready',
      'C & C++ algorithmic problem solving',
    ],
  },
  {
    id: 'skills',
    index: 3,
    plateTitle: 'Skills & Stack',
    title: 'Skills & Stack',
    eyebrow: 'Toolkit · Languages, backend & core CS',
    color: '#a4552c',
    checklist: [
      'C, C++, Python, JavaScript & PHP',
      'React, Tailwind CSS & responsive UI',
      'Node.js, Express.js & REST APIs',
      'MySQL, PostgreSQL & Firebase',
      'Git, GitHub, Linux & prompt engineering',
    ],
  },
];

export const DoorsSection: React.FC<DoorsSectionProps> = ({
  onOpenDoor,
  onViewAllWork,
}) => {
  const { projects } = usePortfolio();
  const [hoveredDoor, setHoveredDoor] = useState<DoorId | null>(null);

  const activeDoor = useMemo(
    () => (hoveredDoor ? DOORS.find((d) => d.id === hoveredDoor) || null : null),
    [hoveredDoor]
  );

  // When hovering Door 0 or 1 (left side), display .dinfo cleanly in the open faded right half;
  // when hovering Door 2 or 3 (right side), display .dinfo cleanly in the open faded left half.
  const infoAlignRight = activeDoor ? activeDoor.index <= 1 : true;

  return (
    <section
      id="works"
      className="doors-wall-section relative z-10"
      onMouseLeave={() => setHoveredDoor(null)}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Centered Signature Wall Heading */}
        <div className="text-center pb-12 sm:pb-16 pt-2">
          <h2 className="text-[clamp(2rem,5.2vw,4.35rem)] font-bold tracking-[-0.03em] leading-[1.04] text-[var(--foreground)]">
            Magic happens behind the doors
          </h2>
        </div>

        {/* Doors Row Resting on Baseboard */}
        <div className="doors-baseboard relative pt-2 pb-[1.4rem]">
          {/* Floating Wall Checklist (.dinfo) appearing over faded neighbor doors on desktop hover */}
          {activeDoor && (
            <div
              className={`hidden lg:flex flex-col justify-center dinfo-wall is-visible absolute top-1/2 -translate-y-1/2 z-20 max-w-md ${
                infoAlignRight ? 'right-[8%] xl:right-[14%]' : 'left-[8%] xl:left-[14%]'
              }`}
              key={activeDoor.id}
            >
              <h3 className="text-[2rem] xl:text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--foreground)] mb-1.5">
                {activeDoor.title}
              </h3>
              <p
                className="font-mono text-[13px] font-bold tracking-[0.11em] uppercase mb-5"
                style={{ color: 'var(--dinfo-accent)' }}
              >
                {activeDoor.eyebrow}
              </p>
              <ul className="dinfo-list flex flex-col gap-2.5 text-[15.5px] xl:text-[16.5px] font-medium leading-[1.35] text-[var(--foreground)]">
                {activeDoor.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 4 Colored Arched Doors Grid */}
          <div
            className={`doors-row grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-10 items-end ${
              hoveredDoor ? 'has-focus' : ''
            }`}
          >
            {DOORS.map((door) => {
              const isActive = hoveredDoor === door.id;
              return (
                <div key={door.id} className="relative flex flex-col items-center">
                  {/* Floating "Click to enter" Dark Pill on Hover */}
                  {isActive && (
                    <div
                      className="hidden lg:inline-flex items-center px-4 py-1.5 rounded-full bg-[#1A1818] text-[#E8E4E0] text-xs font-semibold shadow-xl border border-white/10 pointer-events-none absolute -left-3 xl:-left-5 top-[26%] z-30 whitespace-nowrap animate-in fade-in duration-150"
                      aria-hidden="true"
                    >
                      Click to enter
                    </div>
                  )}

                  {/* Architectural Arched Door Unit */}
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredDoor(door.id)}
                    onFocus={() => setHoveredDoor(door.id)}
                    onBlur={() => setHoveredDoor(null)}
                    onClick={() => onOpenDoor(door.id)}
                    className={`door-unit w-full max-w-[235px] aspect-[1/2.18] text-left focus:outline-none cursor-pointer group ${
                      isActive ? 'is-active' : ''
                    }`}
                    aria-label={`${door.title} — Click to enter`}
                  >
                    <div className="door-casing" />
                    <div className="door-opening">
                      {/* Inside warm light silhouette */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-[#FFF6EB]">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-85">
                          Door 0{door.index + 1}
                        </span>
                        <span className="mt-1 text-sm font-bold leading-tight">
                          Enter →
                        </span>
                      </div>

                      {/* Swinging Reeded Arch Leaf + Brass Nameplate + Brass Lever Handle */}
                      <div
                        className="door-leaf"
                        style={{ '--door-color': door.color } as React.CSSProperties}
                      >
                        <div className="door-flute" />
                        <div className="door-plate">{door.plateTitle}</div>
                        <div className="door-handle">
                          <div className="door-handle__lever" />
                          <div className="door-handle__lock" />
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Perspective Plank Floor */}
      <div className="doors-floor" />

      {/* Floor Archive Bar */}
      <div
        className="border-t border-[var(--line)] py-6 px-5 sm:px-8"
        style={{ background: 'var(--wall)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[var(--foreground)]/70">
            Click any door above to step inside, or browse every build in one flat index.
          </p>
          <button
            type="button"
            onClick={onViewAllWork}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-transform hover:scale-[1.02] cursor-pointer"
            style={{
              background: 'var(--btn-bg)',
              color: 'var(--btn-fg)',
            }}
          >
            <span>Open Full Work Archive ({projects.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
