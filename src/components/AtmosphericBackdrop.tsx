import { useEffect, useRef } from 'react';

interface AtmosphericBackdropProps {
  visible: boolean;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  alphaPhase: number;
  alphaSpeed: number;
  warm: boolean;
}

export function AtmosphericBackdrop({ visible }: AtmosphericBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const createParticles = (count: number): Particle[] =>
      Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.24,
        alpha: 0.18 + Math.random() * 0.55,
        alphaPhase: Math.random() * Math.PI * 2,
        alphaSpeed: 0.008 + Math.random() * 0.015,
        warm: Math.random() > 0.25,
      }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(72, Math.max(28, Math.floor((width * height) / 22000)));
      particles = createParticles(targetCount);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.alphaPhase += p.alphaSpeed;

          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(p.alphaPhase);
        const opacity = p.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(245, 217, 158, ${opacity})`
          : `rgba(216, 206, 255, ${opacity * 0.85})`;
        ctx.fill();
      }

      if (!prefersReducedMotion && visible) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [visible]);

  return (
    <div
      className={`atmosphere-layer ${visible ? '' : 'atmosphere-layer--hidden'}`}
      aria-hidden="true"
    >
      <div className="atmosphere-aurora" />
      <canvas ref={canvasRef} className="atmosphere-particles" />
      <div className="atmosphere-vignette" />
    </div>
  );
}
