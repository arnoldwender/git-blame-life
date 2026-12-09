/**
 * AchievementNotification — Toast notification when an achievement unlocks.
 * Also a panel showing all achievements and their unlock status.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Achievement } from '../hooks/useAchievements';

interface NotificationProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export function AchievementToast({ achievement, onDismiss }: NotificationProps) {
  return (
    <AnimatePresence>
      {achievement && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -50, x: '-50%' }}
          onClick={onDismiss}
          aria-label={`Dismiss unlocked achievement ${achievement.title}`}
          className="fixed top-4 left-1/2 z-[10000] cursor-pointer bg-transparent border-0 p-0 text-left"
        >
          <div
            className="border border-blame-primary/60 bg-black px-5 py-3 flex items-center gap-3"
            style={{ boxShadow: '0 0 30px rgba(204, 68, 255, 0.3)' }}
          >
            <span className="text-2xl">{achievement.icon}</span>
            <div>
              <div className="text-[0.6rem] tracking-[3px] text-[#d67eff]">
                ACHIEVEMENT UNLOCKED
              </div>
              <div className="text-[0.8rem] text-[#f0c7ff] font-bold">
                {achievement.title}
              </div>
              <div className="text-[0.6rem] text-[#d67eff]">
                {achievement.description}
              </div>
            </div>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

interface AchievementPanelProps {
  achievements: Achievement[];
}

export function AchievementPanel({ achievements }: AchievementPanelProps) {
  const [open, setOpen] = useState(false);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full bg-transparent border border-blame-primary/35 text-[#d67eff] font-mono text-[0.65rem] py-2.5 cursor-pointer tracking-[2px] transition-all hover:border-blame-primary/60 hover:text-[#f0c7ff] flex items-center justify-center gap-2"
      >
        <span>ACHIEVEMENTS</span>
        <span className="text-[#e8b3ff]">{unlockedCount}/{achievements.length}</span>
        <span aria-hidden="true" className="text-[0.55rem]">{open ? '▲' : '▼'}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 mt-2">
              {achievements.map((a) => (
                <div
                  key={a.id}
                  className={`border p-2.5 flex items-center gap-2.5 transition-colors ${
                    a.unlocked
                      ? 'border-blame-primary/45 bg-blame-primary/[0.06]'
                      : 'border-blame-primary/20 bg-black'
                  }`}
                >
                  <span className={`text-lg ${a.unlocked ? '' : 'grayscale'}`}>
                    {a.unlocked ? a.icon : '🔒'}
                  </span>
                  <div>
                    <div className="text-[0.65rem] text-[#e8b3ff] font-bold">
                      {a.title}
                    </div>
                    <div className="text-[0.58rem] text-[#d67eff]">
                      {a.unlocked ? a.description : '???'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
