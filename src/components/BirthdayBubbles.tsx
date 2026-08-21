import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/audio';

interface BirthdayBubblesProps {
  active: boolean;
  recipientName?: string;
}

interface BubbleData {
  id: string;
  xPercent: number; // 5% to 95%
  size: number; // bubble diameter (px)
  colorTheme: {
    bg: string;
    border: string;
    glow: string;
    text: string;
    specular: string;
  };
  label: string;
  duration: number; // upward flight time (s)
  swayDist: number; // horizontal sway px
  swayDuration: number;
}

const BUBBLE_PALETTES = [
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(254,205,211,0.55) 45%, rgba(244,63,94,0.35) 100%)',
    border: 'rgba(251, 113, 133, 0.65)',
    glow: 'rgba(244, 63, 94, 0.35)',
    text: '#9f1239',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(254,240,138,0.55) 45%, rgba(234,179,8,0.35) 100%)',
    border: 'rgba(250, 204, 21, 0.65)',
    glow: 'rgba(234, 179, 8, 0.35)',
    text: '#854d0e',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(233,213,255,0.55) 45%, rgba(168,85,247,0.35) 100%)',
    border: 'rgba(192, 132, 252, 0.65)',
    glow: 'rgba(168, 85, 247, 0.35)',
    text: '#6b21a8',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(187,247,208,0.55) 45%, rgba(34,197,94,0.35) 100%)',
    border: 'rgba(74, 222, 128, 0.65)',
    glow: 'rgba(34, 197, 94, 0.35)',
    text: '#166534',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.55) 45%, rgba(56,189,248,0.35) 100%)',
    border: 'rgba(56, 189, 248, 0.65)',
    glow: 'rgba(14, 165, 233, 0.35)',
    text: '#075985',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0%, rgba(254,215,170,0.55) 45%, rgba(249,115,22,0.35) 100%)',
    border: 'rgba(251, 146, 60, 0.65)',
    glow: 'rgba(249, 115, 22, 0.35)',
    text: '#9a3412',
    specular: 'rgba(255, 255, 255, 0.95)',
  },
];

export const BirthdayBubbles: React.FC<BirthdayBubblesProps> = ({ active, recipientName }) => {
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [poppedBubbles, setPoppedBubbles] = useState<Record<string, { x: number; y: number; color: string }>>({});
  const idCounter = useRef(0);

  const getLabels = (): string[] => {
    const base = ['Happy Birthday ✨', 'Happy Birthday 💖', 'Make a Wish 🎂', 'Joy & Love 🌸', 'Sweet Wishes ✨'];
    if (recipientName && recipientName.trim().length > 0) {
      base.unshift(`Happy Birthday ${recipientName} 🎉`, `For ${recipientName} 💝`);
    }
    return base;
  };

  useEffect(() => {
    if (!active) {
      setBubbles([]);
      return;
    }

    const labels = getLabels();

    const spawnBubble = () => {
      setBubbles((prev) => {
        // Keep it subtle: cap active bubbles to max 6 concurrent
        if (prev.length >= 6) return prev;

        idCounter.current += 1;
        const id = `bubble-${idCounter.current}-${Date.now()}`;
        const palette = BUBBLE_PALETTES[Math.floor(Math.random() * BUBBLE_PALETTES.length)];
        const label = labels[Math.floor(Math.random() * labels.length)];
        
        // Random horizontal launch across screen width
        const xPercent = Math.random() * 84 + 8; // 8% - 92%
        const size = Math.floor(Math.random() * 24 + 76); // 76px - 100px diameter
        const duration = Math.random() * 4 + 11; // 11s - 15s slow graceful drift
        const swayDist = Math.random() * 35 + 15;
        const swayDuration = Math.random() * 2 + 3;

        return [
          ...prev,
          {
            id,
            xPercent,
            size,
            colorTheme: palette,
            label,
            duration,
            swayDist,
            swayDuration,
          },
        ];
      });
    };

    // Initial slight delay so it starts gently as petals bloom
    const initialTimer = setTimeout(() => {
      spawnBubble();
    }, 800);

    // Periodically emit a new subtle bubble every 2.4 - 3.6 seconds
    const interval = setInterval(() => {
      spawnBubble();
    }, Math.random() * 1200 + 2600);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [active, recipientName]);

  const handlePop = (id: string, e: React.MouseEvent | React.TouchEvent, color: string) => {
    e.stopPropagation();
    sound.playHeartHit();

    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const clickX = rect.left + rect.width / 2;
    const clickY = rect.top + rect.height / 2;

    setPoppedBubbles((prev) => ({
      ...prev,
      [id]: { x: clickX, y: clickY, color },
    }));

    // Remove popped bubble from list
    setBubbles((prev) => prev.filter((b) => b.id !== id));

    setTimeout(() => {
      setPoppedBubbles((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 700);
  };

  const removeBubble = (id: string) => {
    setBubbles((prev) => prev.filter((b) => b.id !== id));
  };

  if (!active && bubbles.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-18 overflow-hidden select-none">
      <AnimatePresence>
        {bubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            initial={{
              bottom: -bubble.size - 20,
              left: `${bubble.xPercent}%`,
              opacity: 0,
              scale: 0.6,
            }}
            animate={{
              bottom: '108%',
              opacity: [0, 0.95, 0.95, 0.85, 0],
              scale: [0.6, 1, 1, 0.98, 0.9],
              x: [0, bubble.swayDist, -bubble.swayDist, bubble.swayDist * 0.5, 0],
            }}
            transition={{
              bottom: { duration: bubble.duration, ease: 'linear' },
              opacity: { duration: bubble.duration, times: [0, 0.08, 0.75, 0.92, 1] },
              scale: { duration: bubble.duration, times: [0, 0.1, 0.5, 0.85, 1] },
              x: { duration: bubble.swayDuration, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
            }}
            onAnimationComplete={() => removeBubble(bubble.id)}
            className="absolute pointer-events-auto cursor-pointer group touch-manipulation"
            style={{
              width: bubble.size,
              height: bubble.size,
            }}
            onClick={(e) => handlePop(bubble.id, e, bubble.colorTheme.border)}
            onTouchStart={(e) => handlePop(bubble.id, e, bubble.colorTheme.border)}
          >
            {/* Spherical Iridescent Glass Bubble */}
            <div
              className="relative w-full h-full rounded-full flex flex-col items-center justify-center p-2 text-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
              style={{
                background: bubble.colorTheme.bg,
                border: `1.5px solid ${bubble.colorTheme.border}`,
                boxShadow: `0 8px 24px -4px ${bubble.colorTheme.glow}, inset 0 2px 6px rgba(255,255,255,0.8), inset 0 -4px 8px ${bubble.colorTheme.glow}`,
                backdropFilter: 'blur(2px)',
              }}
            >
              {/* Top-Left Curved Specular Reflection */}
              <div
                className="absolute top-1.5 left-2 w-5 h-2.5 rounded-full rotate-[-35deg] pointer-events-none"
                style={{
                  background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.15))',
                }}
              />

              {/* Bottom-Right Subtler Inner Highlight */}
              <div
                className="absolute bottom-2 right-2.5 w-2 h-1.5 rounded-full rotate-[-30deg] opacity-60 pointer-events-none"
                style={{
                  background: 'rgba(255,255,255,0.7)',
                }}
              />

              {/* Floating Text Pill / Label */}
              <span
                className="font-cormorant italic font-semibold text-[11px] sm:text-[12px] leading-tight px-1.5 py-0.5 rounded-full select-none transition-transform"
                style={{
                  color: bubble.colorTheme.text,
                  textShadow: '0 1px 2px rgba(255,255,255,0.8)',
                  filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.05))',
                }}
              >
                {bubble.label}
              </span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Pop Sparkles Particles on Tap */}
      {Object.entries(poppedBubbles).map(([id, pos]) => {
        const item = pos as { x: number; y: number; color: string };
        return (
          <div
            key={`pop-${id}`}
            className="fixed pointer-events-none z-30"
            style={{ left: item.x, top: item.y }}
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (Math.PI * 2 * i) / 12;
              const dist = Math.random() * 32 + 18;
              return (
                <motion.div
                  key={i}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2"
                  style={{ backgroundColor: item.color }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
