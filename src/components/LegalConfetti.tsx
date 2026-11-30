import { useEffect, useRef, useState } from 'react';

interface LegalConfettiProps {
  /** با هر بار افزایش یا تغییر مقدار (بزرگ‌تر از صفر)، انیمیشن ظریف کاغذرنگی اجرا می‌شود */
  triggerKey: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  color: string;
  alpha: number;
}

// پالت رسمی و متین حقوقی: طلایی ملایم، شامپاینی، سرمه‌ای و عاجی
const LEGAL_CONFETTI_COLORS = [
  '#C9A96E',
  '#DFC592',
  '#1B2A4A',
  '#354F82',
  '#B69150',
  '#EDE4D2',
];

export default function LegalConfetti({ triggerKey }: LegalConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    setVisible(true);

    let rafId = 0;
    const startTime = performance.now();
    const DURATION_MS = 2800;

    // تاخیر یک فریم تا بوم آماده رسم باشد
    const startRaf = window.requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      const count = width < 640 ? 44 : 68;
      const originX = width / 2;
      const originY = Math.min(height * 0.28, 220);

      const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, idx) => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
        const speed = 4.2 + Math.random() * 5.8;
        return {
          x: originX + (Math.random() - 0.5) * Math.min(width * 0.35, 220),
          y: originY + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 5 + Math.random() * 4.5,
          aspect: 0.45 + Math.random() * 0.35,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.08 + Math.random() * 0.08,
          color: LEGAL_CONFETTI_COLORS[idx % LEGAL_CONFETTI_COLORS.length],
          alpha: 0.92,
        };
      });

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / DURATION_MS);

        ctx.clearRect(0, 0, width, height);

        const globalFade = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;

        for (let i = 0; i < pieces.length; i += 1) {
          const p = pieces[i];
          p.vx *= 0.985;
          p.vy = p.vy * 0.985 + 0.16;
          p.x += p.vx + Math.sin(p.tilt) * 0.35;
          p.y += p.vy;
          p.rotation += p.vRot;
          p.tilt += p.vTilt;

          const scaleY = Math.max(0.22, Math.abs(Math.cos(p.tilt)));

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha * globalFade);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(
            -p.size / 2,
            (-p.size * p.aspect * scaleY) / 2,
            p.size,
            p.size * p.aspect * scaleY
          );
          ctx.restore();
        }

        if (elapsed < DURATION_MS) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, width, height);
          setVisible(false);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    });

    return () => {
      window.cancelAnimationFrame(startRaf);
      window.cancelAnimationFrame(rafId);
    };
  }, [triggerKey]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
