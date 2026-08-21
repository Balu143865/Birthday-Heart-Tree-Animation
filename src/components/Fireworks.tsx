import React, { useEffect, useRef } from 'react';
import { sound } from '../utils/audio';

interface FireworksProps {
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  glowColor: string;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  friction: number;
  isHeart: boolean;
  rotation: number;
  spin: number;
  flicker: boolean;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  targetX: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  trail: { x: number; y: number; alpha: number }[];
  isHeartBurst: boolean;
}

export const Fireworks: React.FC<FireworksProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const timeoutsRef = useRef<number[]>([]);

  const colorPalettes = [
    { color: '#fde047', glow: '#facc15' }, // Radiant Gold
    { color: '#f43f5e', glow: '#fb7185' }, // Rose Pink
    { color: '#ec4899', glow: '#f472b6' }, // Fuchsia Magenta
    { color: '#fb923c', glow: '#fdba74' }, // Coral Gold
    { color: '#ffffff', glow: '#fef08a' }, // Diamond Shimmer
    { color: '#a855f7', glow: '#c084fc' }, // Violet Orchid
    { color: '#38bdf8', glow: '#7dd3fc' }, // Sky Blue
  ];

  // Helper to spawn a firework explosion at (x, y)
  const createExplosion = (x: number, y: number, isHeart = true, paletteIdx = -1) => {
    const palette = paletteIdx >= 0 
      ? colorPalettes[paletteIdx % colorPalettes.length]
      : colorPalettes[Math.floor(Math.random() * colorPalettes.length)];

    sound.playFireworkBurst(0.9 + Math.random() * 0.3);

    const count = isHeart ? 55 : 45;

    if (isHeart) {
      // Parametric Heart Burst
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        // Parametric heart formula
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        
        const speed = (Math.random() * 0.35 + 0.85) * 0.22;
        const vx = hx * speed;
        const vy = hy * speed;

        particlesRef.current.push({
          x,
          y,
          vx,
          vy,
          color: Math.random() > 0.3 ? palette.color : '#ffffff',
          glowColor: palette.glow,
          size: Math.random() * 3.5 + 2.5,
          alpha: 1,
          decay: Math.random() * 0.012 + 0.012,
          gravity: 0.045,
          friction: 0.975,
          isHeart: Math.random() > 0.4,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.1,
          flicker: Math.random() > 0.4,
        });
      }
    } else {
      // Radiant Starburst with Spark Trails
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.2 - 0.1);
        const speed = Math.random() * 3.8 + 1.8;

        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: Math.random() > 0.25 ? palette.color : '#ffffff',
          glowColor: palette.glow,
          size: Math.random() * 3.2 + 2,
          alpha: 1,
          decay: Math.random() * 0.014 + 0.013,
          gravity: 0.05,
          friction: 0.965,
          isHeart: false,
          rotation: 0,
          spin: 0,
          flicker: true,
        });
      }
    }

    // Add extra center sparkles
    for (let j = 0; j < 15; j++) {
      particlesRef.current.push({
        x: x + (Math.random() * 12 - 6),
        y: y + (Math.random() * 12 - 6),
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        color: '#ffffff',
        glowColor: palette.glow,
        size: Math.random() * 2.5 + 1.5,
        alpha: 1,
        decay: Math.random() * 0.02 + 0.02,
        gravity: 0.02,
        friction: 0.96,
        isHeart: false,
        rotation: 0,
        spin: 0,
        flicker: true,
      });
    }
  };

  // Launch a rocket towards a target coordinate
  const launchRocket = (startX: number, startY: number, targetX: number, targetY: number, isHeartBurst = true) => {
    sound.playFireworkLaunch();

    const dx = targetX - startX;
    const dy = targetY - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const speed = 7.5;
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;

    const palette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];

    rocketsRef.current.push({
      x: startX,
      y: startY,
      targetX,
      targetY,
      vx,
      vy,
      color: palette.color,
      alpha: 1,
      trail: [],
      isHeartBurst,
    });
  };

  // Automated celebratory sequence when active
  useEffect(() => {
    if (!active) return;

    // Clear previous scheduled timeouts
    timeoutsRef.current.forEach(t => clearTimeout(t));
    timeoutsRef.current = [];

    const scheduleBurst = (delayMs: number, xPercent: number, yPercent: number, isHeart: boolean) => {
      const timer = window.setTimeout(() => {
        if (!canvasRef.current) return;
        const width = canvasRef.current.width;
        const height = canvasRef.current.height;
        const startX = width * (xPercent + (Math.random() * 0.1 - 0.05));
        const targetX = width * xPercent;
        const targetY = height * yPercent;
        launchRocket(startX, height + 10, targetX, targetY, isHeart);
      }, delayMs);
      timeoutsRef.current.push(timer);
    };

    // Choreographed Firework Grand Finale Wave Sequence
    // 1. Initial duo celebration bursts
    scheduleBurst(300, 0.25, 0.28, true);
    scheduleBurst(750, 0.75, 0.25, true);

    // 2. High crown bursts above the blooming tree
    scheduleBurst(1500, 0.50, 0.18, true);
    scheduleBurst(2100, 0.35, 0.32, false);
    scheduleBurst(2600, 0.68, 0.30, true);

    // 3. Spectacular grand crescendo triple burst
    scheduleBurst(3400, 0.20, 0.22, true);
    scheduleBurst(3700, 0.80, 0.20, true);
    scheduleBurst(4100, 0.50, 0.15, true);

    // 4. Ambient celebratory repeats
    scheduleBurst(5800, 0.30, 0.26, true);
    scheduleBurst(7200, 0.72, 0.24, false);
    scheduleBurst(8800, 0.48, 0.20, true);

    return () => {
      timeoutsRef.current.forEach(t => clearTimeout(t));
      timeoutsRef.current = [];
    };
  }, [active]);

  // Main Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Update & Draw Rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y, alpha: 0.8 });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;

        // Draw rocket glowing trail
        r.trail.forEach((pt, idx) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, (idx / r.trail.length) * 2 + 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 224, 71, ${(idx / r.trail.length) * 0.7})`;
          ctx.fill();
        });

        // Draw rocket head
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Check if reached target apex
        if (r.vy < 0 && r.y <= r.targetY) {
          createExplosion(r.x, r.y, r.isHeartBurst);
          rocketsRef.current.splice(i, 1);
        } else if (r.y <= 0 || r.x < 0 || r.x > canvas.width) {
          rocketsRef.current.splice(i, 1);
        }
      }

      // 2. Update & Draw Explosion Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];

        p.vx *= p.friction;
        p.vy *= p.friction;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        p.rotation += p.spin;

        if (p.alpha <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        const currentAlpha = p.flicker ? p.alpha * (0.6 + Math.random() * 0.4) : p.alpha;
        ctx.save();
        ctx.globalAlpha = Math.max(0, currentAlpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        ctx.shadowColor = p.glowColor;
        ctx.shadowBlur = 6;
        ctx.fillStyle = p.color;

        if (p.isHeart) {
          // Draw mini heart glyph on canvas
          const s = p.size * 0.6;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.5);
          ctx.bezierCurveTo(s, -s * 1.5, s * 2, 0, 0, s * 1.8);
          ctx.bezierCurveTo(-s * 2, 0, -s, -s * 1.5, 0, -s * 0.5);
          ctx.fill();
        } else {
          // Draw diamond sparkle particle
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Allow user to tap/click anywhere to create an extra celebration firework!
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    launchRocket(clickX + (Math.random() * 40 - 20), canvas.height, clickX, clickY, true);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      className="absolute inset-0 w-full h-full pointer-events-auto z-25 cursor-pointer"
      title="Tap to launch celebration fireworks!"
    />
  );
};
