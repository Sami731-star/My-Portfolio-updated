import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ColorRevealPortrait } from '../components/ColorRevealPortrait';
import { ArrowRight, Maximize2 } from 'lucide-react';

interface HeroSectionProps {
  onOpenPhotoLightbox: () => void;
  onOpenAbilityCard: () => void;
  onOpenInquiry: () => void;
  onViewWork: () => void;
}

const FLIP_ROLES = [
  'Web Developer',
  'App Developer',
  'AI Builder',
  'Problem Solver',
  'Researcher',
];

const RING_INDICES = Array.from({ length: 13 }, (_, i) => i);

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenPhotoLightbox,
  onOpenAbilityCard,
  onOpenInquiry,
  onViewWork,
}) => {
  const { personal, projects } = usePortfolio();
  const [roleIdx, setRoleIdx] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFlipping(true);
      setRoleIdx((prev) => (prev + 1) % FLIP_ROLES.length);
      setTimeout(() => setIsFlipping(false), 550);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const cycleRoleManual = () => {
    setIsFlipping(true);
    setRoleIdx((prev) => (prev + 1) % FLIP_ROLES.length);
    setTimeout(() => setIsFlipping(false), 550);
  };

  return (
    <section
      id="home"
      className="relative z-20 rounded-b-[2rem] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.22)] overflow-hidden min-h-[100svh] flex flex-col justify-end"
      style={{
        background:
          'radial-gradient(115% 88% at 62% 28%, var(--hero-from) 0%, var(--hero-mid) 52%, var(--hero-to) 100%)',
      }}
    >
      {/* Massive Bottom-Flush Cutout Portrait (Desktop Right Half) */}
      {personal.avatarUrl && (
        <div className="hidden lg:block group absolute bottom-0 right-[2%] xl:right-[5%] w-[52%] xl:w-[50%] max-w-[760px] h-[91svh] max-h-[840px] z-10">
          <ColorRevealPortrait
            src={personal.avatarUrl}
            alt={personal.name}
            onClick={onOpenPhotoLightbox}
            fit="contain"
          />

          {/* Discreet Top-Right View Full Photo Button (Hover / Focus) */}
          <div className="absolute top-[16%] right-6 z-20 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={onOpenPhotoLightbox}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-black/55 text-white hover:bg-black/85 backdrop-blur-md transition-colors cursor-pointer"
              title="View full photo"
              aria-label="View full photo"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Signature Dark "My ability card" Pill floating over lower-left jacket */}
          <button
            type="button"
            onClick={onOpenAbilityCard}
            className="absolute bottom-[13%] left-[12%] xl:left-[14%] z-20 inline-flex items-center px-5 py-2.5 rounded-full bg-[#1A1818]/92 hover:bg-[#1A1818] text-[#F2EEEA] border border-white/15 backdrop-blur-md text-[13px] font-semibold tracking-tight transition-all duration-200 hover:scale-[1.04] cursor-pointer shadow-[0_14px_30px_rgba(0,0,0,0.42)] whitespace-nowrap"
          >
            My ability card
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-24 sm:pt-28 flex-1 flex flex-col justify-center lg:justify-center lg:pointer-events-none">
        <div className="max-w-xl lg:max-w-[560px] xl:max-w-[600px] space-y-5 sm:space-y-6 text-left py-6 lg:py-0 lg:pointer-events-auto">
          {/* Quiet minimal eyebrow matching screenshot */}
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--foreground)]/62">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--foreground)]/45 shrink-0" aria-hidden="true" />
            <span>{personal.university} · CSE</span>
          </div>

          {/* Display Title + 13-Ring 3D Flip Desk Calendar */}
          <h1 className="text-[2.7rem] sm:text-[3.8rem] lg:text-[4.4rem] xl:text-[4.8rem] font-bold tracking-[-0.035em] leading-[1.04] text-[var(--foreground)]">
            <span className="block">Hi, I&apos;m {personal.name.split(' ')[0]}.</span>
            <span
              className="block font-medium"
              style={{ color: 'rgba(var(--fg-rgb), 0.48)' }}
            >
              I am a
            </span>
            <span className="block mt-3 sm:mt-4">
              <button
                type="button"
                onClick={cycleRoleManual}
                className="cal-wrap text-left focus:outline-none cursor-pointer group"
                title="Click to flip role"
                aria-label={`Current role: ${FLIP_ROLES[roleIdx]}. Click to switch`}
              >
                <span className="cal-body">
                  <span className="cal-stand" />
                  <span className="cal-rings" aria-hidden="true">
                    {RING_INDICES.map((i) => (
                      <i key={i} />
                    ))}
                  </span>
                  <span className={`cal-page ${isFlipping ? 'flipping' : ''}`}>
                    <span className="cal-holes" aria-hidden="true">
                      {RING_INDICES.map((i) => (
                        <i key={i} />
                      ))}
                    </span>
                    <span className="relative w-full h-full flex items-center pr-8">
                      <span className="text-[0.68em] sm:text-[0.72em] font-bold tracking-[-0.035em]">
                        {FLIP_ROLES[roleIdx]}
                      </span>
                      <span className="absolute right-0 bottom-0.5 text-[0.17em] font-mono font-medium text-[#9A918B] tracking-[0.06em] tabular-nums">
                        {String(roleIdx + 1).padStart(2, '0')} / {String(FLIP_ROLES.length).padStart(2, '0')}
                      </span>
                    </span>
                  </span>
                </span>
              </button>
            </span>
          </h1>

          {/* Clean Dual Pill CTA Row matching screenshot */}
          <div className="pt-4 sm:pt-5 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="group inline-flex items-center gap-3.5 pl-6 pr-2 py-2 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-[1.02] cursor-pointer shadow-lg shadow-black/15"
              style={{
                background: 'var(--btn-bg)',
                color: 'var(--btn-fg)',
              }}
            >
              <span>Hire me</span>
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5"
                style={{
                  background: 'var(--btn-badge-bg)',
                  color: 'var(--btn-badge-fg)',
                }}
              >
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onViewWork}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium border transition-colors cursor-pointer hover:border-[var(--foreground)]/35"
              style={{
                background: 'var(--chip-bg)',
                borderColor: 'var(--chip-line)',
                color: 'var(--foreground)',
              }}
              aria-label={`See my work (${projects.length} projects)`}
            >
              <span>See my work</span>
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Portrait (Bottom-Flush below headline) */}
        {personal.avatarUrl && (
          <div className="lg:hidden relative w-full max-w-[440px] mx-auto h-[380px] sm:h-[460px] mt-4 pointer-events-auto">
            <ColorRevealPortrait
              src={personal.avatarUrl}
              alt={personal.name}
              onClick={onOpenPhotoLightbox}
              fit="contain"
            />
            <button
              type="button"
              onClick={onOpenAbilityCard}
              className="absolute bottom-6 left-4 z-20 inline-flex items-center px-4 py-2 rounded-full bg-[#1A1818]/92 text-[#F2EEEA] border border-white/15 backdrop-blur-md text-xs font-semibold cursor-pointer shadow-lg"
            >
              My ability card
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
