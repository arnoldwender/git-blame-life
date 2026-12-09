/**
 * Achievement system — tracks blame milestones and unlocks.
 * Persists to localStorage only after user interaction.
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { playAchievementSound } from '../utils/sound';
import { fireAchievementConfetti } from '../utils/confetti';
import { parseStoredAchievements, parseStoredCounts, type Counts } from '../utils/storage';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

const ACHIEVEMENT_DEFS: Omit<Achievement, 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'first-blame',
    title: 'First Blame',
    description: 'Blamed someone for the very first time',
    icon: '🎯',
  },
  {
    id: 'blame-shifter',
    title: 'Blame Shifter',
    description: 'Blamed 5 different things',
    icon: '🔀',
  },
  {
    id: 'zero-accountability',
    title: 'Zero Accountability',
    description: '10 blames without self-blame',
    icon: '🏆',
  },
  {
    id: 'blame-addict',
    title: 'Blame Addict',
    description: '25 total blames — you need help',
    icon: '💉',
  },
  {
    id: 'roulette-spinner',
    title: 'Wheel of Misfortune',
    description: 'Spun the blame roulette',
    icon: '🎰',
  },
  {
    id: 'merge-resolver',
    title: 'Conflict Resolver',
    description: 'Resolved a life merge conflict',
    icon: '🔧',
  },
  {
    id: 'reverter',
    title: 'ctrl+Z Life',
    description: 'Reverted a life decision',
    icon: '⏪',
  },
  {
    id: 'easter-egg',
    title: 'Hidden Commit',
    description: 'Found an easter egg',
    icon: '🥚',
  },
];

const KNOWN_IDS = ACHIEVEMENT_DEFS.map((d) => d.id);
const STORAGE_KEY = 'git-blame-life-achievements';
const COUNT_KEY = 'git-blame-life-counts';

function loadAchievements(): Achievement[] {
  try {
    const saved = parseStoredAchievements(localStorage.getItem(STORAGE_KEY), KNOWN_IDS);
    return ACHIEVEMENT_DEFS.map((def) => ({
      ...def,
      unlocked: Boolean(saved[def.id]),
      unlockedAt: saved[def.id],
    }));
  } catch {
    return ACHIEVEMENT_DEFS.map((def) => ({ ...def, unlocked: false }));
  }
}

function loadCounts(): Counts {
  try {
    return parseStoredCounts(localStorage.getItem(COUNT_KEY));
  } catch {
    return { totalBlames: 0, selfBlames: 0 };
  }
}

export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>(loadAchievements);
  const [counts, setCounts] = useState<Counts>(loadCounts);
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement | null>(null);

  const achievementsRef = useRef(achievements);
  achievementsRef.current = achievements;
  const countsRef = useRef(counts);
  countsRef.current = counts;
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, []);

  const unlock = useCallback((id: string) => {
    const existing = achievementsRef.current.find((a) => a.id === id);
    if (!existing || existing.unlocked) return;

    const now = Date.now();
    const updated = achievementsRef.current.map((a) =>
      a.id === id ? { ...a, unlocked: true, unlockedAt: now } : a
    );
    achievementsRef.current = updated;
    setAchievements(updated);

    const map: Record<string, number> = {};
    updated.forEach((a) => {
      if (a.unlocked && a.unlockedAt) map[a.id] = a.unlockedAt;
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      /* ignore storage errors */
    }

    const unlockedItem = updated.find((a) => a.id === id) ?? null;
    setNewlyUnlocked(unlockedItem);
    playAchievementSound();
    fireAchievementConfetti();

    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => setNewlyUnlocked(null), 3000);
  }, []);

  const recordBlame = useCallback(
    (isSelfBlame: boolean) => {
      const next: Counts = {
        totalBlames: countsRef.current.totalBlames + 1,
        selfBlames: countsRef.current.selfBlames + (isSelfBlame ? 1 : 0),
      };
      countsRef.current = next;
      setCounts(next);

      try {
        localStorage.setItem(COUNT_KEY, JSON.stringify(next));
      } catch {
        /* ignore storage errors */
      }

      if (next.totalBlames >= 1) unlock('first-blame');
      if (next.totalBlames >= 5) unlock('blame-shifter');
      if (next.totalBlames >= 10 && next.selfBlames === 0) unlock('zero-accountability');
      if (next.totalBlames >= 25) unlock('blame-addict');
    },
    [unlock]
  );

  const dismissNotification = useCallback(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    setNewlyUnlocked(null);
  }, []);

  return {
    achievements,
    counts,
    newlyUnlocked,
    unlock,
    recordBlame,
    dismissNotification,
  };
}
