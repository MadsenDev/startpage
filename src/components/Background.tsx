import { useEffect, useRef } from "react";
import { useSettingsStore } from "../stores/settingsStore";

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { background } = useSettingsStore();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const memory = (navigator as any).deviceMemory || 4; // hint only
    const enableParticles = background.particles && !prefersReducedMotion && memory >= 2;

    let raf = 0;
    let cleanup = () => {};

    if (enableParticles) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      function resize() {
        if (canvas) {
          canvas.width = Math.floor(window.innerWidth * dpr);
          canvas.height = Math.floor(window.innerHeight * dpr);
        }
      }
      resize();
      window.addEventListener('resize', resize);

      const particles = createParticles(canvas.width, canvas.height);

      function loop() {
        raf = requestAnimationFrame(loop);
        if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x += canvas.width;
            if (p.x > canvas.width) p.x -= canvas.width;
            if (p.y < 0) p.y += canvas.height;
            if (p.y > canvas.height) p.y -= canvas.height;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.c;
            ctx.globalAlpha = 0.25;
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      raf = requestAnimationFrame(loop);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      };
    } else {
      // ensure canvas is cleared when disabled
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => cleanup();
  }, [background.particles]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {/* Animated gradient layer */}
      <div className="absolute inset-0 opacity-80 blur-2xl bg-[conic-gradient(from_180deg_at_50%_50%,transparent,oklch(0.19_0.02_255_/0.35),transparent)] mix-blend-soft-light" />
      <div
        className="absolute inset-0"
        style={{
          background:
            `radial-gradient(1200px 600px at 10% 30%, oklch(0.80 0.20 300 / .12), transparent 60%),
             radial-gradient(900px 600px at 90% 20%, oklch(0.85 0.22 50 / .10), transparent 60%),
             radial-gradient(800px 500px at 60% 90%, oklch(0.80 0.22 160 / .10), transparent 60%)`,
          animation: 'cyberFloat 40s ease-in-out infinite'
        }}
      />

      {/* Particles canvas */}
      <canvas ref={canvasRef} className="absolute inset-0" style={{ width: '100%', height: '100%', opacity: background.particles ? 1 : 0 }} />

      {/* Noise overlay */}
      {background.noise && <div className="absolute inset-0 bg-noise opacity-[.05]" />}
    </div>
  );
}

function createParticles(w: number, h: number) {
  const area = (w * h) / (1920 * 1080);
  const base = 40; // base count for 1080p
  const count = Math.max(12, Math.min(60, Math.floor(base * area)));
  const colors = [
    'oklch(0.85 0.35 320 / 0.6)', // neon purple
    'oklch(0.75 0.25 250 / 0.6)', // neon blue
    'oklch(0.80 0.30 45 / 0.6)',  // orange
    'oklch(0.70 0.25 140 / 0.6)', // green
  ];
  const particles = Array.from({ length: count }).map(() => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    r: Math.random() * 2 + 0.5,
    c: colors[Math.floor(Math.random() * colors.length)],
  }));
  return particles as Array<{ x: number; y: number; vx: number; vy: number; r: number; c: string }>;
}
