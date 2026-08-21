import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { FloatingParticles } from './FloatingParticles';

interface Scene2BannerProps {
  onComplete: () => void;
  recipientName?: string;
}

export const Scene2Banner: React.FC<Scene2BannerProps> = ({ onComplete, recipientName }) => {
  useEffect(() => {
    // Cinematic hold time before transitioning to Scene 3
    const timer = setTimeout(() => {
      onComplete();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      id="scene-2-banner"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="relative w-full h-screen bg-[#0d0408] flex flex-col justify-between overflow-hidden cursor-pointer select-none"
      onClick={onComplete}
    >
      {/* Top Letterbox Bar */}
      <motion.div
        initial={{ height: 0 }}
        animate={{ height: '10%' }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        className="w-full bg-[#0a0206] z-20"
      />

      {/* Main Ruby-Magenta Cinematic Center Stage */}
      <div className="relative flex-1 w-full flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#830a38] via-[#a81347] to-[#600527] px-6">
        
        {/* Soft Radial Ambient Lighting */}
        <div className="absolute inset-0 bg-radial from-rose-500/25 via-pink-600/10 to-transparent pointer-events-none" />

        {/* Ambient Ruby Particles & Sparkles */}
        <FloatingParticles count={28} theme="ruby" />

        {/* Centered Typography Hierarchy */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-3 sm:space-y-4 md:space-y-6">
          
          {/* Top Subtitle: "make a wish..." */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="font-cormorant italic text-xl sm:text-2xl md:text-3xl lg:text-4xl text-rose-200/90 font-normal tracking-wider drop-shadow-sm"
          >
            make a wish...
          </motion.p>

          {/* Center Title: "Happy Birthday Papa" (Bold High-Contrast Display Serif & Calligraphy) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <h1 className="font-playfair text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-bold text-white tracking-tight leading-none drop-shadow-[0_10px_25px_rgba(0,0,0,0.4)]">
              Happy Birthday
            </h1>
            {recipientName && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.0 }}
                className="font-vibes text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-rose-200 mt-1 sm:mt-2 font-normal drop-shadow-[0_5px_15px_rgba(0,0,0,0.3)]"
              >
                {recipientName}
              </motion.p>
            )}
          </motion.div>

          {/* Bottom Subtitle: "to someone worth celebrating" */}
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.4 }}
            className="font-cormorant italic text-base sm:text-xl md:text-2xl text-rose-100/85 tracking-widest pt-2 font-light drop-shadow-sm"
          >
            to someone worth celebrating
          </motion.p>

        </div>

        {/* Subtle Tap to Continue Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, delay: 2 }}
          className="absolute bottom-4 text-xs font-montserrat tracking-[0.2em] text-rose-200/50 uppercase"
        >
          tap to continue
        </motion.div>
      </div>

      {/* Bottom Letterbox Bar */}
      <motion.div
        initial={{ height: 0 }}
        animate={{ height: '10%' }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        className="w-full bg-[#0a0206] z-20"
      />
    </motion.div>
  );
};
