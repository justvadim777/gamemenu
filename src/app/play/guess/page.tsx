"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cocktails, type Cocktail } from "@/data/cocktails";
import {
  pickGuessDistractors,
  pickRound,
  shuffle,
} from "@/lib/gameHelpers";
import { useGameStore } from "@/store/gameStore";
import { ProgressBar } from "@/components/game/ProgressBar";
import { ResultScreen } from "@/components/game/ResultScreen";

const ROUND_SIZE = 10;

type AnswerState =
  | { phase: "asking" }
  | { phase: "answered"; pickedId: string; isCorrect: boolean };

export default function GuessPage() {
  const [seed, setSeed] = useState(0);
  const round = useMemo(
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
    streak,
  } = useGameStore();

  useEffect(() => {
    startRound(round.length);
  }, [round.length, startRound, seed]);

  const current: Cocktail | undefined = round[currentIndex];
  const options = useMemo<Cocktail[]>(() => {
    if (!current) return [];
    const distractors = pickGuessDistractors(current, cocktails, 3);
    return shuffle([current, ...distractors]);
  }, [current]);

  const [answerState, setAnswerState] = useState<AnswerState>({
    phase: "asking",
  });

  useEffect(() => {
    setAnswerState({ phase: "asking" });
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

  if (!current) {
    return null;
  }

  function handlePick(option: Cocktail) {
    if (answerState.phase !== "asking" || !current) return;
    const isCorrect = option.id === current.id;
    recordAnswer(isCorrect, isCorrect ? 10 : 0);
    setAnswerState({ phase: "answered", pickedId: option.id, isCorrect });
    if (isCorrect) {
      window.setTimeout(() => advance(), 700);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <ProgressBar current={currentIndex} total={round.length} />

      <div className="px-4 py-2 flex justify-between items-center text-xs text-ostrov-muted">
        <span>
          {currentIndex + 1} / {round.length}
        </span>
        <span>
          {score} очков · серия {streak}
        </span>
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
          <section className="rounded-2xl bg-ostrov-panel px-5 py-4">
            <p className="text-ostrov-muted text-xs uppercase tracking-widest">
              Состав · {current.category}
            </p>
            <ul className="mt-3 space-y-1.5">
              {current.ingredients.map((ing) => (
                <li
                  key={ing.baseName}
                  className="flex justify-between text-sm"
                >
                  <span className="text-ostrov-text">{ing.baseName}</span>
                  <span className="text-ostrov-muted">
                    {ing.amount} {ing.unit}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <p className="text-ostrov-muted text-sm text-center">
            Что это за коктейль?
          </p>

          <div className="grid grid-cols-1 gap-2.5">
            {options.map((opt) => {
              const isPicked =
                answerState.phase === "answered" &&
                answerState.pickedId === opt.id;
              const isRight =
                answerState.phase === "answered" && opt.id === current.id;
              const classes = [
                "min-h-[52px] rounded-xl px-4 text-left text-sm border transition-colors",
              ];
              if (answerState.phase === "asking") {
                classes.push(
                  "border-white/10 bg-ostrov-panel hover:border-ostrov-gold",
                );
              } else if (isRight) {
                classes.push("border-emerald-500/60 bg-emerald-500/10");
              } else if (isPicked) {
                classes.push("border-red-500/60 bg-red-500/10");
              } else {
                classes.push("border-white/5 bg-ostrov-panel opacity-50");
              }
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handlePick(opt)}
                  disabled={answerState.phase !== "asking"}
                  className={classes.join(" ")}
                >
                  {opt.name}
                </motion.button>
              );
            })}
          </div>

          {answerState.phase === "answered" && !answerState.isCorrect && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-ostrov-panel px-4 py-3 text-sm space-y-1"
            >
              <p className="text-ostrov-gold">{current.name}</p>
              <p className="text-ostrov-muted">
                {current.method} · {current.glassware}
              </p>
            </motion.div>
          )}

          {answerState.phase === "answered" && !answerState.isCorrect && (
            <button
              type="button"
              onClick={() => advance()}
              className="min-h-[48px] rounded-full bg-ostrov-gold text-black font-medium"
            >
              Дальше
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
