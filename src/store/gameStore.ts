"use client";

// Zustand-стор текущей игровой сессии (локально, без БД).
// Персистентности между режимами нет — каждый раунд начинается с нуля.

import { create } from "zustand";

export interface SessionState {
  score: number;
  streak: number;
  maxStreak: number;
  correct: number;
  total: number;
  currentIndex: number;
  finished: boolean;
}

interface GameStoreActions {
  startRound: (total: number) => void;
  recordAnswer: (isCorrect: boolean, points: number) => void;
  advance: () => void;
  reset: () => void;
}

const initial: SessionState = {
  score: 0,
  streak: 0,
  maxStreak: 0,
  correct: 0,
  total: 0,
  currentIndex: 0,
  finished: false,
};

export const useGameStore = create<SessionState & GameStoreActions>((set) => ({
  ...initial,
  startRound: (total) => set({ ...initial, total }),
  recordAnswer: (isCorrect, points) =>
    set((s) => {
      const streak = isCorrect ? s.streak + 1 : 0;
      return {
        score: s.score + points,
        streak,
        maxStreak: Math.max(s.maxStreak, streak),
        correct: s.correct + (isCorrect ? 1 : 0),
      };
    }),
  advance: () =>
    set((s) => {
      const next = s.currentIndex + 1;
      return { currentIndex: next, finished: next >= s.total };
    }),
  reset: () => set({ ...initial }),
}));
