import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface SparkleParticle {
  id: number;
  startX: number; // percentage 0 - 100
  startY: number; // percentage 0 - 100
  size: number;
  color: string;
  glowColor: string;
  duration: number; // slow drift 8s - 18s
  delay: number;
  driftX: number; // horizontal wander px
  driftY: number; // vertical wander px
  swayFreq: number;
  rotation: number;
  type: 'heart-sparkle' | 'mini-heart' | 'star-glint';
}

interface HeartSparklesProps {
  count?: number;
}

export const HeartSparkles: React.FC<HeartSparklesProps> = ({ count = 38 }) => {
  const sparkles = useMemo<SparkleParticle[]>(() => {
    const list: SparkleParticle[] = [];

    // Warm, magical color palette: golden, soft blush, vivid rose, warm champagne, crystalline white
    const palettes = [
      { color: '#fde047', glow: 'rgba(253, 224, 71, 0.6)' }, // Gold Sparkle
      { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.45)' },  // Rose
      { color: '#fb7185', glow: 'rgba(251, 113, 133, 0.5)' }, // Blush
      { color: '#fda4af', glow: 'rgba(253, 164, 175, 0.4)' }, // Pastel Pink
      { color: '#facc15', glow: 'rgba(250, 204, 21, 0.55)' }, // Warm Amber Gold
      { color: '#ffffff', glow: 'rgba(255, 255, 255, 0.7)' }, // Star Diamond White
      { color: '#fdba74', glow: 'rgba(253, 186, 116, 0.5)' }, // Soft Peach
      { color: '#f472b6', glow: 'rgba(244, 114, 182, 0.45)' },// Pink Orchid
    ];

    let seed = 42;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < count; i++) {
      const palette = palettes[Math.floor(rnd() * palettes.length)];
      const typeRand = rnd();
      const type: 'heart-sparkle' | 'mini-heart' | 'star-glint' = 
        typeRand < 0.45 ? 'heart-sparkle' : typeRand < 0.8 ? 'mini-heart' : 'star-glint';

      list.push({
        id: i,
        startX: rnd() * 100,
        startY: rnd() * 100,
        size: rnd() * 8 + 8, // 8px to 16px
        color: palette.color,
        glowColor: palette.glow,
        duration: rnd() * 7 + 9, // 9s to 16s for slow gentle drift
        delay: rnd() * 6,
        driftX: (rnd() - 0.5) * 60, // gentle horizontal wander
        driftY: -(rnd() * 80 + 40), // slow upward rise
        swayFreq: rnd() * 3 + 2.5,
        rotation: rnd() * 50 - 25,
        type,
      });
    }

    return list;
  }, [count]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-15">
      {sparkles.map((sp) => (
        <motion.div
          key={sp.id}
          initial={{
            x: 0,
            y: 0,
            opacity: 0,
            scale: 0.2,
          }}
          animate={{
            x: [0, sp.driftX * 0.5, sp.driftX, sp.driftX * 0.7, 0],
            y: [0, sp.driftY * 0.4, sp.driftY * 0.8, sp.driftY],
            opacity: [0, 0.85, 0.35, 0.9, 0],
            scale: [0.3, 1, 0.7, 1.1, 0.2],
            rotate: [sp.rotation, sp.rotation + 15, sp.rotation - 15, sp.rotation + 25],
          }}
          transition={{
            duration: sp.duration,
            repeat: Infinity,
            delay: sp.delay,
            ease: 'easeInOut',
          }}
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${sp.startX}%`,
            top: `${sp.startY}%`,
            filter: `drop-shadow(0 0 5px ${sp.glowColor})`,
          }}
        >
          {sp.type === 'heart-sparkle' ? (
            /* Combined Heart + Star Sparkle Glyph */
            <div className="relative flex items-center justify-center">
              {/* Heart Background Base */}
              <svg
                width={sp.size}
                height={sp.size}
                viewBox="0 0 24 24"
                fill={sp.color}
                opacity={0.9}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              {/* Center 4-point Sparkle Glint */}
              <svg
                width={sp.size * 0.85}
                height={sp.size * 0.85}
                viewBox="0 0 24 24"
                fill="#ffffff"
                className="absolute inset-0 m-auto animate-pulse"
              >
                <path d="M12 0L14.2 9.8L24 12L14.2 14.2L12 24L9.8 14.2L0 12L9.8 9.8L12 0Z" />
              </svg>
            </div>
          ) : sp.type === 'mini-heart' ? (
            /* Pure Glowing Mini Heart */
            <svg
              width={sp.size * 0.9}
              height={sp.size * 0.9}
              viewBox="0 0 24 24"
              fill={sp.color}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            /* Diamond 4-Point Star Glint */
            <svg
              width={sp.size * 0.75}
              height={sp.size * 0.75}
              viewBox="0 0 24 24"
              fill={sp.color}
            >
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
};
