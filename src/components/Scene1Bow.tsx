import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/audio';
import { FloatingParticles } from './FloatingParticles';

interface Scene1BowProps {
  onComplete: () => void;
  recipientName?: string;
}

interface BurstHeart {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
}

export const Scene1Bow: React.FC<Scene1BowProps> = ({ onComplete, recipientName }) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0); // 0 to 60px
  const [hasShot, setHasShot] = useState(false);
  const [hasHit, setHasHit] = useState(false);
  const [burstHearts, setBurstHearts] = useState<BurstHeart[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLDivElement>(null);
  const bowRef = useRef<HTMLDivElement>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  // Sound pull throttling
  const lastSoundTime = useRef<number>(0);

  // Position references for arrow flight calculation
  const [positions, setPositions] = useState({
    bowX: 0,
    bowY: 0,
    heartX: 0,
    heartY: 0,
    angle: -38,
    distance: 0,
  });

  const updatePositions = useCallback(() => {
    if (!bowRef.current || !heartRef.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const bowRect = bowRef.current.getBoundingClientRect();
    const heartRect = heartRef.current.getBoundingClientRect();

    const bowCenterX = bowRect.left + bowRect.width / 2 - containerRect.left;
    const bowCenterY = bowRect.top + bowRect.height / 2 - containerRect.top;
    const heartCenterX = heartRect.left + heartRect.width / 2 - containerRect.left;
    const heartCenterY = heartRect.top + heartRect.height / 2 - containerRect.top;

    const dx = heartCenterX - bowCenterX;
    const dy = heartCenterY - bowCenterY;
    const angleRad = Math.atan2(dy, dx);
    const angleDeg = (angleRad * 180) / Math.PI;
    const dist = Math.sqrt(dx * dx + dy * dy);

    setPositions({
      bowX: bowCenterX,
      bowY: bowCenterY,
      heartX: heartCenterX,
      heartY: heartCenterY,
      angle: angleDeg,
      distance: dist,
    });
  }, []);

  useEffect(() => {
    updatePositions();
    const timer1 = setTimeout(updatePositions, 100);
    const timer2 = setTimeout(updatePositions, 350);
    const timer3 = setTimeout(updatePositions, 800);
    window.addEventListener('resize', updatePositions);
    window.addEventListener('orientationchange', updatePositions);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      window.removeEventListener('resize', updatePositions);
      window.removeEventListener('orientationchange', updatePositions);
    };
  }, [updatePositions]);

  const handleShoot = useCallback(() => {
    if (hasShot) return;
    updatePositions();
    setHasShot(true);
    setIsPulling(false);
    setPullDistance(0);

    // Haptic feedback on mobile if supported
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([25, 40, 35]);
      } catch {
        // Ignore
      }
    }

    sound.playArrowRelease();

    // Arrow flight time is ~420ms
    setTimeout(() => {
      setHasHit(true);
      sound.playHeartHit();

      // Generate burst of mini hearts & sparkles
      const hearts: BurstHeart[] = Array.from({ length: 28 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 28 + (Math.random() * 0.4 - 0.2);
        const speed = Math.random() * 95 + 55;
        const colors = ['#f43f5e', '#fb7185', '#fda4af', '#f472b6', '#ec4899', '#fde047'];
        return {
          id: i,
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 15 + 8,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
        };
      });
      setBurstHearts(hearts);

      // Transition to Scene 2 after impact celebration
      setTimeout(() => {
        onComplete();
      }, 850);
    }, 420);
  }, [hasShot, onComplete, updatePositions]);

  // Touch & Pointer drag handling for pulling the bow
  const handleStartPull = (clientX: number, clientY: number) => {
    if (hasShot) return;
    updatePositions();
    setIsPulling(true);
    touchStartPos.current = { x: clientX, y: clientY };
  };

  const handleMovePull = (clientX: number, clientY: number) => {
    if (!isPulling || hasShot || !bowRef.current) return;
    
    const bowRect = bowRef.current.getBoundingClientRect();
    const bowCenterX = bowRect.left + bowRect.width / 2;
    const bowCenterY = bowRect.top + bowRect.height / 2;

    // Vector from cursor/touch to bow center
    const dx = bowCenterX - clientX;
    const dy = bowCenterY - clientY;

    // Calculate pull distance based on touch drag displacement or distance to bow center
    let rawDist = 0;
    if (touchStartPos.current) {
      const touchDx = touchStartPos.current.x - clientX;
      const touchDy = touchStartPos.current.y - clientY;
      // Project drag vector along the back-pull axis
      const touchDist = Math.sqrt(touchDx * touchDx + touchDy * touchDy);
      const centerDist = Math.sqrt(dx * dx + dy * dy);
      rawDist = Math.max(touchDist, centerDist * 0.7);
    } else {
      rawDist = Math.sqrt(dx * dx + dy * dy);
    }

    const dist = Math.min(Math.max(rawDist, 0), 55);
    setPullDistance(dist);

    const now = Date.now();
    if (now - lastSoundTime.current > 110 && dist > 5) {
      sound.playBowPull(dist / 55);
      lastSoundTime.current = now;
    }
  };

  const handleEndPull = () => {
    if (!isPulling || hasShot) return;
    
    if (pullDistance > 12) {
      handleShoot();
    } else {
      setIsPulling(false);
      setPullDistance(0);
    }
    touchStartPos.current = null;
  };

  // Pointer event wrappers
  const handlePointerDown = (e: React.PointerEvent) => {
    handleStartPull(e.clientX, e.clientY);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    handleMovePull(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    handleEndPull();
  };

  // Native touch event handlers to guarantee smooth mobile drag without scroll interference
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleStartPull(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMovePull(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchEnd = () => {
    handleEndPull();
  };

  return (
    <div
      ref={containerRef}
      id="scene-1-container"
      className="relative w-full h-screen bg-[#fbf7f2] flex flex-col justify-between overflow-hidden select-none touch-none cursor-crosshair"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <FloatingParticles count={20} theme="light" />

      {/* Top Text & Heart Target Container */}
      <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-12 z-10">
        
        {/* Top-Right Area: "a little something for you" and Glowing Heart Target */}
        <div className="absolute top-[10%] sm:top-[14%] right-[8%] sm:right-[18%] md:right-[22%] flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.2 }}
            className="text-center mb-4 sm:mb-6"
          >
            <p className="font-cormorant italic text-2xl sm:text-3xl md:text-4xl text-[#871c32] tracking-wide font-medium drop-shadow-sm">
              a little something {recipientName ? `for ${recipientName}` : 'for you'}
            </p>
          </motion.div>

          {/* Glowing Pink 3D Heart */}
          <div className="relative flex items-center justify-center">
            {/* Pulsing Aura Rings */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.35, 0.6, 0.35],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-radial from-rose-300/40 via-pink-400/20 to-transparent blur-xl pointer-events-none"
            />

            {/* Heart Target Element with enlarged mobile touch zone */}
            <motion.div
              ref={heartRef}
              id="target-heart"
              animate={
                hasHit
                  ? {
                      scale: [1, 1.35, 1.15],
                      rotate: [0, -6, 6, 0],
                      filter: [
                        'drop-shadow(0 0 30px rgba(244,63,94,0.8))',
                        'drop-shadow(0 0 70px rgba(251,113,133,1))',
                        'drop-shadow(0 0 40px rgba(244,63,94,0.8))',
                      ],
                    }
                  : {
                      scale: [1, 1.05, 1],
                      filter: [
                        'drop-shadow(0 0 25px rgba(244,63,94,0.45)) drop-shadow(0 15px 35px rgba(225,29,72,0.3))',
                        'drop-shadow(0 0 40px rgba(244,63,94,0.7)) drop-shadow(0 20px 45px rgba(225,29,72,0.4))',
                        'drop-shadow(0 0 25px rgba(244,63,94,0.45)) drop-shadow(0 15px 35px rgba(225,29,72,0.3))',
                      ],
                    }
              }
              transition={
                hasHit
                  ? { duration: 0.5, ease: 'easeOut' }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
              className="relative w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 flex items-center justify-center cursor-pointer touch-manipulation active:scale-95 transition-transform"
              onClick={(e) => {
                e.stopPropagation();
                handleShoot();
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                handleShoot();
              }}
            >
              {/* Radial gradient stylized 3D Heart SVG */}
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <radialGradient id="heartGradient" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#ff85a8" />
                    <stop offset="45%" stopColor="#f43f5e" />
                    <stop offset="85%" stopColor="#be123c" />
                    <stop offset="100%" stopColor="#881337" />
                  </radialGradient>
                  <radialGradient id="heartHighlight" cx="35%" cy="30%" r="35%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
                    <stop offset="60%" stopColor="#ffb3c6" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Heart Body */}
                <path
                  d="M50,88 C50,88 12,62 12,34 C12,18 24,10 36,10 C43,10 47,14 50,18 C53,14 57,10 64,10 C76,10 88,18 88,34 C88,62 50,88 50,88 Z"
                  fill="url(#heartGradient)"
                />

                {/* Soft 3D Gloss Highlight */}
                <path
                  d="M50,88 C50,88 12,62 12,34 C12,18 24,10 36,10 C43,10 47,14 50,18 C53,14 57,10 64,10 C76,10 88,18 88,34 C88,62 50,88 50,88 Z"
                  fill="url(#heartHighlight)"
                />

                {/* Subtle rim glow inner shadow */}
                <path
                  d="M50,85 C46,80 18,58 18,34 C18,22 26,16 36,16 C42,16 46,19 49,23 L50,25 L51,23 C54,19 58,16 64,16 C74,16 82,22 82,34 C82,58 54,80 50,85 Z"
                  fill="none"
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Sparkle accents around heart */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 pointer-events-none"
              >
                <div className="absolute -top-3 left-1/2 text-rose-400 text-xs animate-pulse">✦</div>
                <div className="absolute top-1/2 -right-4 text-pink-400 text-sm animate-pulse" style={{ animationDelay: '1s' }}>✦</div>
                <div className="absolute -bottom-2 left-6 text-rose-300 text-xs animate-pulse" style={{ animationDelay: '1.8s' }}>✧</div>
              </motion.div>
            </motion.div>

            {/* Burst Particles upon Arrow Hit */}
            <AnimatePresence>
              {hasHit && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {burstHearts.map((h) => (
                    <motion.div
                      key={h.id}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                      animate={{
                        x: h.vx * 1.5,
                        y: h.vy * 1.5,
                        opacity: 0,
                        scale: 1.4,
                        rotate: h.rotation + 180,
                      }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="absolute"
                    >
                      <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill={h.color}>
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Visual Aiming / Trajectory Guide Line when Pulling */}
        {isPulling && (
          <div
            className="absolute pointer-events-none z-15"
            style={{
              left: positions.bowX,
              top: positions.bowY,
              width: positions.distance,
              height: 2,
              transformOrigin: '0% 50%',
              transform: `rotate(${positions.angle}deg)`,
            }}
          >
            <div
              className="w-full h-full border-t-2 border-dashed border-rose-400/60"
              style={{
                filter: 'drop-shadow(0 0 4px rgba(244,63,94,0.6))',
              }}
            />
          </div>
        )}

        {/* Bottom-Left Area: Archer's Bow and Cupid Arrow */}
        <div
          ref={bowRef}
          id="bow-control"
          className="absolute bottom-[14%] sm:bottom-[16%] left-[6%] sm:left-[16%] md:left-[20%] flex items-center justify-center select-none touch-none"
          style={{ transform: `rotate(${positions.angle}deg)` }}
          onPointerDown={handlePointerDown}
          onTouchStart={handleTouchStart}
        >
          {/* Interactive Bow Container */}
          <div
            className="relative w-36 h-36 sm:w-48 sm:h-48 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none"
            onClick={() => {
              if (!hasShot && pullDistance < 10) handleShoot();
            }}
          >
            {/* SVG Bow and String */}
            <svg
              viewBox="0 0 160 160"
              className="w-full h-full overflow-visible drop-shadow-md"
            >
              <defs>
                {/* Wood gradient for bow limb */}
                <linearGradient id="woodGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4a2810" />
                  <stop offset="40%" stopColor="#783d19" />
                  <stop offset="70%" stopColor="#542b13" />
                  <stop offset="100%" stopColor="#381b0a" />
                </linearGradient>

                {/* Arrow gradient */}
                <linearGradient id="arrowShaft" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b45309" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              {/* Bow Limbs (Classic curved archery bow that flexes with pull) */}
              <path
                d={`M 50 15 Q ${110 - pullDistance * 0.25} 80 50 145`}
                fill="none"
                stroke="url(#woodGradient)"
                strokeWidth="5.5"
                strokeLinecap="round"
              />

              {/* Bow Grip Wrap */}
              <path
                d={`M ${87 - pullDistance * 0.2} 72 Q ${89 - pullDistance * 0.2} 80 ${87 - pullDistance * 0.2} 88`}
                fill="none"
                stroke="#c29b38"
                strokeWidth="7"
                strokeLinecap="round"
              />

              {/* Bowstring (dynamically pulls back when user pulls) */}
              {isPulling ? (
                <path
                  d={`M 50 15 L ${50 - pullDistance} 80 L 50 145`}
                  fill="none"
                  stroke="#e2d9cc"
                  strokeWidth="2.5"
                />
              ) : (
                <path
                  d="M 50 15 L 50 145"
                  fill="none"
                  stroke="#e2d9cc"
                  strokeWidth="2"
                />
              )}

              {/* Arrow Loaded on Bow (Before Shooting) */}
              {!hasShot && (
                <g
                  transform={`translate(${isPulling ? -pullDistance : 0}, 0)`}
                  className="transition-transform duration-75"
                >
                  {/* Arrow Shaft */}
                  <line
                    x1="20"
                    y1="80"
                    x2="105"
                    y2="80"
                    stroke="#5c381c"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Arrowhead (Pink Cupid Heart) */}
                  <g transform="translate(103, 72) scale(0.65)">
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      fill="#e11d48"
                      transform="rotate(90 12 12)"
                    />
                  </g>

                  {/* Arrow Fletching / Feathers */}
                  <path
                    d="M 22 75 L 14 70 L 16 80 L 14 90 L 22 85"
                    fill="#f43f5e"
                    opacity="0.9"
                  />
                </g>
              )}
            </svg>

            {/* Dynamic Pull Indicator Hint on Mobile */}
            {isPulling && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute -top-10 left-1/2 -translate-x-1/2 bg-stone-900/80 text-white text-[11px] font-sans px-2.5 py-1 rounded-full whitespace-nowrap pointer-events-none shadow-md backdrop-blur-xs"
              >
                Release to Shoot! 🏹
              </motion.div>
            )}
          </div>
        </div>

        {/* Animated Flying Arrow in Transit */}
        {hasShot && !hasHit && (
          <motion.div
            id="flying-arrow"
            initial={{
              left: positions.bowX,
              top: positions.bowY,
              rotate: positions.angle,
              scale: 1,
              opacity: 1,
            }}
            animate={{
              left: positions.heartX,
              top: positions.heartY,
              rotate: positions.angle,
              scale: 0.95,
              opacity: 1,
            }}
            transition={{
              duration: 0.42,
              ease: [0.22, 0.1, 0.25, 1],
            }}
            className="absolute pointer-events-none z-30"
            style={{ transformOrigin: 'center center' }}
          >
            <div className="relative -translate-x-1/2 -translate-y-1/2 w-24 h-6 flex items-center">
              {/* Arrow Shaft */}
              <div className="w-16 h-1 bg-[#5c381c] rounded-full shadow-sm" />
              {/* Cupid Heart Tip */}
              <div className="-ml-1">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#e11d48" className="rotate-90">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
              {/* Trail Glow */}
              <div className="absolute left-0 right-4 h-2.5 bg-gradient-to-r from-transparent via-rose-300/40 to-rose-500/60 blur-[2px] -z-10" />
            </div>
          </motion.div>
        )}

        {/* Embedded Arrow in Heart on Hit */}
        {hasHit && (
          <motion.div
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            className="absolute pointer-events-none z-30"
            style={{
              left: positions.heartX,
              top: positions.heartY,
              transform: `translate(-50%, -50%) rotate(${positions.angle}deg)`,
            }}
          >
            <div className="w-20 h-5 flex items-center">
              <div className="w-12 h-1 bg-[#5c381c] rounded-full" />
              <div className="-ml-1">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#e11d48" className="rotate-90">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bottom Right Call To Action: "PULL & RELEASE / TAP TO SHOOT" */}
        <div className="absolute bottom-6 sm:bottom-10 right-6 sm:right-16 z-20">
          <motion.button
            id="pull-release-hint"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            onClick={handleShoot}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-stone-900/5 hover:bg-stone-900/10 border border-stone-300/70 backdrop-blur-xs transition-all cursor-pointer shadow-xs active:bg-rose-50 touch-manipulation"
          >
            <span className="font-montserrat text-xs sm:text-sm font-semibold tracking-[0.2em] text-stone-700 uppercase">
              PULL & RELEASE / TAP
            </span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-rose-500 font-bold text-sm"
            >
              ➔
            </motion.span>
          </motion.button>
        </div>

      </div>
    </div>
  );
};
