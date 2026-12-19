import React, { useState, useRef, useEffect, useId } from 'react';

interface PullCordProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  introReady?: boolean;
}

export const PullCord: React.FC<PullCordProps> = ({
  theme,
  onToggleTheme,
  introReady = true,
}) => {
  const gradId = useId();
  const cordId = useId();

  const [pullOffset, setPullOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasDropped, setHasDropped] = useState(false);

  const swingPivotRef = useRef<HTMLDivElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    toggled: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    toggled: false,
  });

  // Damped harmonic pendulum state (runs smoothly at 60fps with zero React re-renders)
  const physRef = useRef({
    angle: 0,
    angVel: 0,
    targetAngle: 0,
    stretch: 0,
    curveX: 0,
  });

  // Trigger ceiling drop + natural pendulum swing when preloader finishes
  useEffect(() => {
    if (!introReady) return;
    const t = setTimeout(() => {
      setHasDropped(true);
      physRef.current.angle = -13;
      physRef.current.angVel = 2.6;
    }, 120);
    return () => clearTimeout(t);
  }, [introReady]);

  // Real-time pendulum physics loop
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;

    const tick = () => {
      const p = physRef.current;

      if (!dragRef.current.active) {
        // Spring restoring torque back to 0° + light air damping
        const force = -0.068 * p.angle;
        p.angVel = (p.angVel + force) * 0.945;
        p.angle += p.angVel;
      } else {
        p.angle += (p.targetAngle - p.angle) * 0.25;
      }

      // Curve rope slightly counter to angular velocity for realistic whip
      const targetCurve = Math.max(-10, Math.min(10, -p.angVel * 3.2 - p.angle * 0.22));
      p.curveX += (targetCurve - p.curveX) * 0.18;

      if (swingPivotRef.current) {
        swingPivotRef.current.style.transform = `rotate(${p.angle.toFixed(2)}deg)`;
      }

      if (svgPathRef.current) {
        const len = 175 + p.stretch;
        svgPathRef.current.setAttribute(
          'd',
          `M 24 0 Q ${(24 + p.curveX).toFixed(2)} ${(len * 0.54).toFixed(1)} 24 ${len.toFixed(1)}`
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      toggled: false,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active) return;

    const dy = Math.max(0, Math.min(38, e.clientY - dragRef.current.startY));
    const dx = e.clientX - dragRef.current.startX;

    setPullOffset(dy);
    physRef.current.stretch = dy;
    physRef.current.targetAngle = Math.max(-22, Math.min(22, -dx * 0.26));

    if (dy >= 18 && !dragRef.current.toggled) {
      dragRef.current.toggled = true;
      onToggleTheme();
      physRef.current.angVel += 1.6;
    }
  };

  const releaseCord = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active) return;

    if (!dragRef.current.toggled) {
      onToggleTheme();
      physRef.current.angVel += (Math.random() > 0.5 ? 1 : -1) * 2.1;
    } else {
      physRef.current.angVel += 1.8;
    }

    try {
      if (
        dragRef.current.pointerId !== null &&
        e.currentTarget.hasPointerCapture(dragRef.current.pointerId)
      ) {
        e.currentTarget.releasePointerCapture(dragRef.current.pointerId);
      }
    } catch {
      // ignore
    }

    dragRef.current.active = false;
    setIsDragging(false);
    setPullOffset(0);
    physRef.current.stretch = 0;
    physRef.current.targetAngle = 0;
  };

  const handleHoverNudge = () => {
    if (dragRef.current.active) return;
    physRef.current.angVel += 0.95;
  };

  const cordHeight = 175 + pullOffset;

  return (
    <div
      className="fixed top-0 right-4 sm:right-8 z-50 flex flex-col items-center select-none pointer-events-none"
      style={{
        transform: hasDropped ? 'translateY(0)' : 'translateY(-245px)',
        transition: 'transform 780ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      aria-hidden="false"
    >
      {/* Subtle Brass Ceiling Grommet */}
      <div
        className="w-4 h-1.5 rounded-b-full shadow-sm"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(90deg, #9C7947, #F2D79B, #8E6D3B)'
              : 'linear-gradient(90deg, #4B3829, #8C6847, #3B2B1E)',
        }}
      />

      {/* Swing Pivot */}
      <div
        ref={swingPivotRef}
        style={{ transformOrigin: '50% 0%' }}
        className="flex flex-col items-center"
      >
        <button
          type="button"
          onMouseEnter={handleHoverNudge}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={releaseCord}
          onPointerCancel={releaseCord}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggleTheme();
              physRef.current.angVel += 2.2;
            }
          }}
          title={theme === 'dark' ? 'Pull cord for light mode' : 'Pull cord for dark mode'}
          aria-label={`Pull lamp cord to switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="pointer-events-auto group relative flex flex-col items-center focus:outline-none cursor-grab active:cursor-grabbing px-2 pb-2"
        >
          {/* Flexible Curved Cord SVG */}
          <svg
            width="48"
            height={cordHeight}
            viewBox={`0 0 48 ${cordHeight}`}
            className="overflow-visible -mx-4 block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={cordId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop
                  offset="0%"
                  stopColor={theme === 'dark' ? 'rgba(229, 198, 138, 0.35)' : 'rgba(130, 88, 52, 0.45)'}
                />
                <stop
                  offset="100%"
                  stopColor={theme === 'dark' ? '#E9CB92' : '#7D5130'}
                />
              </linearGradient>
            </defs>
            <path
              ref={svgPathRef}
              d={`M 24 0 Q 24 ${cordHeight * 0.54} 24 ${cordHeight}`}
              fill="none"
              stroke={`url(#${cordId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>

          {/* Turned Walnut / Champagne-Brass Teardrop Lamp Pull Pendant */}
          <div
            className="relative -mt-1 flex flex-col items-center"
            style={{
              transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <svg
              width="24"
              height="38"
              viewBox="0 0 24 38"
              className="drop-shadow-[0_8px_12px_rgba(0,0,0,0.32)] group-hover:scale-105 transition-transform duration-200"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={gradId} cx="36%" cy="56%" r="62%">
                  {theme === 'dark' ? (
                    <>
                      <stop offset="0%" stopColor="#FFF4D6" />
                      <stop offset="35%" stopColor="#DFB668" />
                      <stop offset="78%" stopColor="#94682D" />
                      <stop offset="100%" stopColor="#523614" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#E4A76E" />
                      <stop offset="38%" stopColor="#A96432" />
                      <stop offset="78%" stopColor="#6C3B19" />
                      <stop offset="100%" stopColor="#3B1E0B" />
                    </>
                  )}
                </radialGradient>
              </defs>

              {/* Top Brass Collar Ring */}
              <rect
                x="9"
                y="0"
                width="6"
                height="4"
                rx="2"
                fill={theme === 'dark' ? '#E9CB82' : '#A97B48'}
              />

              {/* Sculpted Teardrop Acorn Weight */}
              <path
                d="M 12 3.5 C 14.2 8.5, 20.5 16.5, 20.5 24.5 C 20.5 31.2, 16.7 36, 12 36 C 7.3 36, 3.5 31.2, 3.5 24.5 C 3.5 16.5, 9.8 8.5, 12 3.5 Z"
                fill={`url(#${gradId})`}
              />

              {/* Turned Specular Wood/Brass Highlight */}
              <path
                d="M 8.4 18.5 C 7.6 22.8, 7.8 27.6, 9.6 31.2"
                fill="none"
                stroke="rgba(255, 248, 230, 0.42)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Subtle Hover Action Label */}
          <span className="mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono tracking-tight bg-[var(--foreground)] text-[var(--background)] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
            {theme === 'dark' ? 'Lights on' : 'Lights off'}
          </span>
        </button>
      </div>
    </div>
  );
};
