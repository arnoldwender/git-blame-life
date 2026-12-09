/**
 * GlobalCounter — Running counter of total blames with zero responsibility accepted.
 * Uses localStorage to persist across sessions.
 */
import { motion } from 'framer-motion';

interface GlobalCounterProps {
  totalBlames: number;
}

export default function GlobalCounter({ totalBlames }: GlobalCounterProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center py-3 mb-6 border border-blame-primary/25 bg-blame-primary/[0.02]"
    >
      <div className="text-[0.65rem] tracking-[3px] text-[#d67eff]">
        <motion.span
          key={totalBlames}
          initial={{ scale: 1.4, color: '#e085ff' }}
          animate={{ scale: 1, color: '#cc44ff' }}
          transition={{ duration: 0.3 }}
          className="inline-block text-[0.8rem] font-bold mx-1 tabular-nums"
        >
          {totalBlames.toLocaleString()}
        </motion.span>
        LIFE DECISIONS BLAMED&nbsp;&nbsp;&bull;&nbsp;&nbsp;
        <span className="text-red-400">0</span> RESPONSIBILITIES ACCEPTED
      </div>
    </motion.div>
  );
}
