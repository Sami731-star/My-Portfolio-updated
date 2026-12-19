import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

interface IntroPreloaderProps {
  onComplete: () => void;
}

const STACK_PILLS = [
  {
    label: 'Oakimul Sami',
    bg: 'linear-gradient(180deg, #1E1C1D 0%, #121011 100%)',
    text: '#EDE8E3',
    border: 'rgba(255, 255, 255, 0.08)',
  },
  {
    label: 'Web Systems',
    bg: 'linear-gradient(180deg, #273B5E 0%, #1A2842 100%)',
    text: '#F2EFEA',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  {
    label: 'AI & Vision',
    bg: 'linear-gradient(180deg, #4A3347 0%, #332231 100%)',
    text: '#F2EFEA',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  {
    label: 'Research & RL',
    bg: 'linear-gradient(180deg, #68755E 0%, #4E5946 100%)',
    text: '#F4F1EC',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  {
    label: 'Skills & Stack',
    bg: 'linear-gradient(180deg, #9C6245 0%, #7B4A31 100%)',
    text: '#F6F1EA',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  {
    label: 'Problem Solving',
    bg: 'linear-gradient(180deg, #CEC3BE 0%, #AFA39E 100%)',
    text: '#1E1A19',
    border: 'rgba(255, 255, 255, 0.25)',
  },
];

export const IntroPreloader: React.FC<IntroPreloaderProps> = ({ onComplete }) => {
  const { personal } = usePortfolio();
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsDone(true);
      onComplete();
      return;
    }

    document.body.style.overflow = 'hidden';

    let rafId = 0;
    const startTs = performance.now();
    const COUNT_DURATION = 1150;
    const HOLD_AT_100 = 160;
    const EXIT_DURATION = 520;

    let exitTriggered = false;

    const tick = (now: number) => {
      const elapsed = now - startTs;

      if (elapsed < COUNT_DURATION) {
        const t = elapsed / COUNT_DURATION;
        // Smooth easeInOutQuart count from 0 to 100
        const eased =
          t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
        setProgress(Math.min(100, Math.round(eased * 100)));
        rafId = requestAnimationFrame(tick);
      } else if (elapsed < COUNT_DURATION + HOLD_AT_100) {
        setProgress(100);
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        if (!exitTriggered) {
          exitTriggered = true;
          setIsExiting(true);
          onComplete();
        }
        if (elapsed < COUNT_DURATION + HOLD_AT_100 + EXIT_DURATION) {
          rafId = requestAnimationFrame(tick);
        } else {
          document.body.style.overflow = 'unset';
          setIsDone(true);
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = 'unset';
    };
  }, [onComplete]);

  if (isDone) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col justify-between p-6 sm:p-10 select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
      style={{
        background:
          'radial-gradient(45% 65% at 0% 50%, rgba(164, 96, 52, 0.22) 0%, transparent 72%), radial-gradient(45% 65% at 100% 50%, rgba(164, 96, 52, 0.22) 0%, transparent 72%), linear-gradient(180deg, #0D0B0A 0%, #080706 100%)',
      }}
      aria-hidden="true"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium tracking-wide">
        <div className="text-[#EAE4DD]">
          <span>{personal.name}</span>
          <span className="mx-1.5 text-[#EAE4DD]/35">·</span>
          <span className="text-[#EAE4DD]/55">Portfolio</span>
        </div>
        <div className="hidden sm:block text-[#EAE4DD]/45 tracking-wide">
          Web · AI · Research · CSE
        </div>
      </div>

      {/* Center 6 Stacked Door-Palette Pills */}
      <div className="flex items-center justify-center my-auto">
        <div
          className={`flex flex-col items-center -space-y-[3px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExiting ? 'scale-105 opacity-0 -translate-y-5' : 'scale-100 opacity-100'
          }`}
        >
          {STACK_PILLS.map((pill, idx) => {
            const threshold = idx * 12;
            const visible = progress >= threshold;
            return (
              <div
                key={pill.label}
                style={{
                  background: pill.bg,
                  color: pill.text,
                  borderColor: pill.border,
                  boxShadow:
                    '0 12px 24px -10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.14)',
                  transitionDelay: `${idx * 30}ms`,
                }}
                className={`w-[230px] sm:w-[270px] h-[42px] sm:h-[46px] rounded-full border flex items-center px-6 text-[13px] sm:text-[14px] font-medium tracking-tight transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  visible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-3 scale-95'
                }`}
              >
                <span className="truncate">{idx === 0 ? personal.name : pill.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Counter & Progress Line */}
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#EAE4DD]/45">
            Opening up the doors
          </div>
          <div className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F5F1EC] font-mono tabular-nums leading-none">
            {String(progress).padStart(3, '0')}
          </div>
        </div>

        <div className="w-28 sm:w-44 h-[2px] bg-white/15 rounded-full overflow-hidden mb-1.5">
          <div
            className="h-full bg-[#F5F1EC] rounded-full transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
