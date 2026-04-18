"use client";

import Link from "next/link";
import { motion } from "framer-motion";

interface ResultScreenProps {
  score: number;
  correct: number;
  total: number;
  maxStreak: number;
  onRestart: () => void;
}

export function ResultScreen({
  score,
  correct,
  total,
  maxStreak,
  onRestart,
}: ResultScreenProps) {
  const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-1 flex-col items-center justify-center px-6 py-8"
    >
      <div className="w-full max-w-sm space-y-8 text-center">
        <header className="space-y-1">
          <p className="text-ostrov-muted text-xs uppercase tracking-[0.3em]">
            Раунд окончен
          </p>
          <h1 className="text-5xl text-ostrov-gold">{score}</h1>
          <p className="text-ostrov-muted text-sm">очков</p>
        </header>

        <dl className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-ostrov-panel py-3">
            <dt className="text-ostrov-muted">Точность</dt>
            <dd className="mt-1 text-ostrov-text text-lg">{accuracy}%</dd>
          </div>
          <div className="rounded-xl bg-ostrov-panel py-3">
            <dt className="text-ostrov-muted">Верно</dt>
            <dd className="mt-1 text-ostrov-text text-lg">
              {correct}/{total}
            </dd>
          </div>
          <div className="rounded-xl bg-ostrov-panel py-3">
            <dt className="text-ostrov-muted">Серия</dt>
            <dd className="mt-1 text-ostrov-text text-lg">{maxStreak}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[48px] rounded-full bg-ostrov-gold text-black font-medium hover:opacity-90 transition-opacity"
          >
            Ещё раунд
          </button>
          <Link
            href="/"
            className="min-h-[48px] flex items-center justify-center rounded-full border border-white/10 text-ostrov-text hover:border-ostrov-gold transition-colors"
          >
            В меню
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
