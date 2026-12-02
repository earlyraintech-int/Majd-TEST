import { useEffect, useRef, useState } from 'react';
import { Award, X } from 'lucide-react';
import {
  StemMilestoneBadge,
  subscribeBadgeUnlock,
  subscribeCelebrationBurst,
} from '../utils/kidFeedback';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  spin: number;
  isCircle: boolean;
}

const CONFETTI_COLORS = [
  '#0284C7',
  '#059669',
  '#D97706',
  '#E11D48',
  '#4F46E5',
  '#0D9488',
  '#FBBF24',
];

export function CelebrationConfetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const rafRef = useRef<number | null>(null);
  const [unlockedToast, setUnlockedToast] = useState<StemMilestoneBadge | null>(null);

  useEffect(() => {
    const spawnBurst = () => {
      if (typeof window === 'undefined') return;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const newPieces: ConfettiPiece[] = [];
      const origins = [0.25, 0.5, 0.75];

      for (const ratio of origins) {
        const originX = width * ratio;
        const originY = Math.min(height * 0.28, 220);
        for (let i = 0; i < 24; i += 1) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
          const speed = 4 + Math.random() * 8;
          newPieces.push({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            width: 7 + Math.random() * 6,
            height: 5 + Math.random() * 5,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            rotation: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.24,
            isCircle: Math.random() < 0.25,
          });
        }
      }

      piecesRef.current = [...piecesRef.current.slice(-140), ...newPieces];

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = width;
      canvas.height = height;

      if (rafRef.current !== null) return;

      const step = () => {
        const target = canvasRef.current;
        if (!target) {
          rafRef.current = null;
          return;
        }
        const ctx = target.getContext('2d');
        if (!ctx) {
          rafRef.current = null;
          return;
        }

        ctx.clearRect(0, 0, target.width, target.height);

        const nextPieces: ConfettiPiece[] = [];
        for (const p of piecesRef.current) {
          p.vx *= 0.99;
          p.vy += 0.24;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.spin;

          if (p.y < target.height + 30) {
            nextPieces.push(p);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            if (p.isCircle) {
              ctx.beginPath();
              ctx.arc(0, 0, p.width * 0.45, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
            }
            ctx.restore();
          }
        }

        piecesRef.current = nextPieces;
        if (nextPieces.length > 0) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, target.width, target.height);
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    };

    const unsubscribeBurst = subscribeCelebrationBurst(spawnBurst);
    return () => {
      unsubscribeBurst();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const unsubscribeBadge = subscribeBadgeUnlock((badge) => {
      setUnlockedToast(badge);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setUnlockedToast(null);
      }, 4500);
    });
    return () => {
      unsubscribeBadge();
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-50"
      />

      {unlockedToast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex max-w-xs items-center gap-3 rounded-xl border border-amber-300 bg-white p-3.5 shadow-lg"
        >
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${unlockedToast.iconBg}`}>
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wide text-amber-700">
              Badge Unlocked!
            </div>
            <div className="truncate text-sm font-bold text-slate-900">{unlockedToast.title}</div>
            <div className="text-xs text-slate-600">{unlockedToast.subtitle}</div>
          </div>
          <button
            type="button"
            onClick={() => setUnlockedToast(null)}
            aria-label="Close badge notice"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
