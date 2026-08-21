import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { sound } from '../utils/audio';
import { FloatingParticles } from './FloatingParticles';
import { HeartSparkles } from './HeartSparkles';
import { FallingHeartLeaves } from './FallingHeartLeaves';
import { Fireworks } from './Fireworks';
import { ConfettiExplosion } from './ConfettiExplosion';
import { BirthdayBubbles } from './BirthdayBubbles';

interface Scene3TreeProps {
  onReplay: () => void;
  recipientName?: string;
}

interface TreeFlower {
  id: number;
  x: number; // px relative to heart center
  y: number; // px relative to heart center
  size: number;
  color: string;
  delay: number;
  rotation: number;
  scale: number;
  swayDuration: number;
}

interface DriftingPetal {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

export const Scene3Tree: React.FC<Scene3TreeProps> = ({ onReplay, recipientName }) => {
  const [growthStage, setGrowthStage] = useState<number>(0);
  const [isBlooming, setIsBlooming] = useState<boolean>(false);
  const [showFullCanopy, setShowFullCanopy] = useState<boolean>(false);
  const chimeIntervalRef = useRef<number | null>(null);

  // Generate a lush, dense Heart-Shaped Flower Canopy (450+ petals) matching the reference video
  const flowers = useMemo<TreeFlower[]>(() => {
    const flowerList: TreeFlower[] = [];
    
    // Palette directly matched to video (golden yellows, pastel creams, soft pinks, vivid rose, coral)
    const colorPalette = [
      '#fde047', // Radiant Gold Yellow
      '#facc15', // Warm Gold
      '#fef08a', // Pale Pastel Yellow
      '#fff7ed', // Ivory Blossom
      '#fb7185', // Soft Rose Pink
      '#f43f5e', // Vibrant Fuchsia
      '#fda4af', // Blush Pink
      '#f472b6', // Pink Orchid
      '#ec4899', // Hot Pink
      '#db2777', // Magenta Accent
      '#fdba74', // Soft Peach Coral
      '#fbcfe8', // Sweet Lilac
      '#ffffff', // Shimmer White
    ];

    let seed = 12345;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    // Parametric heart formula
    // x = 16 * sin^3(t)
    // y = -(13 * cos(t) - 5 * cos(2t) - 2 * cos(3t) - cos(4t))
    const getHeartPoint = (t: number, scale = 9.5) => {
      const x = 16 * Math.pow(Math.sin(t), 3) * scale;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
      return { x, y: y + 20 }; // slight downward shift to nest into branches
    };

    let flowerId = 0;

    // 1. DENSE PERIMETER PETALS (Defines the unmistakable crisp heart boundary)
    const perimeterCount = 130;
    for (let i = 0; i < perimeterCount; i++) {
      const t = (i / perimeterCount) * Math.PI * 2;
      const pt = getHeartPoint(t, 9.4 + (rnd() * 0.8 - 0.4));
      
      // Jitter slightly for natural organic flower silhouette
      const jx = pt.x + (rnd() * 10 - 5);
      const jy = pt.y + (rnd() * 10 - 5);
      const distFromCenter = Math.sqrt(jx * jx + jy * jy);

      const color = colorPalette[Math.floor(rnd() * colorPalette.length)];
      const delay = 2.4 + (distFromCenter / 170) * 1.8 + rnd() * 0.4;

      flowerList.push({
        id: flowerId++,
        x: jx,
        y: jy,
        size: rnd() * 8 + 12, // 12px - 20px
        color,
        delay,
        rotation: rnd() * 70 - 35,
        scale: rnd() * 0.35 + 0.85,
        swayDuration: rnd() * 2.5 + 3,
      });
    }

    // 2. DENSE INTERIOR VOLUME PETALS (Gives lush fullness and depth)
    const interiorCount = 330;
    for (let i = 0; i < interiorCount; i++) {
      const t = rnd() * Math.PI * 2;
      // Area-preserving radial distribution inside heart
      const r = Math.pow(rnd(), 0.65); // bias slightly toward outer-mid volume
      const pt = getHeartPoint(t, 9.2);

      const jx = pt.x * r + (rnd() * 12 - 6);
      const jy = pt.y * r + (rnd() * 12 - 6);
      const distFromCenter = Math.sqrt(jx * jx + jy * jy);

      // Color selection (yellows clustered nicely with pinks)
      const color = colorPalette[Math.floor(rnd() * colorPalette.length)];
      const delay = 2.3 + (distFromCenter / 160) * 2.0 + rnd() * 0.5;

      flowerList.push({
        id: flowerId++,
        x: jx,
        y: jy,
        size: rnd() * 9 + 11, // 11px - 20px
        color,
        delay,
        rotation: rnd() * 80 - 40,
        scale: rnd() * 0.4 + 0.8,
        swayDuration: rnd() * 2.5 + 3.2,
      });
    }

    // Sort by delay so blossoms animate smoothly in waves from center outwards
    return flowerList.sort((a, b) => a.delay - b.delay);
  }, []);

  // Drifting fallen petals
  const driftingPetals = useMemo<DriftingPetal[]>(() => {
    const list: DriftingPetal[] = [];
    const colors = ['#fde047', '#f43f5e', '#fb7185', '#fda4af', '#facc15'];
    for (let i = 0; i < 22; i++) {
      list.push({
        id: i,
        x: Math.random() * 50 + 25,
        y: Math.random() * 25 + 35,
        size: Math.random() * 8 + 7,
        color: colors[i % colors.length],
        duration: Math.random() * 6 + 5.5,
        delay: Math.random() * 5 + 4,
      });
    }
    return list;
  }, []);

  // Growth orchestration
  useEffect(() => {
    // Start sweet acoustic/piano background melody
    sound.startBackgroundMusic();

    // Stage 1: Trunk reaches upwards
    const t1 = setTimeout(() => setGrowthStage(1), 250);
    // Stage 2: Branches spread outward
    const t2 = setTimeout(() => setGrowthStage(2), 1200);
    // Stage 3: Blooming erupts in vibrant color
    const t3 = setTimeout(() => {
      setGrowthStage(3);
      setIsBlooming(true);

      // Swell music volume and introduce acoustic harp arpeggios + warm string pad track
      sound.setMusicIntensity('blooming');

      // Play soft harmonic chimes as flowers burst open
      let count = 0;
      chimeIntervalRef.current = window.setInterval(() => {
        if (count < 18) {
          sound.playBloomChime();
          count++;
        } else if (chimeIntervalRef.current) {
          clearInterval(chimeIntervalRef.current);
        }
      }, 220);
    }, 2200);

    // Stage 4: Full canopy established with breathing wind & grand celebration
    const t4 = setTimeout(() => {
      setShowFullCanopy(true);
      // Elevate soundtrack to triumphant celebration intensity with shimmer bells
      sound.setMusicIntensity('celebration');
    }, 5200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
    };
  }, []);

  return (
    <div
      id="scene-3-tree-container"
      className="relative w-full h-screen bg-[#fdfbf7] flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Soft Ambient Sparkles & Floating Hearts */}
      <FloatingParticles count={24} theme="light" />

      {/* Screen-Wide Magical Heart-Shaped Sparkle Particle System */}
      <HeartSparkles count={42} />

      {/* Subtle Falling Heart Leaves dropping from branches toward ground */}
      <FallingHeartLeaves active={isBlooming || showFullCanopy} />

      {/* Floating Colored 'Happy Birthday' Bubbles drifting upward during blooming */}
      <BirthdayBubbles active={isBlooming || showFullCanopy} recipientName={recipientName} />

      {/* Celebratory Particle-Based Fireworks when tree reaches fully-bloomed state */}
      <Fireworks active={showFullCanopy} />

      {/* Celebratory Canvas-Based Confetti Cannon & Fountain Explosion */}
      <ConfettiExplosion active={showFullCanopy} />

      {/* Floating Drifting Hearts in Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 50 }}
            animate={{
              opacity: [0, 0.4, 0],
              y: [-10, -170],
              x: [0, (i % 2 === 0 ? 1 : -1) * 30],
              rotate: [0, (i % 2 === 0 ? 12 : -12)],
            }}
            transition={{
              duration: 7 + i * 1.5,
              repeat: Infinity,
              delay: 1.2 + i * 0.8,
              ease: 'easeInOut',
            }}
            className="absolute"
            style={{
              left: `${10 + (i * 11)}%`,
              bottom: `${12 + (i * 7)}%`,
            }}
          >
            <svg width={14 + (i % 3) * 5} height={14 + (i % 3) * 5} viewBox="0 0 24 24" fill="#fda4af">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* Main Screen Layout */}
      <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between p-4 sm:p-8 md:p-14 z-10">
        
        {/* Left Side: Typography Section */}
        <div className="w-full md:w-5/12 flex flex-col justify-center items-center md:items-start text-center md:text-left md:pl-4 lg:pl-10 pt-2 sm:pt-4 md:pt-0 z-20">
          
          {/* Subtitle: "and... make it count" */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.1, delay: 0.3 }}
            className="mb-0.5 sm:mb-1 w-full"
          >
            <p className="font-cormorant italic text-lg sm:text-2xl md:text-3xl lg:text-4xl text-[#7a1835] font-medium tracking-wide">
              and... make it count
            </p>
          </motion.div>

          {/* Main Title: "Happy Birthday" with "Papa" centered */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.3, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="my-1 flex flex-col items-center md:items-start w-full"
          >
            <h1 className="font-vibes text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-[#8e1939] font-normal leading-[1.05] tracking-normal drop-shadow-xs">
              Happy Birthday
            </h1>
            {recipientName && (
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 1.0 }}
                className="font-vibes text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-[#a81c44] font-normal tracking-wide text-center self-center md:self-start md:pl-6 -mt-1 sm:-mt-2 drop-shadow-xs"
              >
                {recipientName}
              </motion.span>
            )}
          </motion.div>

          {/* Bottom Line: "here's to a year that blooms" */}
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.1, delay: 1.1 }}
            className="mt-0.5 sm:mt-2 w-full"
          >
            <p className="font-cormorant italic text-base sm:text-xl md:text-2xl lg:text-3xl text-[#7a1835]/90 tracking-wide font-normal">
              here's to a year that blooms
            </p>
          </motion.div>

        </div>

        {/* Right Side: The Growing Blooming Heart Tree */}
        <div className="relative w-full md:w-7/12 h-[62vh] sm:h-[68vh] md:h-full flex items-end justify-center md:justify-end md:pr-4 lg:pr-10">
          
          <div className="relative w-full max-w-[480px] sm:max-w-[540px] md:max-w-[620px] h-full max-h-[580px] sm:max-h-[640px] md:max-h-[720px] flex items-end justify-center">
            
            {/* SVG Tree Trunk & Branch Skeleton */}
            <svg
              viewBox="0 0 400 520"
              className="w-full h-full overflow-visible drop-shadow-xs"
            >
              <defs>
                {/* Organic Tree Bark Gradient */}
                <linearGradient id="treeBarkGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#241108" />
                  <stop offset="35%" stopColor="#3d1f11" />
                  <stop offset="70%" stopColor="#542c18" />
                  <stop offset="100%" stopColor="#67371f" />
                </linearGradient>

                {/* Branch Tapering Gradient */}
                <linearGradient id="branchGradient" x1="0%" y1="100%" x2="50%" y2="0%">
                  <stop offset="0%" stopColor="#3d1f11" />
                  <stop offset="60%" stopColor="#5c321d" />
                  <stop offset="100%" stopColor="#754127" />
                </linearGradient>
              </defs>

              {/* Main Trunk (Grows from ground up with natural organic curve) */}
              <motion.path
                d="M 215 520 C 215 440 205 360 205 300 C 205 255 210 225 210 200"
                fill="none"
                stroke="url(#treeBarkGradient)"
                strokeWidth="16"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 1 ? 1 : 0 }}
                transition={{ duration: 1.3, ease: [0.33, 1, 0.68, 1] }}
              />

              {/* Trunk Base Root Flares */}
              <motion.path
                d="M 215 500 C 200 510 185 518 175 520"
                fill="none"
                stroke="url(#treeBarkGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 1 ? 1 : 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
              />
              <motion.path
                d="M 215 500 C 230 510 245 518 255 520"
                fill="none"
                stroke="url(#treeBarkGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 1 ? 1 : 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
              />

              {/* Left Branch Cradle (Curves gently to support the left heart lobe) */}
              <motion.path
                d="M 207 270 C 185 240 155 200 120 170 C 95 148 70 145 50 155"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.25, ease: 'easeOut' }}
              />

              {/* Right Branch Cradle (Curves gently to support the right heart lobe) */}
              <motion.path
                d="M 208 265 C 230 235 265 195 300 170 C 330 148 355 145 375 155"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.35, ease: 'easeOut' }}
              />

              {/* Upper Center Support Branches */}
              <motion.path
                d="M 210 225 C 205 185 190 145 165 115"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 1.0, delay: 0.5, ease: 'easeOut' }}
              />

              <motion.path
                d="M 210 225 C 215 185 230 145 255 115"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 1.0, delay: 0.55, ease: 'easeOut' }}
              />

              {/* Mid-Left Sub-Branches */}
              <motion.path
                d="M 135 185 C 115 155 100 120 85 100"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="4.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 0.85, delay: 0.7, ease: 'easeOut' }}
              />

              {/* Mid-Right Sub-Branches */}
              <motion.path
                d="M 285 185 C 305 155 320 120 335 100"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="4.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 0.85, delay: 0.75, ease: 'easeOut' }}
              />

              {/* Lower Heart-Wing Sprigs */}
              <motion.path
                d="M 160 215 C 135 225 110 240 88 250"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 0.75, delay: 0.8, ease: 'easeOut' }}
              />

              <motion.path
                d="M 260 215 C 285 225 310 240 332 250"
                fill="none"
                stroke="url(#branchGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: growthStage >= 2 ? 1 : 0 }}
                transition={{ duration: 0.75, delay: 0.85, ease: 'easeOut' }}
              />
            </svg>

            {/* DENSE Blooming Heart Canopy Container */}
            <div
              className="absolute top-[2%] sm:top-[4%] md:top-[6%] left-1/2 -translate-x-[48%] w-[320px] sm:w-[380px] md:w-[440px] h-[320px] sm:h-[380px] md:h-[440px] pointer-events-none"
            >
              {/* Blooming Flowers Loop (450+ petals) */}
              {flowers.map((f) => (
                <motion.div
                  key={f.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    isBlooming
                      ? {
                          scale: [0, f.scale * 1.3, f.scale],
                          opacity: [0, 1, 1],
                        }
                      : { scale: 0, opacity: 0 }
                  }
                  transition={{
                    duration: 0.65,
                    delay: f.delay,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `calc(50% + ${f.x}px)`,
                    top: `calc(44% + ${f.y}px)`,
                  }}
                >
                  {/* Heart Flower SVG with gentle wind sway */}
                  <motion.div
                    animate={
                      showFullCanopy
                        ? {
                            rotate: [f.rotation - 3, f.rotation + 3, f.rotation - 3],
                            y: [0, -1.5, 0],
                          }
                        : {}
                    }
                    transition={{
                      duration: f.swayDuration,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: (f.id % 12) * 0.15,
                    }}
                  >
                    <svg
                      width={f.size}
                      height={f.size}
                      viewBox="0 0 24 24"
                      fill={f.color}
                      className="filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]"
                      style={{
                        transform: `rotate(${f.rotation}deg)`,
                      }}
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </motion.div>
                </motion.div>
              ))}

              {/* Heart Tree Center Ambient Radial Glow */}
              {showFullCanopy && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: [0.35, 0.65, 0.35],
                    scale: [0.95, 1.05, 0.95],
                  }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-radial from-amber-200/40 via-rose-300/25 to-transparent blur-xl pointer-events-none -z-10"
                />
              )}
            </div>

            {/* Drifting Falling Petals from Tree Crown */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {showFullCanopy &&
                driftingPetals.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{
                      x: p.x + '%',
                      y: p.y + '%',
                      opacity: 0,
                      rotate: 0,
                    }}
                    animate={{
                      y: ['25%', '96%'],
                      x: [`${p.x}%`, `${p.x - 22 + Math.sin(p.id) * 16}%`],
                      opacity: [0, 0.9, 0.75, 0],
                      rotate: [0, 180, 360],
                    }}
                    transition={{
                      duration: p.duration,
                      repeat: Infinity,
                      delay: p.delay,
                      ease: 'easeInOut',
                    }}
                    className="absolute"
                  >
                    <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </motion.div>
                ))}
            </div>

          </div>

        </div>

      </div>

      {/* Interactive Controls (Replay & Audio Toggle) */}
      <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center gap-3 z-30">
        {/* Replay Button */}
        <motion.button
          id="replay-button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 2.8 }}
          onClick={onReplay}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 hover:bg-white border border-stone-200 shadow-sm backdrop-blur-xs text-stone-700 transition-all cursor-pointer"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span className="font-montserrat text-xs font-semibold tracking-wider uppercase text-stone-600">
            Replay
          </span>
        </motion.button>
      </div>

    </div>
  );
};
