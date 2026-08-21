import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Scene1Bow } from './components/Scene1Bow';
import { Scene2Banner } from './components/Scene2Banner';
import { Scene3Tree } from './components/Scene3Tree';
import { Scene } from './types';
import { sound } from './utils/audio';
import { Volume2, VolumeX, Sparkles, Heart } from 'lucide-react';

export default function App() {
  const [currentScene, setCurrentScene] = useState<Scene>('bow');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [recipientName, setRecipientName] = useState<string>('Papa');
  const [showNameModal, setShowNameModal] = useState<boolean>(false);
  const [tempName, setTempName] = useState<string>('Papa');

  // Check URL params for custom name (e.g., ?to=Papa or ?name=Papa)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get('to') || params.get('name');
    if (toParam) {
      setRecipientName(toParam);
      setTempName(toParam);
    }
  }, []);

  const handleScene1Complete = () => {
    setCurrentScene('banner');
  };

  const handleScene2Complete = () => {
    setCurrentScene('tree');
  };

  const handleReplay = () => {
    sound.stopBackgroundMusic();
    setCurrentScene('bow');
  };

  const toggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setRecipientName(tempName.trim());
    setShowNameModal(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#fbf7f2] select-none">
      
      {/* Top Floating Controls Bar */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-2">
        {/* Name Customization Trigger */}
        <button
          id="customize-name-btn"
          onClick={() => setShowNameModal(true)}
          title="Personalize Name"
          className="p-2.5 rounded-full bg-white/70 hover:bg-white text-stone-600 hover:text-rose-600 border border-stone-200/80 shadow-xs backdrop-blur-xs transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-rose-500" />
        </button>

        {/* Audio Toggle */}
        <button
          id="audio-toggle-btn"
          onClick={toggleSound}
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          className="p-2.5 rounded-full bg-white/70 hover:bg-white text-stone-600 hover:text-stone-900 border border-stone-200/80 shadow-xs backdrop-blur-xs transition-all cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-stone-400" /> : <Volume2 className="w-4 h-4 text-rose-500" />}
        </button>
      </div>

      {/* Main Animated Scene Switcher with Smooth Cross-Fade Transitions */}
      <AnimatePresence mode="wait">
        {currentScene === 'bow' && (
          <motion.div
            key="scene-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
            className="w-full h-full"
          >
            <Scene1Bow
              onComplete={handleScene1Complete}
              recipientName={recipientName}
            />
          </motion.div>
        )}

        {currentScene === 'banner' && (
          <motion.div
            key="scene-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
            className="w-full h-full"
          >
            <Scene2Banner
              onComplete={handleScene2Complete}
              recipientName={recipientName}
            />
          </motion.div>
        )}

        {currentScene === 'tree' && (
          <motion.div
            key="scene-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
            className="w-full h-full"
          >
            <Scene3Tree
              onReplay={handleReplay}
              recipientName={recipientName}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Optional Name Customization Modal */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-stone-100 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
              <h3 className="font-playfair font-bold text-lg text-stone-800">
                Personalize Card
              </h3>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed font-cormorant text-base italic">
              Enter the name of the special person celebrating their birthday:
            </p>
            <form onSubmit={handleSaveName} className="space-y-4">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="e.g. Emma, Alex, Mom..."
                autoFocus
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-400 text-sm font-sans"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNameModal(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-medium bg-rose-500 hover:bg-rose-600 text-white shadow-xs cursor-pointer"
                >
                  Save & Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
