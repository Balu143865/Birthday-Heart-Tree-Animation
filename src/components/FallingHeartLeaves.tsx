import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface HeartLeaf {
  id: number;
  // Branch origin point in percentage of tree canopy area
  originX: number; // 25% - 75%
  originY: number; // 18% - 52%
  driftXRange: number; // lateral wind drift in pixels
  fallDuration: number; // 6s - 12s for a slow, gentle fluttering drop
  delay: number; // staggered so leaves fall occasionally
  size: number; // 8px - 14px
  color: string;
  rotationStart: number;
  rotationSpeed: number;
  swayFrequency: number;
}

interface FallingHeartLeavesProps {
  active?: boolean;
}

export const FallingHeartLeaves: React.FC<FallingHeartLeavesProps> = ({ active = true }) => {
  const leaves = useMemo<HeartLeaf[]>(() => {
    const list: HeartLeaf[] = [];

    // Botanical heart-leaf palette: fresh soft sage/emerald greens, tender rose, coral peach, golden amber
    const leafColors = [
      '#4ade80', // Soft Fresh Leaf Green
      '#22c55e', // Emerald Foliage
      '#86efac', // Tender Mint Green
      '#a3e635', // Lime Leaf Accent
      '#fde047', // Sunlit Golden Leaf
      '#fb7185', // Rose Leaf Tip
      '#f43f5e', // Crimson Petal Leaf
      '#fda4af', // Blush Pink Leaf
      '#fdba74', // Warm Peach Amber
    ];

    // Key branch attachment coordinate anchors (derived from the SVG branch nodes)
    const branchAnchors = [
      { x: 32, y: 32 }, // Left lower branch
      { x: 22, y: 26 }, // Far left outer branch
      { x: 42, y: 22 }, // Upper left sub-branch
      { x: 50, y: 18 }, // Center top crown
      { x: 58, y: 22 }, // Upper right sub-branch
      { x: 78, y: 26 }, // Far right outer branch
      { x: 68, y: 32 }, // Right lower branch
      { x: 45, y: 38 }, // Central trunk fork
      { x: 55, y: 38 }, // Right central fork
    ];

    let seed = 789;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    // Create 18 subtle, staggered leaves that drop occasionally
    for (let i = 0; i < 18; i++) {
      const anchor = branchAnchors[i % branchAnchors.length];
      const color = leafColors[Math.floor(rnd() * leafColors.length)];
      
      list.push({
        id: i,
        // Small random offset from branch anchor
        originX: anchor.x + (rnd() * 8 - 4),
        originY: anchor.y + (rnd() * 8 - 4),
        driftXRange: (rnd() - 0.5) * 80 + (rnd() > 0.5 ? 25 : -25),
        fallDuration: rnd() * 4 + 7.5, // 7.5s - 11.5s (calm, slow drift)
        delay: rnd() * 8 + (i * 0.8), // Staggered entry
        size: rnd() * 6 + 9, // 9px - 15px
        color,
        rotationStart: rnd() * 360,
        rotationSpeed: (rnd() > 0.5 ? 1 : -1) * (rnd() * 360 + 240),
        swayFrequency: rnd() * 2 + 3,
      });
    }

    return list;
  }, []);

  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          initial={{
            x: `${leaf.originX}%`,
            y: `${leaf.originY}%`,
            opacity: 0,
            scale: 0,
            rotateZ: leaf.rotationStart,
            rotateX: 0,
            rotateY: 0,
          }}
          animate={{
            y: [`${leaf.originY}%`, `${leaf.originY + 15}%`, `${leaf.originY + 45}%`, '98%'],
            x: [
              `${leaf.originX}%`,
              `calc(${leaf.originX}% + ${leaf.driftXRange * 0.4}px)`,
              `calc(${leaf.originX}% - ${leaf.driftXRange * 0.3}px)`,
              `calc(${leaf.originX}% + ${leaf.driftXRange}px)`,
            ],
            opacity: [0, 0.95, 0.85, 0.9, 0],
            scale: [0.4, 1, 0.9, 1, 0.6],
            rotateZ: [leaf.rotationStart, leaf.rotationStart + leaf.rotationSpeed * 0.4, leaf.rotationStart + leaf.rotationSpeed * 0.7, leaf.rotationStart + leaf.rotationSpeed],
            rotateX: [0, 45, -35, 60, 0],
            rotateY: [0, -50, 40, -30, 0],
          }}
          transition={{
            duration: leaf.fallDuration,
            repeat: Infinity,
            delay: leaf.delay,
            ease: [0.25, 0.1, 0.25, 1],
          }}
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
        >
          {/* Heart Leaf Shape SVG */}
          <div className="relative">
            <svg
              width={leaf.size}
              height={leaf.size}
              viewBox="0 0 24 24"
              fill={leaf.color}
              className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)] filter"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {/* Delicate Stem Accent */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[2px] w-[1.5px] h-[3px] rounded-full bg-emerald-800/40"
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
};
