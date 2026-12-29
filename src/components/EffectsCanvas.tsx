import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface EffectsHandle {
  burstCrumbs: (x: number, y: number) => void;
  celebrateReveal: (accentColor: string, isTamales: boolean) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'star' | 'rect' | 'crumb';
}

interface AmbientMote {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

export const EffectsCanvas = forwardRef<EffectsHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const reducedMotionRef = useRef(false);

  useImperativeHandle(ref, () => ({
    burstCrumbs(x: number, y: number) {
      if (reducedMotionRef.current) return;
      const colors = ['#d99642', '#f6cf7f', '#f4ebd0', '#c4762e', '#c83c4c', '#2b8a67'];
      for (let i = 0; i < 34; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 5.2;
        const isStar = i % 5 === 0;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          size: isStar ? 5 + Math.random() * 5 : 2.5 + Math.random() * 4,
          color: isStar ? '#f6cf7f' : colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          life: 0,
          maxLife: 42 + Math.random() * 34,
          gravity: isStar ? 0.06 : 0.16,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          shape: isStar ? 'star' : 'crumb',
        });
      }
    },

    celebrateReveal(accentColor: string, isTamales: boolean) {
      if (reducedMotionRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const palette = isTamales
        ? ['#e8ae48', '#f6cf7f', '#c83c4c', '#2b8a67', '#f5ede0', accentColor]
        : ['#e8ae48', '#f6cf7f', '#63b38d', '#f5ede0', accentColor];

      // Center radial star burst
      const cx = w * 0.5;
      const cy = h * 0.44;
      for (let i = 0; i < 48; i++) {
        const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.2;
        const speed = 2.5 + Math.random() * 6.8;
        const shape = i % 3 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle';
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: shape === 'star' ? 6 + Math.random() * 6 : 4 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          life: 0,
          maxLife: 70 + Math.random() * 50,
          gravity: 0.09,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          shape,
        });
      }

      // Gentle falling confetti ribbons from top
      for (let i = 0; i < 36; i++) {
        particlesRef.current.push({
          x: Math.random() * w,
          y: -15 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 2.1,
          vy: 1.8 + Math.random() * 2.6,
          size: 5 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.95,
          life: 0,
          maxLife: 130 + Math.random() * 60,
          gravity: 0.025,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          shape: i % 4 === 0 ? 'star' : 'rect',
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onMqChange);

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Seed gentle golden ambient motes
    motesRef.current = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.0,
      vy: -(0.14 + Math.random() * 0.28),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: 0.12 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let tick = 0;

    const drawFourPointStar = (c: CanvasRenderingContext2D, r: number) => {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.34;
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    };

    const render = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotionRef.current) {
        // Draw floating golden candlelight dust
        for (const m of motesRef.current) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(tick + m.phase) * 0.12;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -10) m.x = width + 10;
          if (m.x > width + 10) m.x = -10;

          const twinkle = 0.65 + 0.35 * Math.sin(tick * 2.2 + m.phase);
          ctx.save();
          ctx.globalAlpha = m.alpha * twinkle;
          ctx.fillStyle = '#f6cf7f';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw active burst / confetti particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.992;
        p.rotation += p.vRot;
        const progress = p.life / p.maxLife;
        const fade = progress > 0.65 ? (1 - progress) / 0.35 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.alpha * fade);
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          drawFourPointStar(ctx, p.size);
        } else if (p.shape === 'rect') {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64);
        } else if (p.shape === 'crumb') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      mq.removeEventListener('change', onMqChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
});

EffectsCanvas.displayName = 'EffectsCanvas';
