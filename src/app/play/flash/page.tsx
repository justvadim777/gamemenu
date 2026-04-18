"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cocktails, type Cocktail } from "@/data/cocktails";
import { pickRound } from "@/lib/gameHelpers";
import { useGameStore } from "@/store/gameStore";
import { ProgressBar } from "@/components/game/ProgressBar";
import { ResultScreen } from "@/components/game/ResultScreen";

const ROUND_SIZE = 10;

export default function FlashPage() {
  const [seed, setSeed] = useState(0);
  const round = useMemo<Cocktail[]>(
    () => pickRound(cocktails, ROUND_SIZE),
    [seed],
  );

  const {
    startRound,
    recordAnswer,
    advance,
    reset,
    currentIndex,
    finished,
    score,
    correct,
    total,
    maxStreak,
  } = useGameStore();

  useEffect(() => {
    startRound(round.length);
  }, [round.length, startRound, seed]);

  const current = round[currentIndex];
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setFlipped(false);
  }, [currentIndex, seed]);

  if (finished) {
    return (
      <ResultScreen
        score={score}
        correct={correct}
        total={total}
        maxStreak={maxStreak}
        onRestart={() => {
          reset();
          setSeed((n) => n + 1);
        }}
      />
    );
  }

  if (!current) return null;

  function handleAnswer(remembered: boolean) {
    recordAnswer(remembered, remembered ? 10 : 0);
    advance();
  }

  return (
    <div className="flex flex-1 flex-col">
      <ProgressBar current={currentIndex} total={round.length} />

      <div className="px-4 py-2 flex justify-between items-center text-xs text-ostrov-muted">
        <span>
          {currentIndex + 1} / {round.length}
        </span>
        <span>{correct} вспомнил</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
          className="flex flex-1 flex-col px-4 py-4 gap-4"
        >
          <div
            className="flex-1 flex items-center justify-center"
            style={{ perspective: "1200px" }}
          >
            <motion.button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.45 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative w-full max-w-sm aspect-[3/4] rounded-3xl"
              aria-label="Перевернуть карточку"
            >
              {/* Лицо */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-ostrov-panel px-6 text-center border border-white/5"
                style={{ backfaceVisibility: "hidden" }}
              >
                <p className="text-ostrov-muted text-xs uppercase tracking-[0.3em]">
                  {current.category}
                </p>
                <h2 className="text-4xl text-ostrov-gold mt-4">
                  {current.name}
                </h2>
                <p className="text-ostrov-muted text-xs mt-6">
                  Нажми, чтобы увидеть состав
                </p>
              </div>

              {/* Оборот */}
              <div
                className="absolute inset-0 flex flex-col rounded-3xl bg-ostrov-panel p-5 border border-ostrov-gold/40 overflow-y-auto"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <p className="text-ostrov-gold text-xs uppercase tracking-widest">
                  {current.name}
                </p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {current.ingredients.map((ing) => (
                    <li
                      key={ing.baseName}
                      className="flex justify-between"
                    >
                      <span className="text-ostrov-text">{ing.baseName}</span>
                      <span className="text-ostrov-muted">
                        {ing.amount} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-4 border-t border-white/5 text-xs text-ostrov-muted space-y-0.5">
                  <p>Метод: {current.method}</p>
                  <p>Подача: {current.glassware}</p>
                </div>
              </div>
            </motion.button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleAnswer(false)}
              disabled={!flipped}
              className="min-h-[48px] rounded-full border border-white/10 text-ostrov-text disabled:opacity-40 hover:border-red-500/60"
            >
              Не вспомнил
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(true)}
              disabled={!flipped}
              className="min-h-[48px] rounded-full bg-ostrov-gold text-black font-medium disabled:opacity-40"
            >
              Вспомнил
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
