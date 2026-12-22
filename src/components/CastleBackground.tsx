import { useEffect, useRef } from 'react';

import { assetUrl } from '../utils/assets';

export const CASTLE_IMAGE_SRC = assetUrl('/assets/media_1796477307229_2789a6f3.jpg');

interface CastleBackgroundProps {
  dimmed?: boolean;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
}

export function CastleBackground({ dimmed = false }: CastleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let motes: DustMote[] = [];

    const seedMotes = (count: number): DustMote[] =>
      Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 2.1,
        vx: 0.08 + Math.random() * 0.18,
        vy: -0.06 - Math.random() * 0.2,
        alpha: 0.2 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.01 + Math.random() * 0.016,
      }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(58, Math.max(24, Math.floor((width * height) / 26000)));
      motes = seedMotes(count);
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!prefersReducedMotion) {
          m.x += m.vx;
          m.y += m.vy;
          m.phase += m.speed;

          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x > width + 12) {
            m.x = -12;
          }
        }

        const glow = 0.5 + 0.5 * Math.sin(m.phase);
        const opacity = m.alpha * glow;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 158, ${opacity})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    resize();
    render();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      className={`castle-backdrop ${dimmed ? 'castle-backdrop--dimmed' : ''}`}
      aria-hidden="true"
    >
      {/* Static castle artwork — no zoom or distortion on castle architecture */}
      <img
        src={CASTLE_IMAGE_SRC}
        alt=""
        className="castle-backdrop-image"
        decoding="async"
      />

      {/* Subtle golden-hour sunbeams radiating from upper-left sunset */}
      <div className="castle-light-rays" />

      {/* Gentle atmospheric mist drifting across the lower valley */}
      <div className="castle-haze castle-haze--one" />
      <div className="castle-haze castle-haze--two" />

      {/* Independent ambient golden motes */}
      <canvas ref={canvasRef} className="castle-particles" />

      {/* Readability framing scrim keeping the castle spires bright */}
      <div className="castle-readability-scrim" />
    </div>
  );
}
