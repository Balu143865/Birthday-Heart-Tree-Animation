import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  color: string;
  type: 'heart' | 'sparkle' | 'dot';
}

interface FloatingParticlesProps {
  count?: number;
  theme?: 'light' | 'dark' | 'ruby';
}

export const FloatingParticles: React.FC<FloatingParticlesProps> = ({ 
  count = 24, 
  theme = 'light' 
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const colors = theme === 'ruby' 
      ? ['#ffc2d1', '#ffe5ec', '#ff8fab', '#ffffff', '#fb7185'] 
      : theme === 'dark'
      ? ['#f43f5e', '#fb7185', '#fda4af', '#fef08a']
      : ['#fda4af', '#f43f5e', '#fb7185', '#fef08a', '#fbcfe8', '#fecdd3'];

    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 12 + 6,
      opacity: Math.random() * 0.5 + 0.2,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: Math.random() > 0.4 ? 'heart' : Math.random() > 0.5 ? 'sparkle' : 'dot',
    }));

    setParticles(newParticles);
  }, [count, theme]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            animation: `floatUpwards ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        >
          {p.type === 'heart' ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill={p.color}
              className="filter drop-shadow-sm"
              style={{ transform: `rotate(${Math.sin(p.id) * 20}deg)` }}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : p.type === 'sparkle' ? (
            <svg
              width={p.size * 0.8}
              height={p.size * 0.8}
              viewBox="0 0 24 24"
              fill={p.color}
            >
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          ) : (
            <div
              className="rounded-full blur-[1px]"
              style={{
                width: p.size * 0.6,
                height: p.size * 0.6,
                backgroundColor: p.color,
              }}
            />
          )}
        </div>
      ))}
      <style>{`
        @keyframes floatUpwards {
          0% {
            transform: translateY(15px) translateX(0px) scale(0.85);
            opacity: 0.1;
          }
          50% {
            transform: translateY(-20px) translateX(10px) scale(1.1);
            opacity: 0.6;
          }
          100% {
            transform: translateY(-50px) translateX(-10px) scale(0.85);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
