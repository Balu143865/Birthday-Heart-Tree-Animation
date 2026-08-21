import React, { useEffect, useRef } from 'react';
import { sound } from '../utils/audio';

interface ConfettiExplosionProps {
  active: boolean;
}

type ConfettiShape = 'rect' | 'heart' | 'circle' | 'star' | 'ribbon';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  shape: ConfettiShape;
  color: string;
  size: number;
  length?: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  wobble: number;
  wobbleSpeed: number;
}

export const ConfettiExplosion: React.FC<ConfettiExplosionProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<ConfettiPiece[]>([]);
  const timeoutsRef = useRef<number[]>([]);

  // Festive Palette: Gold, Rose, Magenta, Coral, Emerald, Sky Blue, Lavender, Ruby
  const confettiPalette = [
    '#fde047', // Radiant Gold
    '#facc15', // Amber Gold
    '#f43f5e', // Rose Crimson
    '#fb7185', // Soft Rose Pink
    '#ec4899', // Fuchsia Magenta
    '#fda4af', // Blossom Blush
    '#22c55e', // Spring Emerald
    '#4ade80', // Mint Foliage
    '#38bdf8', // Sky Blue
    '#a855f7', // Vivid Purple
    '#c084fc', // Lilac
    '#fb923c', // Warm Coral
    '#fdba74', // Peach
    '#ffffff', // Diamond White
  ];

  // Helper to spawn a cannon blast from a specific origin
  const fireCannon = (
    startX: number,
    startY: number,
    angleDeg: number,
    spreadDeg: number,
    count: number,
    baseSpeed: number,
  ) => {
    sound.playConfettiPop();

    const shapes: ConfettiShape[] = ['rect', 'heart', 'circle', 'star', 'ribbon'];

    for (let i = 0; i < count; i++) {
      const angle = ((angleDeg + (Math.random() - 0.5) * spreadDeg) * Math.PI) / 180;
      const speed = baseSpeed * (0.65 + Math.random() * 0.75);
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const color = confettiPalette[Math.floor(Math.random() * confettiPalette.length)];
      const size = shape === 'ribbon' ? Math.random() * 5 + 4 : Math.random() * 8 + 6;

      particlesRef.current.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        shape,
        color,
        size,
        length: shape === 'ribbon' ? Math.random() * 16 + 14 : undefined,
        alpha: 1,
        decay: Math.random() * 0.0035 + 0.0025, // Long lingering confetti celebration
        gravity: shape === 'heart' || shape === 'ribbon' ? 0.12 : 0.15,
        drag: 0.982,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: (Math.random() - 0.5) * 0.12,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.08 + 0.03,
      });
    }
  };

  // Helper to spawn a radial fountain explosion (e.g. over tree crown)
  const fireRadialFountain = (centerX: number, centerY: number, count: number) => {
    sound.playConfettiPop();

    const shapes: ConfettiShape[] = ['rect', 'heart', 'circle', 'star'];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 4;
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const color = confettiPalette[Math.floor(Math.random() * confettiPalette.length)];

      particlesRef.current.push({
        x: centerX + (Math.random() * 40 - 20),
        y: centerY + (Math.random() * 40 - 20),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5, // Slight upward bias
        shape,
        color,
        size: Math.random() * 8 + 6,
        alpha: 1,
        decay: Math.random() * 0.004 + 0.0025,
        gravity: 0.14,
        drag: 0.978,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.18,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: (Math.random() - 0.5) * 0.14,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.08 + 0.03,
      });
    }
  };

  // Automatic celebration sequence upon tree blooming completion
  useEffect(() => {
    if (!active) return;

    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];

    const schedule = (callback: () => void, delayMs: number) => {
      const timer = window.setTimeout(callback, delayMs);
      timeoutsRef.current.push(timer);
    };

    // 1. Initial Grand Dual Side Cannons
    schedule(() => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.width;
      const h = canvasRef.current.height;
      // Left Cannon shooting up-right
      fireCannon(w * 0.05, h * 0.95, -60, 45, 75, 17);
      // Right Cannon shooting up-left
      fireCannon(w * 0.95, h * 0.95, -120, 45, 75, 17);
    }, 100);

    // 2. Central Crown Canopy Fountain Burst over the tree
    schedule(() => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.width;
      const h = canvasRef.current.height;
      fireRadialFountain(w * 0.5, h * 0.32, 90);
    }, 450);

    // 3. Staggered celebratory follow-up wave
    schedule(() => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.width;
      const h = canvasRef.current.height;
      fireCannon(w * 0.15, h * 0.92, -55, 35, 60, 15);
      fireCannon(w * 0.85, h * 0.92, -125, 35, 60, 15);
    }, 1200);

    // 4. Climax rain fountain burst
    schedule(() => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.width;
      const h = canvasRef.current.height;
      fireRadialFountain(w * 0.38, h * 0.28, 50);
      fireRadialFountain(w * 0.62, h * 0.28, 50);
    }, 2200);

    // 5. Gentle recurring ambient pop
    schedule(() => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.width;
      const h = canvasRef.current.height;
      fireCannon(w * 0.5, h * 0.96, -90, 60, 65, 16);
    }, 4000);

    return () => {
      timeoutsRef.current.forEach((t) => clearTimeout(t));
      timeoutsRef.current = [];
    };
  }, [active]);

  // Main Canvas Render & Animation Loop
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

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];

        // Apply physics
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;

        // Gentle horizontal wind wobble
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.8;
        p.y += p.vy;

        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > canvas.height + 40) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        // 3D tilt transformation for realistic fluttering ribbon/card effect
        const scaleX = Math.cos(p.tilt);
        ctx.scale(scaleX, 1);

        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          // 3D Fluttering Rectangle Foil
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.7);
        } else if (p.shape === 'ribbon') {
          // Long curled streamer ribbon
          const len = p.length || 20;
          ctx.fillRect(-p.size / 2, -len / 2, p.size, len);
        } else if (p.shape === 'circle') {
          // Confetti Dot
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          // Diamond 4-point star
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.35, -s * 0.35);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.35, s * 0.35);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.35, s * 0.35);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.35, -s * 0.35);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'heart') {
          // Mini Confetti Heart
          const s = p.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.4);
          ctx.bezierCurveTo(s, -s * 1.4, s * 1.8, 0, 0, s * 1.5);
          ctx.bezierCurveTo(-s * 1.8, 0, -s, -s * 1.4, 0, -s * 0.4);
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

  // Allow clicking anywhere to pop interactive celebratory confetti at pointer location
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    fireRadialFountain(clickX, clickY, 40);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      className="absolute inset-0 w-full h-full pointer-events-none z-22 select-none"
    />
  );
};
