import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { DoorId } from '../pages/DoorDetailPage';
import { ArrowRight, ArrowUp, Download } from 'lucide-react';

interface FooterProps {
  onOpenInquiry: () => void;
  onViewWork: () => void;
  onOpenDoor: (doorId: DoorId) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenInquiry,
  onViewWork,
  onOpenDoor,
  onNavigateSection,
}) => {
  const { personal, downloadResume } = usePortfolio();
  const [scrollPercent, setScrollPercent] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setScrollPercent(pct);
      setShowTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - scrollPercent);

  return (
    <footer
      id="contact-footer"
      className="relative z-30 -mt-8 rounded-t-[2rem] bg-[#1A1818] dark:bg-[#0F0E0E] text-[#E8E4E0] border-t border-white/10 shadow-[0_-24px_60px_rgba(0,0,0,0.35)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-10 space-y-14">
        {/* Top Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-[#E8E4E0]/75">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Available for new work</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06]">
              Need something built?
              <span className="block text-[#E8E4E0]/55 mt-1">Let&apos;s make it happen.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="group inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#E8E4E0] text-[#1A1818] hover:bg-white text-sm font-semibold transition-transform hover:scale-[1.02] cursor-pointer"
            >
              <span>Hire me</span>
              <span className="w-8 h-8 rounded-full bg-[#1A1818] text-[#E8E4E0] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onViewWork}
              className="px-5 py-3 rounded-full border border-white/20 hover:border-white/45 text-sm font-semibold text-[#E8E4E0] transition-colors cursor-pointer"
            >
              See my work
            </button>

            <button
              type="button"
              onClick={downloadResume}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/20 hover:border-white/45 text-sm font-semibold text-[#E8E4E0] transition-colors cursor-pointer"
              aria-label="Download CV (PDF)"
            >
              <Download className="w-4 h-4" />
              <span>CV</span>
            </button>
          </div>
        </div>

        {/* 3 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-[#E8E4E0]/45">
              Door Pages
            </div>
            <ul className="space-y-2 text-[#E8E4E0]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDoor('web')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Web Systems
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDoor('ai')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  AI &amp; Vision
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDoor('research')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Research &amp; RL
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDoor('skills')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Skills &amp; Stack
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-[#E8E4E0]/45">
              Navigation
            </div>
            <ul className="space-y-2 text-[#E8E4E0]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home &amp; Calendar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('works')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Colored Doors Wall
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  My Story &amp; Timeline
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={downloadResume}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Download Resume (CV)
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-[#E8E4E0]/45">
              Direct Contact
            </div>
            <ul className="space-y-2 text-[#E8E4E0]/80">
              {personal.email && (
                <li>
                  <a href={`mailto:${personal.email}`} className="hover:text-white transition-colors">
                    {personal.email}
                  </a>
                </li>
              )}
              {personal.github && (
                <li>
                  <a
                    href={personal.github}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub (@sami731-star)
                  </a>
                </li>
              )}
              {personal.linkedin && (
                <li>
                  <a
                    href={personal.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn Profile
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright + Wordmark */}
        <div className="pt-8 border-t border-white/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#E8E4E0]/55 font-mono">
            <span>
              © {new Date().getFullYear()} {personal.name}. Built in Dhaka, Bangladesh.
            </span>
            <span>{personal.university} · Dept. of CSE</span>
          </div>

          <div
            className="text-center font-bold tracking-[-0.04em] leading-none select-none text-[clamp(2.4rem,9vw,7.5rem)] text-[#E8E4E0]/[0.07] whitespace-nowrap overflow-hidden"
            aria-hidden="true"
          >
            OAKIMUL SAMI
          </div>
        </div>
      </div>

      {/* Scroll-Progress Ring Back to Top */}
      {showTop && (
        <button
          id="topButton"
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          className="fixed bottom-6 right-5 sm:right-7 z-40 w-12 h-12 rounded-full bg-[#1A1818]/90 text-[#E8E4E0] border border-white/15 shadow-xl backdrop-blur-md flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="rgba(232,228,224,0.16)"
              strokeWidth="2"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#E8E4E0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <ArrowUp className="w-4 h-4 relative z-10" />
        </button>
      )}
    </footer>
  );
};
