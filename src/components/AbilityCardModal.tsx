import React, { useState, useEffect, useRef, useId } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { X } from 'lucide-react';

interface AbilityCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenInquiry?: () => void;
}

interface StatRow {
  label: string;
  score: number;
}

interface CanvasEmber {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  phase: number;
  waveAmp: number;
  alpha: number;
  depth: number; // 0.3 (far) .. 1.0 (near)
  hue: 'gold' | 'amber' | 'warm';
  blurry: boolean;
}

interface PortraitBokeh {
  left: string;
  top: string;
  size: number;
  color: string;
  dur: string;
  delay: string;
}

const PORTRAIT_BOKEH: PortraitBokeh[] = [
  { left: '14%', top: '20%', size: 28, color: 'rgba(255, 224, 150, 0.38)', dur: '5.6s', delay: '0s' },
  { left: '76%', top: '18%', size: 34, color: 'rgba(255, 194, 120, 0.32)', dur: '6.8s', delay: '-1.5s' },
  { left: '22%', top: '64%', size: 24, color: 'rgba(195, 232, 255, 0.28)', dur: '6.2s', delay: '-2.8s' },
  { left: '80%', top: '62%', size: 30, color: 'rgba(255, 195, 228, 0.28)', dur: '7.1s', delay: '-0.9s' },
  { left: '48%', top: '12%', size: 22, color: 'rgba(255, 242, 198, 0.36)', dur: '5.2s', delay: '-3.4s' },
  { left: '62%', top: '44%', size: 26, color: 'rgba(255, 214, 130, 0.3)', dur: '6.5s', delay: '-2.1s' },
];

const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 26 26"
      className={`w-6 h-6 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF6D6" />
          <stop offset="48%" stopColor="#E4C16B" />
          <stop offset="100%" stopColor="#9C752D" />
        </linearGradient>
      </defs>
      <path
        d="M3 22 C3 9 9 3 22 3 M6 15 C6 9 9 6 15 6"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="2.1" fill="#FFF3CF" />
      <circle cx="19" cy="4.5" r="1.2" fill="#E3C270" />
      <circle cx="4.5" cy="19" r="1.2" fill="#E3C270" />
    </svg>
  );
};

type IntroPhase = 'loading' | 'revealing' | 'ready';

export const AbilityCardModal: React.FC<AbilityCardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { personal } = usePortfolio();

  const [phase, setPhase] = useState<IntroPhase>('loading');
  const [loadPct, setLoadPct] = useState(0);
  const [burnPct, setBurnPct] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragLayerRef = useRef<HTMLDivElement>(null);
  const card3dRef = useRef<HTMLDivElement>(null);
  const glareFrontRef = useRef<HTMLDivElement>(null);
  const glareBackRef = useRef<HTMLDivElement>(null);

  // Physics state stored in refs for zero-lag 60fps damped spring loop
  const physicsRef = useRef({
    targetRotY: 0,
    targetRotX: 0,
    curRotY: 0,
    curRotX: 0,
    hoverRotY: 0,
    hoverRotX: 0,
    curHoverRotY: 0,
    curHoverRotX: 0,
    targetShiftX: 0,
    targetShiftY: 0,
    curShiftX: 0,
    curShiftY: 0,
    targetParallaxX: 0,
    targetParallaxY: 0,
    curParallaxX: 0,
    curParallaxY: 0,
    glareX: 50,
    glareY: 50,
    glareActive: false,
  });

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startRotY: number;
    startRotX: number;
    moved: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startRotY: 0,
    startRotX: 0,
    moved: 0,
  });

  // Orchestrate 00:00 Loader -> 00:01 Silhouette -> 00:02 Golden Burn Wipe -> 00:03 Ready
  useEffect(() => {
    if (!isOpen) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.style.overflow = 'hidden';

    physicsRef.current = {
      targetRotY: 0,
      targetRotX: 0,
      curRotY: 0,
      curRotX: 0,
      hoverRotY: 0,
      hoverRotX: 0,
      curHoverRotY: 0,
      curHoverRotX: 0,
      targetShiftX: 0,
      targetShiftY: 0,
      curShiftX: 0,
      curShiftY: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
      curParallaxX: 0,
      curParallaxY: 0,
      glareX: 50,
      glareY: 50,
      glareActive: false,
    };
    setIsDragging(false);

    if (reducedMotion) {
      setLoadPct(100);
      setBurnPct(1);
      setPhase('ready');
      return () => {
        document.body.style.overflow = 'unset';
      };
    }

    setPhase('loading');
    setLoadPct(0);
    setBurnPct(0);

    let rafId = 0;
    const startTs = performance.now();
    const LOAD_DURATION = 780;
    const SILHOUETTE_HOLD = 240;
    const BURN_DURATION = 1150;

    const tick = (now: number) => {
      const elapsed = now - startTs;

      if (elapsed < LOAD_DURATION) {
        const t = Math.min(1, elapsed / LOAD_DURATION);
        const eased = 1 - Math.pow(1 - t, 3);
        setLoadPct(Math.round(eased * 100));
        rafId = requestAnimationFrame(tick);
      } else if (elapsed < LOAD_DURATION + SILHOUETTE_HOLD) {
        setLoadPct(100);
        setPhase('revealing');
        setBurnPct(0);
        rafId = requestAnimationFrame(tick);
      } else if (elapsed < LOAD_DURATION + SILHOUETTE_HOLD + BURN_DURATION) {
        setPhase('revealing');
        const bt = (elapsed - LOAD_DURATION - SILHOUETTE_HOLD) / BURN_DURATION;
        const easedBurn = bt < 0.5 ? 2 * bt * bt : 1 - Math.pow(-2 * bt + 2, 2) / 2;
        setBurnPct(easedBurn);
        rafId = requestAnimationFrame(tick);
      } else {
        setBurnPct(1);
        setPhase('ready');
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // 60fps Canvas Depth-of-Field Golden Embers & Bokeh Sky + Spring Card Physics Loop
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (canvas) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    // Build 78 atmospheric particles across 3 depth planes (bokeh orbs, mid embers, crisp sparks)
    const particles: CanvasEmber[] = Array.from({ length: 78 }, (_, idx) => {
      const isBokeh = idx < 16;
      const depth = isBokeh ? 0.35 + Math.random() * 0.45 : 0.45 + Math.random() * 0.55;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isBokeh ? 4.5 + Math.random() * 8.5 : 1.0 + Math.random() * 2.6,
        speedY: (isBokeh ? 0.14 : 0.28) + Math.random() * (isBokeh ? 0.28 : 0.62),
        speedX: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        waveAmp: 0.25 + Math.random() * 0.55,
        alpha: isBokeh ? 0.16 + Math.random() * 0.28 : 0.35 + Math.random() * 0.65,
        depth,
        hue: idx % 5 === 0 ? 'warm' : idx % 3 === 0 ? 'amber' : 'gold',
        blurry: isBokeh,
      };
    });

    let rafId = 0;

    const frame = (now: number) => {
      const p = physicsRef.current;

      // 1. Damped Spring Card Physics
      const lerpFactor = dragRef.current.active ? 0.22 : 0.11;
      p.curRotY += (p.targetRotY - p.curRotY) * lerpFactor;
      p.curRotX += (p.targetRotX - p.curRotX) * lerpFactor;
      p.curHoverRotY += (p.hoverRotY - p.curHoverRotY) * 0.09;
      p.curHoverRotX += (p.hoverRotX - p.curHoverRotX) * 0.09;
      p.curShiftX += (p.targetShiftX - p.curShiftX) * 0.14;
      p.curShiftY += (p.targetShiftY - p.curShiftY) * 0.14;
      p.curParallaxX += (p.targetParallaxX - p.curParallaxX) * 0.08;
      p.curParallaxY += (p.targetParallaxY - p.curParallaxY) * 0.08;

      const floatY = reducedMotion ? 0 : Math.sin(now * 0.00145) * 5.5;
      const floatRotY = reducedMotion ? 0 : Math.sin(now * 0.00105) * 2.2;
      const floatRotX = reducedMotion ? 0 : Math.cos(now * 0.00125) * 1.4;

      if (dragLayerRef.current) {
        dragLayerRef.current.style.transform = `translate3d(${p.curShiftX.toFixed(
          2
        )}px, ${(p.curShiftY + floatY).toFixed(2)}px, 0)`;
      }

      if (card3dRef.current) {
        const rx = p.curRotX + p.curHoverRotX + floatRotX;
        const ry = p.curRotY + p.curHoverRotY + floatRotY;
        card3dRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
          2
        )}deg)`;
      }

      if (glareFrontRef.current) {
        glareFrontRef.current.style.opacity = p.glareActive ? '0.62' : '0.22';
        glareFrontRef.current.style.background = `radial-gradient(circle at ${p.glareX}% ${p.glareY}%, rgba(255, 245, 210, 0.62) 0%, rgba(250, 204, 118, 0.2) 30%, transparent 66%)`;
      }

      if (glareBackRef.current) {
        glareBackRef.current.style.opacity = p.glareActive ? '0.4' : '0.12';
        glareBackRef.current.style.background = `radial-gradient(circle at ${100 - p.glareX}% ${p.glareY}%, rgba(255, 228, 158, 0.36), transparent 62%)`;
      }

      // 2. Render Atmospheric Bokeh & Golden Ember Field
      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const item = particles[i];
          if (!reducedMotion) {
            item.y -= item.speedY;
            item.x += item.speedX + Math.sin(now * 0.0009 + item.phase) * item.waveAmp;

            if (item.y < -30) {
              item.y = height + 30;
              item.x = Math.random() * width;
            }
            if (item.x < -30) item.x = width + 30;
            if (item.x > width + 30) item.x = -30;
          }

          const px = item.x + p.curParallaxX * item.depth * 24;
          const py = item.y + p.curParallaxY * item.depth * 24;
          const twinkle = reducedMotion
            ? 1
            : 0.72 + 0.28 * Math.sin(now * 0.0028 + item.phase * 2.1);
          const a = Math.max(0.05, Math.min(1, item.alpha * twinkle));

          const rgb =
            item.hue === 'warm'
              ? '234, 130, 42'
              : item.hue === 'amber'
              ? '247, 178, 66'
              : '255, 226, 148';

          if (item.blurry) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, item.radius * 2.4);
            grad.addColorStop(0, `rgba(${rgb}, ${a})`);
            grad.addColorStop(0.45, `rgba(${rgb}, ${a * 0.45})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, item.radius * 2.4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, item.radius * 2.2);
            grad.addColorStop(0, `rgba(255, 248, 225, ${a})`);
            grad.addColorStop(0.4, `rgba(${rgb}, ${a * 0.8})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, item.radius * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.key === ' ' || e.key === 'Enter') && phase === 'ready') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          const nearest = Math.round(physicsRef.current.targetRotY / 180) * 180;
          physicsRef.current.targetRotY = nearest + 180;
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, phase]);

  if (!isOpen) return null;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.active || phase !== 'ready') return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    physicsRef.current.hoverRotY = nx * 24;
    physicsRef.current.hoverRotX = -ny * 18;
    physicsRef.current.targetParallaxX = -nx;
    physicsRef.current.targetParallaxY = -ny;
    physicsRef.current.glareX = Math.max(0, Math.min(100, (nx + 0.5) * 100));
    physicsRef.current.glareY = Math.max(0, Math.min(100, (ny + 0.5) * 100));
    physicsRef.current.glareActive = true;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'ready') return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRotY: physicsRef.current.targetRotY,
      startRotX: physicsRef.current.targetRotX,
      moved: 0,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'ready') return;
    const ds = dragRef.current;
    if (!ds.active) return;

    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    ds.moved = Math.hypot(dx, dy);

    // Fluid 3D card spin + elastic positional drag
    physicsRef.current.targetRotY = ds.startRotY + dx * 0.62;
    physicsRef.current.targetRotX = Math.max(-26, Math.min(26, ds.startRotX - dy * 0.34));
    physicsRef.current.targetShiftX = Math.max(-110, Math.min(110, dx * 0.36));
    physicsRef.current.targetShiftY = Math.max(-80, Math.min(80, dy * 0.36));

    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    physicsRef.current.targetParallaxX = -nx * 1.4;
    physicsRef.current.targetParallaxY = -ny * 1.4;
    physicsRef.current.glareX = Math.max(0, Math.min(100, (nx + 0.5) * 100));
    physicsRef.current.glareY = Math.max(0, Math.min(100, (ny + 0.5) * 100));
    physicsRef.current.glareActive = true;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragRef.current;
    if (!ds.active) return;

    const wasClick = ds.moved < 7;
    ds.active = false;
    setIsDragging(false);

    // Elastic spring back to center after drag
    physicsRef.current.targetShiftX = 0;
    physicsRef.current.targetShiftY = 0;
    physicsRef.current.targetRotX = 0;

    try {
      if (ds.pointerId !== null && e.currentTarget.hasPointerCapture(ds.pointerId)) {
        e.currentTarget.releasePointerCapture(ds.pointerId);
      }
    } catch {
      // ignore
    }

    if (wasClick) {
      const nearestHalf = Math.round(physicsRef.current.targetRotY / 180) * 180;
      physicsRef.current.targetRotY = nearestHalf + 180;
    }
  };

  const handleStageMouseLeave = () => {
    if (dragRef.current.active) return;
    physicsRef.current.hoverRotX = 0;
    physicsRef.current.hoverRotY = 0;
    physicsRef.current.targetParallaxX = 0;
    physicsRef.current.targetParallaxY = 0;
    physicsRef.current.glareActive = false;
  };

  const statRows: StatRow[] = [
    { label: 'Web Development', score: 90 },
    { label: 'AI & Computer Vision', score: 88 },
    { label: 'Backend & MySQL', score: 85 },
    { label: 'Research & RL', score: 82 },
  ];

  const renderDiamonds = (score: number) => {
    const filled = Math.round(score / 10);
    return (
      <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, idx) => (
          <span
            key={idx}
            className={`inline-block w-[5.5px] h-[5.5px] rotate-45 ${
              idx < filled
                ? 'bg-[#3C2B22] shadow-[0_0_2px_rgba(60,43,34,0.35)]'
                : 'border border-[#5A4537]/55 bg-transparent'
            }`}
          />
        ))}
      </span>
    );
  };

  const sweepRadius = burnPct * 148;
  const isRevealing = phase === 'revealing';

  return (
    <div
      className="ability-backdrop-in fixed inset-0 z-50 flex flex-col justify-between p-5 sm:p-7 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(75% 75% at 50% 48%, #221409 0%, #0D0805 56%, #020101 100%)',
        backdropFilter: 'blur(12px)',
      }}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${personal.name} Ability Card`}
    >
      {/* Volumetric Pulsing Amber Nebula Behind Card */}
      <div
        className={`ability-aura-pulse pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] sm:w-[680px] sm:h-[680px] rounded-full transition-opacity duration-700 ${
          phase === 'loading' ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(242, 166, 58, 0.22) 0%, rgba(186, 98, 28, 0.1) 42%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* 60fps Depth-of-Field Canvas Embers & Bokeh Sky */}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          phase === 'loading' ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      />

      {/* Top Bar */}
      <div
        className="relative z-20 flex items-center justify-between w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`leading-tight transition-opacity duration-500 ${
            phase === 'loading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#E8D7B9]/85">
            {personal.name}
          </div>
          <div className="text-[11px] italic text-[#E8E4E0]/55 mt-0.5">Ability card</div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/75 hover:bg-black border border-white/20 text-[#E8E4E0] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Close ability card"
        >
          <X className="w-3.5 h-3.5" />
          <span>Close</span>
        </button>
      </div>

      {/* Stage Center */}
      <div className="relative z-10 flex-1 flex items-center justify-center">
        {/* PHASE 1: 00:00 MINIMAL LOADER */}
        {phase === 'loading' && (
          <div
            className="w-[260px] sm:w-[330px] flex flex-col items-center gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.28em] text-[#F1E8DA]">
              {personal.name}
            </div>
            <div className="w-full h-[1.5px] bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C89F4B] via-[#FFE9AD] to-[#E6C16C]"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <div className="w-full flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-[#B8A996] tabular-nums">
              <span>Loading the card</span>
              <span>{loadPct}%</span>
            </div>
          </div>
        )}

        {/* PHASE 2 & 3: SILHOUETTE -> GOLDEN BURN WIPE -> 3D SPRING CARD */}
        {phase !== 'loading' && (
          <div
            className="ability-silhouette-in perspective-[1500px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              ref={dragLayerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`touch-none select-none will-change-transform ${
                phase === 'ready'
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-default'
              }`}
            >
              <div
                ref={card3dRef}
                className="ability-card-3d relative w-[306px] sm:w-[348px] aspect-[5/7.2] will-change-transform"
              >
                {/* BLACK CARD SILHOUETTE UNDERLAY DURING REVEAL */}
                {isRevealing && (
                  <div
                    className="absolute inset-0 rounded-[22px] bg-[#050403] pointer-events-none overflow-hidden"
                    style={{
                      boxShadow:
                        '0 0 44px rgba(242, 184, 75, 0.22), 0 32px 72px rgba(0, 0, 0, 0.9), inset 0 0 0 1px rgba(235, 190, 100, 0.14)',
                    }}
                  >
                    <div
                      className="absolute inset-3 rounded-[14px] border border-[#E5B85C]/12 opacity-40"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(245, 200, 105, 0.04) 0 1px, transparent 1px 10px)',
                      }}
                    />
                  </div>
                )}

                {/* ================= FRONT FACE ================= */}
                <div
                  className="ability-card-face absolute inset-0 rounded-[22px] p-[9px]"
                  style={{
                    clipPath: isRevealing
                      ? `circle(${sweepRadius}% at 15% 85%)`
                      : undefined,
                    background:
                      'linear-gradient(145deg, #FFF3CE 0%, #DFB967 24%, #FCE5A8 48%, #A67B33 75%, #F2D283 100%)',
                    boxShadow:
                      '0 0 44px rgba(246, 200, 108, 0.4), 0 34px 76px rgba(0, 0, 0, 0.88), inset 0 1px 2px rgba(255, 255, 255, 0.85)',
                  }}
                >
                  {/* Inner Textured Rose-Plum Card Body */}
                  <div
                    className="relative w-full h-full rounded-[15px] p-[11px] flex flex-col justify-between overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(120% 80% at 50% 18%, #987A7C 0%, #73585B 46%, #503A3D 100%)',
                      boxShadow: 'inset 0 0 0 1.5px rgba(255, 238, 195, 0.55)',
                    }}
                  >
                    {/* Holographic Pointer Foil Sheen */}
                    <div
                      ref={glareFrontRef}
                      className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
                      style={{ opacity: 0.22 }}
                    />

                    {/* Subtle Engraved Diagonal Texture */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(135deg, rgba(255,235,195,0.12) 0 1px, transparent 1px 8px)',
                      }}
                    />

                    {/* 4 Corner Filigree Flourishes */}
                    <CornerFiligree className="absolute top-1.5 left-1.5 z-10" />
                    <CornerFiligree className="absolute top-1.5 right-1.5 z-10 scale-x-[-1]" />
                    <CornerFiligree className="absolute bottom-1.5 left-1.5 z-10 scale-y-[-1]" />
                    <CornerFiligree className="absolute bottom-1.5 right-1.5 z-10 scale-[-1]" />

                    {/* Top Ornate Name Plaque */}
                    <div className="relative z-10 pt-0.5 px-2">
                      <div
                        className="mx-auto py-1.5 px-4 rounded-full border border-[#B88F45] text-center shadow-[0_3px_10px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.8)]"
                        style={{
                          background:
                            'linear-gradient(180deg, #FBF2DC 0%, #ECD7AE 55%, #DFC18C 100%)',
                        }}
                      >
                        <h3 className="text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] text-[#281E17] leading-tight truncate">
                          {personal.name}
                        </h3>
                      </div>
                    </div>

                    {/* Central Portrait Window with Rotating Prismatic Sunburst & Bokeh Behind Portrait */}
                    <div className="relative z-10 my-2 flex-1 min-h-0 rounded-[10px] p-[3px] bg-gradient-to-b from-[#FCE5A8] via-[#B48A41] to-[#6E4F1D] shadow-[0_8px_18px_rgba(0,0,0,0.45)]">
                      <div
                        className="relative w-full h-full rounded-[7px] overflow-hidden"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 42%, #473227 0%, #241918 58%, #140D0E 100%)',
                        }}
                      >
                        {/* Layer A (Behind Portrait): Animated Sunburst Rays + Bokeh Orbs */}
                        <div className="ability-portrait-rays z-0" aria-hidden="true" />
                        <div className="ability-portrait-rays-reverse z-0" aria-hidden="true" />
                        {PORTRAIT_BOKEH.map((orb, idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            className="ability-portrait-bokeh pointer-events-none absolute rounded-full blur-[2px] z-0"
                            style={
                              {
                                left: orb.left,
                                top: orb.top,
                                width: `${orb.size}px`,
                                height: `${orb.size}px`,
                                background: `radial-gradient(circle, ${orb.color} 0%, transparent 72%)`,
                                '--bdur': orb.dur,
                                '--bdelay': orb.delay,
                              } as React.CSSProperties
                            }
                          />
                        ))}

                        {/* Layer B: Portrait Photo OR Metallic OS Crest */}
                        {personal.avatarUrl ? (
                          <>
                            <img
                              src={personal.avatarUrl}
                              alt={personal.name}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              className="relative z-10 w-full h-full object-contain object-bottom scale-[1.08] origin-bottom drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
                            />
                            {/* Soft subtle glint around perimeter so face stays crisp */}
                            <div
                              className="pointer-events-none absolute inset-0 z-20 mix-blend-screen opacity-55"
                              style={{
                                WebkitMaskImage:
                                  'radial-gradient(circle at 50% 42%, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.45) 56%, #000 92%)',
                                maskImage:
                                  'radial-gradient(circle at 50% 42%, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.45) 56%, #000 92%)',
                              }}
                              aria-hidden="true"
                            >
                              <div className="ability-portrait-rays opacity-75" />
                            </div>
                          </>
                        ) : (
                          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center text-center p-4">
                            <div className="w-20 h-20 rounded-full border-2 border-[#DFB967]/85 bg-[#1B1315]/85 backdrop-blur-xs flex items-center justify-center shadow-[0_0_28px_rgba(235,190,98,0.45)]">
                              <span className="ability-gold-text text-3xl font-extrabold tracking-tight">
                                {personal.initials || 'OS'}
                              </span>
                            </div>
                            <span className="mt-2.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#F4DDA8]/90 drop-shadow">
                              {personal.university}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Narrow Subtitle Banner */}
                    <div className="relative z-10 mb-2 px-1">
                      <div
                        className="py-1 px-3 rounded-full border border-[#B88F45] text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                        style={{
                          background:
                            'linear-gradient(180deg, #FBF2DC 0%, #EAD3A8 100%)',
                        }}
                      >
                        <p className="text-[10px] font-semibold tracking-[0.11em] uppercase text-[#4B382B] truncate">
                          CSE Engineer · Full-Stack &amp; AI
                        </p>
                      </div>
                    </div>

                    {/* Parchment Stats Panel */}
                    <div
                      className="relative z-10 rounded-[12px] border border-[#B88F45] px-3.5 py-2.5 shadow-[0_5px_14px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.8)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #FAF0D8 0%, #EFE0BC 50%, #E5CE9E 100%)',
                      }}
                    >
                      <div className="space-y-1.5">
                        {statRows.map((row, idx) => (
                          <React.Fragment key={row.label}>
                            {idx === 2 && (
                              <div className="flex items-center gap-2 py-0.5 opacity-60">
                                <span className="flex-1 h-px bg-[#9C7843]/55" />
                                <span className="w-1.5 h-1.5 rotate-45 bg-[#9C7843]" />
                                <span className="flex-1 h-px bg-[#9C7843]/55" />
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2 text-[#2A1F18]">
                              <span className="text-[11px] sm:text-[11.5px] font-bold tracking-tight truncate">
                                {row.label}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                {renderDiamonds(row.score)}
                                <span className="text-[12.5px] font-extrabold font-mono tabular-nums w-5 text-right text-[#241A13]">
                                  {row.score}
                                </span>
                              </div>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Bottom 3-Column Metadata Strip */}
                    <div className="relative z-10 mt-2 px-1">
                      <div
                        className="grid grid-cols-3 divide-x divide-[#B88F45]/45 py-1.5 px-2 rounded-full border border-[#B88F45] text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                        style={{
                          background:
                            'linear-gradient(180deg, #FAF0D8 0%, #E6CFA0 100%)',
                        }}
                      >
                        <div className="px-1 truncate text-[9.5px] text-[#5C4636]">
                          based <strong className="text-[#231912] font-bold">Dhaka</strong>
                        </div>
                        <div className="px-1 truncate text-[9.5px] text-[#5C4636]">
                          works <strong className="text-[#231912] font-bold">Remotely</strong>
                        </div>
                        <div className="px-1 truncate text-[9.5px] text-[#5C4636]">
                          replies <strong className="text-[#231912] font-bold">&lt; 5 hrs</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* MOLTEN GOLDEN WIPE SHOCKWAVE ARC OVERLAY */}
                {isRevealing && sweepRadius > 1 && sweepRadius < 145 && (
                  <div
                    className="pointer-events-none absolute inset-[-2px] rounded-[24px] z-30"
                    style={{
                      background: `radial-gradient(circle at 15% 85%, transparent ${Math.max(
                        0,
                        sweepRadius - 3.5
                      )}%, rgba(255, 196, 74, 0.92) ${Math.max(
                        0,
                        sweepRadius - 1.1
                      )}%, rgba(255, 244, 198, 1) ${sweepRadius}%, rgba(232, 130, 26, 0.72) ${
                        sweepRadius + 1.4
                      }%, transparent ${sweepRadius + 4.2}%)`,
                      mixBlendMode: 'screen',
                    }}
                  />
                )}

                {/* ================= BACK FACE (PURE OBSIDIAN & GLOWING GOLD ASTROLABE WHEEL) ================= */}
                <div
                  className="ability-card-face ability-card-back absolute inset-0 rounded-[22px]"
                  style={{
                    opacity: phase === 'ready' ? 1 : 0,
                    background:
                      'radial-gradient(75% 65% at 50% 50%, #14100C 0%, #070504 68%, #030202 100%)',
                    boxShadow:
                      '0 0 42px rgba(246, 198, 102, 0.3), 0 34px 76px rgba(0, 0, 0, 0.9), inset 0 0 0 1.5px rgba(245, 206, 122, 0.78)',
                  }}
                >
                  {/* Subtle Inner Hairline Gold Border */}
                  <div
                    className="pointer-events-none absolute inset-[8px] rounded-[15px]"
                    style={{
                      border: '1px solid rgba(244, 200, 110, 0.34)',
                      boxShadow: 'inset 0 0 24px rgba(244, 192, 92, 0.08)',
                    }}
                  />

                  {/* Dynamic Glare Reflection on Back */}
                  <div
                    ref={glareBackRef}
                    className="pointer-events-none absolute inset-0 rounded-[22px] mix-blend-screen"
                    style={{ opacity: 0.12 }}
                  />

                  {/* Centered Glowing Gold Geometric Compass / Astrolabe Circle */}
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-6">
                    <svg
                      viewBox="0 0 260 260"
                      className="w-[74%] max-w-[240px] aspect-square drop-shadow-[0_0_18px_rgba(246,198,98,0.45)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="backRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FFF7D9" />
                          <stop offset="42%" stopColor="#F1C76B" />
                          <stop offset="100%" stopColor="#B8832A" />
                        </linearGradient>
                      </defs>

                      <circle
                        cx="130"
                        cy="130"
                        r="110"
                        fill="none"
                        stroke="url(#backRingGold)"
                        strokeWidth="2.4"
                      />
                      <circle
                        cx="130"
                        cy="130"
                        r="90"
                        fill="none"
                        stroke="url(#backRingGold)"
                        strokeWidth="1.8"
                      />

                      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                        const rad = (deg * Math.PI) / 180;
                        const x1 = 130 + 90 * Math.cos(rad);
                        const y1 = 130 + 90 * Math.sin(rad);
                        const x2 = 130 + 110 * Math.cos(rad);
                        const y2 = 130 + 110 * Math.sin(rad);
                        return (
                          <line
                            key={deg}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="url(#backRingGold)"
                            strokeWidth={deg % 90 === 0 ? '2.4' : '1.4'}
                            opacity={deg % 90 === 0 ? '0.95' : '0.72'}
                          />
                        );
                      })}

                      <path
                        d="M 130 30 A 100 100 0 0 1 224 96"
                        fill="none"
                        stroke="#FFF4CC"
                        strokeWidth="2.2"
                        opacity="0.82"
                      />
                      <path
                        d="M 130 230 A 100 100 0 0 1 36 164"
                        fill="none"
                        stroke="#F1C76B"
                        strokeWidth="1.6"
                        opacity="0.6"
                      />

                      <circle
                        cx="130"
                        cy="130"
                        r="54"
                        fill="none"
                        stroke="url(#backRingGold)"
                        strokeWidth="2.4"
                      />
                      <line
                        x1="76"
                        y1="130"
                        x2="184"
                        y2="130"
                        stroke="#FFF4CE"
                        strokeWidth="2.1"
                      />
                      <path
                        d="M 96 130 A 34 34 0 0 1 164 130"
                        fill="none"
                        stroke="url(#backRingGold)"
                        strokeWidth="1.4"
                        opacity="0.7"
                      />
                    </svg>

                    <div className="absolute bottom-5 inset-x-0 text-center">
                      <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-[#E9C46C]/55">
                        {personal.name} · {personal.initials || 'OS'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Gesture Hint */}
      <div
        className={`relative z-20 text-center pb-1 transition-opacity duration-500 ${
          phase === 'ready' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[10.5px] font-mono uppercase tracking-[0.22em] text-[#E8D7B9]/65">
          Hover to tilt · Drag to rotate · Click to flip
        </p>
      </div>
    </div>
  );
};
