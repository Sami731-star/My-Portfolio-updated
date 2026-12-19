import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Cpu, Play, Bot, RotateCcw, Zap } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  alpha: number;
  vy: number;
}

interface SnakeCodingGameProps {
  variant?: 'strip' | 'card';
}

const CODE_TOKENS = ['AI', 'C++', 'JS', 'Py', 'RL', '{}', '</>', 'SQL', 'Git', '0x1'];

const DIRS: Point[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

function samePoint(a: Point, b: Point) {
  return a.x === b.x && a.y === b.y;
}

function isInside(p: Point, cols: number, rows: number) {
  return p.x >= 0 && p.x < cols && p.y >= 0 && p.y < rows;
}

function getInitialSnake(rows: number): Point[] {
  const midY = Math.floor(rows / 2);
  return [
    { x: 6, y: midY },
    { x: 5, y: midY },
    { x: 4, y: midY },
    { x: 3, y: midY },
  ];
}

function spawnFood(snake: Point[], cols: number, rows: number): Point {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const free: Point[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function countReachable(start: Point, blocked: Set<string>, cols: number, rows: number): number {
  const visited = new Set<string>([`${start.x},${start.y}`]);
  const queue: Point[] = [start];
  let idx = 0;
  while (idx < queue.length) {
    const curr = queue[idx++];
    for (const d of DIRS) {
      const next = { x: curr.x + d.x, y: curr.y + d.y };
      const key = `${next.x},${next.y}`;
      if (isInside(next, cols, rows) && !blocked.has(key) && !visited.has(key)) {
        visited.add(key);
        queue.push(next);
      }
    }
  }
  return visited.size;
}

function computeAiPlan(
  snake: Point[],
  food: Point,
  currentDir: Point,
  cols: number,
  rows: number
): { dir: Point; path: Point[] } {
  const head = snake[0];
  const bodySet = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));

  interface QueueNode {
    pos: Point;
    firstDir: Point;
    path: Point[];
  }

  const queue: QueueNode[] = [];
  const visited = new Set<string>([`${head.x},${head.y}`]);

  for (const d of DIRS) {
    if (d.x === -currentDir.x && d.y === -currentDir.y) continue;
    const next = { x: head.x + d.x, y: head.y + d.y };
    const key = `${next.x},${next.y}`;
    if (isInside(next, cols, rows) && !bodySet.has(key)) {
      if (samePoint(next, food)) {
        return { dir: d, path: [head, next] };
      }
      visited.add(key);
      queue.push({ pos: next, firstDir: d, path: [head, next] });
    }
  }

  let idx = 0;
  while (idx < queue.length) {
    const { pos, firstDir, path } = queue[idx++];
    for (const d of DIRS) {
      const next = { x: pos.x + d.x, y: pos.y + d.y };
      const key = `${next.x},${next.y}`;
      if (isInside(next, cols, rows) && !bodySet.has(key) && !visited.has(key)) {
        const nextPath = [...path, next];
        if (samePoint(next, food)) {
          const stepAfter = { x: head.x + firstDir.x, y: head.y + firstDir.y };
          const fullBlocked = new Set(snake.map((s) => `${s.x},${s.y}`));
          if (countReachable(stepAfter, fullBlocked, cols, rows) >= Math.min(snake.length, 10)) {
            return { dir: firstDir, path: nextPath };
          }
        }
        visited.add(key);
        queue.push({ pos: next, firstDir, path: nextPath });
      }
    }
  }

  let bestDir: Point | null = null;
  let bestSpace = -1;
  const fullBlocked = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));

  for (const d of DIRS) {
    if (d.x === -currentDir.x && d.y === -currentDir.y) continue;
    const next = { x: head.x + d.x, y: head.y + d.y };
    const key = `${next.x},${next.y}`;
    if (isInside(next, cols, rows) && !fullBlocked.has(key)) {
      const space = countReachable(next, fullBlocked, cols, rows);
      if (space > bestSpace) {
        bestSpace = space;
        bestDir = d;
      }
    }
  }

  const chosen = bestDir || currentDir;
  return {
    dir: chosen,
    path: [head, { x: head.x + chosen.x, y: head.y + chosen.y }],
  };
}

export const SnakeCodingGame: React.FC<SnakeCodingGameProps> = ({ variant = 'strip' }) => {
  const cols = variant === 'strip' ? 28 : 18;
  const rows = variant === 'strip' ? 5 : 10;
  const maxLength = variant === 'strip' ? 14 : 22;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [turbo, setTurbo] = useState(false);
  const [score, setScore] = useState(0);
  const [tokenIndex, setTokenIndex] = useState(0);

  const snakeRef = useRef<Point[]>(getInitialSnake(rows));
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const queuedDirRef = useRef<Point | null>(null);
  const foodRef = useRef<Point>({ x: Math.min(cols - 5, 18), y: Math.floor(rows / 2) });
  const aiPathRef = useRef<Point[]>([]);
  const tokenIdxRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const modeRef = useRef<'auto' | 'manual'>('auto');
  const turboRef = useRef<boolean>(false);

  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const lastTickTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    turboRef.current = turbo;
  }, [turbo]);

  const spawnBurst = useCallback(
    (gridX: number, gridY: number, label: string) => {
      const canvas = canvasRef.current;
      if (!canvas || !canvas.clientWidth) return;
      const cellW = canvas.clientWidth / cols;
      const cellH = canvas.clientHeight / rows;
      const cx = gridX * cellW + cellW / 2;
      const cy = gridY * cellH + cellH / 2;

      const palette = ['#22d3ee', '#818cf8', '#34d399', '#c084fc'];
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
        const speed = 0.6 + Math.random() * 1.8;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 24 + Math.random() * 12,
          color: palette[i % palette.length],
          size: 1.3 + Math.random() * 1.6,
        });
      }

      shockwavesRef.current.push({
        x: cx,
        y: cy,
        radius: 3,
        maxRadius: Math.max(cellW, cellH) * 2.1,
        alpha: 0.85,
      });

      floatingTextsRef.current.push({
        x: cx,
        y: cy - 5,
        text: `+1 ${label}`,
        alpha: 1,
        vy: -0.55,
      });
    },
    [cols, rows]
  );

  const resetGame = useCallback(
    (nextTokenIdx?: number) => {
      snakeRef.current = getInitialSnake(rows);
      dirRef.current = { x: 1, y: 0 };
      queuedDirRef.current = null;
      foodRef.current = spawnFood(snakeRef.current, cols, rows);
      aiPathRef.current = [];
      scoreRef.current = 0;
      setScore(0);
      if (typeof nextTokenIdx === 'number') {
        tokenIdxRef.current = nextTokenIdx;
        setTokenIndex(nextTokenIdx);
      }
    },
    [cols, rows]
  );

  useEffect(() => {
    let animationFrameId: number;

    const stepLogic = () => {
      const snake = snakeRef.current;
      let nextDir = dirRef.current;

      if (modeRef.current === 'auto') {
        const plan = computeAiPlan(snake, foodRef.current, dirRef.current, cols, rows);
        nextDir = plan.dir;
        aiPathRef.current = plan.path;
      } else {
        aiPathRef.current = [];
        if (queuedDirRef.current) {
          nextDir = queuedDirRef.current;
          queuedDirRef.current = null;
        }
      }

      dirRef.current = nextDir;
      const newHead = {
        x: snake[0].x + nextDir.x,
        y: snake[0].y + nextDir.y,
      };

      const willEat = samePoint(newHead, foodRef.current);
      const bodyToCheck = willEat ? snake : snake.slice(0, -1);
      const hitWall = !isInside(newHead, cols, rows);
      const hitSelf = bodyToCheck.some((seg) => samePoint(seg, newHead));

      if (hitWall || hitSelf) {
        resetGame((tokenIdxRef.current + 1) % CODE_TOKENS.length);
        return;
      }

      const nextSnake = [newHead, ...snake];
      if (!willEat) {
        nextSnake.pop();
        snakeRef.current = nextSnake;
      } else {
        const eatenToken = CODE_TOKENS[tokenIdxRef.current % CODE_TOKENS.length];
        spawnBurst(newHead.x, newHead.y, eatenToken);

        const nextScore = scoreRef.current + 1;
        scoreRef.current = nextScore;
        setScore(nextScore);

        const nextToken = (tokenIdxRef.current + 1) % CODE_TOKENS.length;
        tokenIdxRef.current = nextToken;
        setTokenIndex(nextToken);

        if (nextSnake.length >= maxLength) {
          snakeRef.current = nextSnake.slice(0, 6);
          foodRef.current = spawnFood(snakeRef.current, cols, rows);
        } else {
          snakeRef.current = nextSnake;
          foodRef.current = spawnFood(nextSnake, cols, rows);
        }
      }
    };

    const renderFrame = (now: number) => {
      const tickInterval = turboRef.current ? 75 : 130;
      if (now - lastTickTimeRef.current >= tickInterval) {
        lastTickTimeRef.current = now;
        stepLogic();
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const cssWidth = canvas.clientWidth;
          const cssHeight = canvas.clientHeight;
          if (cssWidth > 0 && cssHeight > 0) {
            if (
              canvas.width !== Math.floor(cssWidth * dpr) ||
              canvas.height !== Math.floor(cssHeight * dpr)
            ) {
              canvas.width = Math.floor(cssWidth * dpr);
              canvas.height = Math.floor(cssHeight * dpr);
            }

            ctx.save();
            ctx.scale(dpr, dpr);

            const cellW = cssWidth / cols;
            const cellH = cssHeight / rows;
            const t = now * 0.003;

            const bgGrad = ctx.createLinearGradient(0, 0, cssWidth, cssHeight);
            bgGrad.addColorStop(0, '#070b16');
            bgGrad.addColorStop(0.5, '#0b1124');
            bgGrad.addColorStop(1, '#080d1a');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, cssWidth, cssHeight);

            const scanX = ((now * 0.07) % (cssWidth + 100)) - 50;
            const scanGrad = ctx.createLinearGradient(scanX - 40, 0, scanX + 40, 0);
            scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
            scanGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.08)');
            scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.fillStyle = scanGrad;
            ctx.fillRect(0, 0, cssWidth, cssHeight);

            ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
            ctx.lineWidth = 1;
            for (let x = 1; x < cols; x++) {
              const px = Math.round(x * cellW) + 0.5;
              ctx.beginPath();
              ctx.moveTo(px, 0);
              ctx.lineTo(px, cssHeight);
              ctx.stroke();
            }
            for (let y = 1; y < rows; y++) {
              const py = Math.round(y * cellH) + 0.5;
              ctx.beginPath();
              ctx.moveTo(0, py);
              ctx.lineTo(cssWidth, py);
              ctx.stroke();
            }

            const aiPath = aiPathRef.current;
            if (modeRef.current === 'auto' && aiPath.length > 1) {
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 4]);
              ctx.lineDashOffset = -now * 0.03;
              ctx.beginPath();
              aiPath.forEach((pt, i) => {
                const px = pt.x * cellW + cellW / 2;
                const py = pt.y * cellH + cellH / 2;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.stroke();
              ctx.restore();
            }

            const food = foodRef.current;
            const fx = food.x * cellW + cellW / 2;
            const fy = food.y * cellH + cellH / 2;
            const tokenText = CODE_TOKENS[tokenIdxRef.current % CODE_TOKENS.length];

            const pulseR = Math.max(cellW, cellH) * (0.8 + Math.sin(t * 2) * 0.12);
            const foodAura = ctx.createRadialGradient(fx, fy, 2, fx, fy, pulseR * 1.2);
            foodAura.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
            foodAura.addColorStop(0.6, 'rgba(16, 185, 129, 0.14)');
            foodAura.addColorStop(1, 'rgba(16, 185, 129, 0)');
            ctx.fillStyle = foodAura;
            ctx.beginPath();
            ctx.arc(fx, fy, pulseR * 1.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(t * 1.3);
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
            ctx.lineWidth = 1.2;
            const ringR = Math.max(cellW, cellH) * 0.56;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 0.6);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, ringR, Math.PI, Math.PI * 1.6);
            ctx.stroke();
            ctx.restore();

            const pillW = Math.max(cellW * 1.15, 22);
            const pillH = Math.max(cellH * 0.82, 14);
            ctx.save();
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 9;
            const pillGrad = ctx.createLinearGradient(
              fx - pillW / 2,
              fy - pillH / 2,
              fx + pillW / 2,
              fy + pillH / 2
            );
            pillGrad.addColorStop(0, '#06b6d4');
            pillGrad.addColorStop(1, '#10b981');
            ctx.fillStyle = pillGrad;
            drawRoundedRect(ctx, fx - pillW / 2, fy - pillH / 2, pillW, pillH, 4);
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.max(8, Math.min(10, Math.floor(cellH * 0.52)))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tokenText, fx, fy + 0.5);

            const snake = snakeRef.current;
            if (snake.length > 1) {
              ctx.save();
              ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
              ctx.lineWidth = Math.min(cellW, cellH) * 0.44;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              snake.forEach((seg, idx) => {
                const cx = seg.x * cellW + cellW / 2;
                const cy = seg.y * cellH + cellH / 2;
                if (idx === 0) ctx.moveTo(cx, cy);
                else ctx.lineTo(cx, cy);
              });
              ctx.stroke();
              ctx.restore();
            }

            const wavePhase = now * 0.01;
            for (let i = snake.length - 1; i >= 0; i--) {
              const seg = snake[i];
              const pad = i === 0 ? 1.4 : 2.1;
              const sx = seg.x * cellW + pad;
              const sy = seg.y * cellH + pad;
              const sw = Math.max(4, cellW - pad * 2);
              const sh = Math.max(4, cellH - pad * 2);

              const ratio = i / Math.max(1, snake.length - 1);
              const pulse = 0.5 + 0.5 * Math.sin(wavePhase - i * 0.7);

              ctx.save();
              if (i === 0) {
                ctx.shadowColor = '#22d3ee';
                ctx.shadowBlur = 11;
                const headGrad = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
                headGrad.addColorStop(0, '#22d3ee');
                headGrad.addColorStop(1, '#6366f1');
                ctx.fillStyle = headGrad;
              } else {
                const r = Math.round(99 + ratio * 69);
                const g = Math.round(102 - ratio * 17 + pulse * 30);
                const b = Math.round(241 + pulse * 14);
                const alpha = Math.max(0.45, 1 - ratio * 0.5);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
              }

              drawRoundedRect(ctx, sx, sy, sw, sh, i === 0 ? 4.5 : 3);
              ctx.fill();
              ctx.restore();

              if (i === 0) {
                ctx.fillStyle = '#ffffff';
                const d = dirRef.current;
                const cx = sx + sw / 2;
                const cy = sy + sh / 2;
                const offset = Math.min(sw, sh) * 0.22;
                const eyeR = Math.max(1.2, Math.min(1.8, cellW * 0.09));
                if (d.x !== 0) {
                  const ex = cx + d.x * offset;
                  ctx.beginPath();
                  ctx.arc(ex, cy - offset, eyeR, 0, Math.PI * 2);
                  ctx.arc(ex, cy + offset, eyeR, 0, Math.PI * 2);
                  ctx.fill();
                } else {
                  const ey = cy + d.y * offset;
                  ctx.beginPath();
                  ctx.arc(cx - offset, ey, eyeR, 0, Math.PI * 2);
                  ctx.arc(cx + offset, ey, eyeR, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            }

            for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
              const sw = shockwavesRef.current[i];
              sw.radius += 1.3;
              sw.alpha -= 0.038;
              if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
                shockwavesRef.current.splice(i, 1);
                continue;
              }
              ctx.save();
              ctx.strokeStyle = `rgba(34, 211, 238, ${sw.alpha})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            for (let i = particlesRef.current.length - 1; i >= 0; i--) {
              const p = particlesRef.current[i];
              p.x += p.vx;
              p.y += p.vy;
              p.life += 1;
              const alpha = 1 - p.life / p.maxLife;
              if (alpha <= 0) {
                particlesRef.current.splice(i, 1);
                continue;
              }
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
              const ft = floatingTextsRef.current[i];
              ft.y += ft.vy;
              ft.alpha -= 0.025;
              if (ft.alpha <= 0) {
                floatingTextsRef.current.splice(i, 1);
                continue;
              }
              ctx.save();
              ctx.globalAlpha = ft.alpha;
              ctx.fillStyle = '#34d399';
              ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
              ctx.textAlign = 'center';
              ctx.fillText(ft.text, ft.x, ft.y);
              ctx.restore();
            }

            ctx.restore();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [cols, rows, maxLength, resetGame, spawnBurst]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();
    let desired: Point | null = null;
    if (key === 'arrowup' || key === 'w') desired = { x: 0, y: -1 };
    else if (key === 'arrowdown' || key === 's') desired = { x: 0, y: 1 };
    else if (key === 'arrowleft' || key === 'a') desired = { x: -1, y: 0 };
    else if (key === 'arrowright' || key === 'd') desired = { x: 1, y: 0 };

    if (!desired) return;
    e.preventDefault();
    if (modeRef.current !== 'manual') {
      setMode('manual');
    }
    const curr = dirRef.current;
    if (desired.x === -curr.x && desired.y === -curr.y) return;
    queuedDirRef.current = desired;
  };

  const currentToken = CODE_TOKENS[tokenIndex % CODE_TOKENS.length];

  if (variant === 'strip') {
    return (
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl rounded-xl bg-[#0b1020] border border-slate-200/20 dark:border-indigo-500/30 shadow-lg shadow-indigo-500/10 overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
        aria-label="Interactive Snake Pathfinder"
      >
        <div className="px-3 py-1.5 bg-[#10172b] border-b border-indigo-500/20 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="font-semibold text-slate-100 whitespace-nowrap">Snake AI</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="font-mono text-cyan-300 tabular-nums whitespace-nowrap">
              {currentToken}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="font-mono text-slate-300 tabular-nums whitespace-nowrap">
              Score {score}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTurbo((v) => !v)}
              className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded border text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                turbo
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title="Toggle Speed"
            >
              <Zap className="w-2.5 h-2.5" />
              <span>{turbo ? '2x' : '1x'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode((m) => (m === 'auto' ? 'manual' : 'auto'))}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'auto'
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
                  : 'bg-indigo-500 text-white border-indigo-400'
              }`}
              title={mode === 'auto' ? 'Play manually (WASD or Arrow keys)' : 'Switch back to Auto AI'}
            >
              {mode === 'auto' ? <Bot className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
              <span>{mode === 'auto' ? 'Auto AI' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => resetGame()}
              className="p-1 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Reset"
              aria-label="Reset Snake"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="relative h-[84px] sm:h-[92px] w-full">
          <canvas
            ref={canvasRef}
            onClick={() => containerRef.current?.focus()}
            className="w-full h-full block cursor-pointer"
          />
          {mode === 'manual' && (
            <div className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-mono text-cyan-300/75">
              Use WASD / Arrows
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="h-full min-h-[300px] rounded-2xl bg-[#0b1020] border border-indigo-500/35 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-indigo-500/15 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
      aria-label="Interactive Snake Pathfinder Card"
    >
      <div className="px-4 py-3 bg-[#10172b] border-b border-indigo-500/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Cpu className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-100 truncate">Snake Pathfinder</div>
            <div className="text-[11px] text-slate-400 truncate">BFS Pathfinding Demo</div>
          </div>
        </div>

        <span className="text-xs font-mono text-cyan-300 tabular-nums flex-shrink-0">
          Score {score}
        </span>
      </div>

      <div className="relative flex-1 min-h-[185px] w-full">
        <canvas
          ref={canvasRef}
          onClick={() => containerRef.current?.focus()}
          className="w-full h-full block cursor-pointer"
        />
      </div>

      <div className="px-4 py-2.5 bg-[#10172b] border-t border-indigo-500/20 flex items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-400 tabular-nums">
          Target: <strong className="text-cyan-300">{currentToken}</strong>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTurbo((v) => !v)}
            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
              turbo
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Toggle Speed"
          >
            <Zap className="w-2.5 h-2.5" />
            <span>{turbo ? '2x' : '1x'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'auto' ? 'manual' : 'auto'))}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
              mode === 'auto'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                : 'bg-indigo-500 text-white border-indigo-400'
            }`}
            title={mode === 'auto' ? 'Play manually (WASD/Arrows)' : 'Switch to Auto AI'}
          >
            {mode === 'auto' ? <Bot className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{mode === 'auto' ? 'Auto AI' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => resetGame()}
            className="p-1 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset"
            aria-label="Reset Snake"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
