import React, { useRef, useEffect, useState } from 'react';

interface ColorRevealPortraitProps {
  src: string;
  alt: string;
  onClick?: () => void;
  className?: string;
  fit?: 'contain' | 'cover';
}

const TRAIL_COUNT = 6;
const TRAIL_RADII = [175, 148, 126, 108, 92, 76];
const TRAIL_ALPHA = [1.0, 0.88, 0.72, 0.56, 0.4, 0.26];

/**
 * Interactive portrait that rests in editorial black-and-white and smoothly reveals
 * vivid color along a damped liquid spotlight trail following the user's cursor or touch.
 * Uses GPU-accelerated CSS radial mask gradients so it works with any image source
 * (local assets, base64 Admin uploads, transparent PNG cutouts, or external URLs)
 * without canvas CORS tainting.
 */
export const ColorRevealPortrait: React.FC<ColorRevealPortraitProps> = ({
  src,
  alt,
  onClick,
  className = '',
  fit = 'contain',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorLayerRef = useRef<HTMLImageElement>(null);
  const [imageError, setImageError] = useState(false);

  const stateRef = useRef({
    active: false,
    targetX: 50,
    targetY: 42,
    intensity: 0,
    nodes: Array.from({ length: TRAIL_COUNT }, () => ({ x: 50, y: 42 })),
  });

  useEffect(() => {
    setImageError(false);
  }, [src]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const applyMask = () => {
      const layer = colorLayerRef.current;
      if (!layer) return;

      const s = stateRef.current;
      if (s.intensity <= 0.008) {
        layer.style.opacity = '0';
        return;
      }

      layer.style.opacity = '1';

      const gradients = s.nodes.map((node, i) => {
        const radius = TRAIL_RADII[i] * (0.45 + 0.55 * s.intensity);
        const coreAlpha = (TRAIL_ALPHA[i] * s.intensity).toFixed(3);
        const midAlpha = (TRAIL_ALPHA[i] * s.intensity * 0.68).toFixed(3);
        return `radial-gradient(circle ${radius.toFixed(1)}px at ${node.x.toFixed(2)}% ${node.y.toFixed(2)}%, rgba(0,0,0,${coreAlpha}) 0%, rgba(0,0,0,${midAlpha}) 44%, rgba(0,0,0,0) 100%)`;
      });

      const maskValue = gradients.join(', ');
      layer.style.webkitMaskImage = maskValue;
      layer.style.maskImage = maskValue;
    };

    if (reduced) {
      return;
    }

    const tick = () => {
      const s = stateRef.current;

      // Fade intensity smoothly in on hover/touch and gently dissolve back to B&W on leave
      const targetIntensity = s.active ? 1 : 0;
      const intensitySpeed = s.active ? 0.14 : 0.055;
      s.intensity += (targetIntensity - s.intensity) * intensitySpeed;

      // Lead node glides toward cursor; trailing nodes follow in a liquid ribbon
      s.nodes[0].x += (s.targetX - s.nodes[0].x) * 0.24;
      s.nodes[0].y += (s.targetY - s.nodes[0].y) * 0.24;

      for (let i = 1; i < TRAIL_COUNT; i++) {
        const followRate = Math.max(0.085, 0.19 - i * 0.02);
        s.nodes[i].x += (s.nodes[i - 1].x - s.nodes[i].x) * followRate;
        s.nodes[i].y += (s.nodes[i - 1].y - s.nodes[i].y) * followRate;
      }

      applyMask();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updatePointer = (clientX: number, clientY: number, snapIfFresh = false) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    const s = stateRef.current;
    if (snapIfFresh && s.intensity < 0.05) {
      s.nodes.forEach((n) => {
        n.x = xPct;
        n.y = yPct;
      });
    }
    s.targetX = xPct;
    s.targetY = yPct;
    s.active = true;

    // Fallback instant spotlight for prefers-reduced-motion
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      colorLayerRef.current
    ) {
      const m = `radial-gradient(circle 160px at ${xPct}% ${yPct}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)`;
      colorLayerRef.current.style.opacity = '1';
      colorLayerRef.current.style.webkitMaskImage = m;
      colorLayerRef.current.style.maskImage = m;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e.clientX, e.clientY, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e.clientX, e.clientY, false);
  };

  const handlePointerLeave = () => {
    stateRef.current.active = false;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      colorLayerRef.current
    ) {
      colorLayerRef.current.style.opacity = '0';
    }
  };

  if (imageError) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={`relative w-full h-full select-none overflow-hidden ${
        onClick ? 'cursor-pointer' : 'cursor-default'
      } ${className}`}
    >
      {/* Base Monochrome Layer (Editorial B&W) */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className={`absolute inset-0 w-full h-full ${
          fit === 'contain' ? 'object-contain object-bottom' : 'object-cover object-top'
        } grayscale contrast-[1.06] brightness-[1.01] transition-transform duration-700`}
      />

      {/* Full-Color Reveal Layer (Soft Trailing Spotlight Mask) */}
      <img
        ref={colorLayerRef}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full ${
          fit === 'contain' ? 'object-contain object-bottom' : 'object-cover object-top'
        } saturate-[1.12] contrast-[1.04] pointer-events-none will-change-[opacity,mask-image]`}
        style={{
          opacity: 0,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      />
    </div>
  );
};
