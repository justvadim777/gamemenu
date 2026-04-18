"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cocktails, type Cocktail } from "@/data/cocktails";
import {
  pickBuildDistractors,
  pickRound,
  scoreBuild,
  shuffle,
} from "@/lib/gameHelpers";
import { useGameStore } from "@/store/gameStore";
import { ProgressBar } from "@/components/game/ProgressBar";
import { ResultScreen } from "@/components/game/ResultScreen";

const ROUND_SIZE = 10;

type AnswerState =
  | { phase: "building" }
  | {
      phase: "checked";
      points: number;
      correctHits: number;
      wrongHits: number;
      exact: boolean;
    };

export default function BuildPage() {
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
  const pool = useMemo<string[]>(() => {
    if (!current) return [];
    const correct = current.ingredients.map((i) => i.baseName);
    const distractors = pickBuildDistractors(current, cocktails, 6);
    return shuffle([...correct, ...distractors]);
  }, [current]);

  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [answerState, setAnswerState] = useState<AnswerState>({
    phase: "building",
  });

  useEffect(() => {
    setPicked(new Set());
    setAnswerState({ phase: "building" });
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

  function togglePick(name: string) {
    if (answerState.phase !== "building") return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function handleCheck() {
    if (!current || answerState.phase !== "building") return;
    const result = scoreBuild(current, [...picked]);
    recordAnswer(result.exact, result.score);
    setAnswerState({
      phase: "checked",
      points: result.score,
      correctHits: result.correctHits,
      wrongHits: result.wrongHits,
      exact: result.exact,
    });
  }

  const correctSet = new Set(current.ingredients.map((i) => i.baseName));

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
          <section className="rounded-2xl bg-ostrov-panel px-5 py-4 text-center">
            <p className="text-ostrov-muted text-xs uppercase tracking-widest">
              {current.category}
            </p>
            <h2 className="text-3xl text-ostrov-gold mt-1">{current.name}</h2>
            <p className="text-ostrov-muted text-xs mt-2">
              Выбери ингредиенты состава
            </p>
          </section>

          <div className="flex flex-wrap gap-2">
            {pool.map((name) => {
              const isPicked = picked.has(name);
              const isInCorrect = correctSet.has(name);
              const state =
                answerState.phase === "checked"
                  ? isInCorrect
                    ? "right"
                    : isPicked
                      ? "wrong"
                      : "neutral"
                  : isPicked
                    ? "picked"
                    : "idle";
              const styleMap: Record<typeof state, string> = {
                idle: "border-white/10 bg-ostrov-panel text-ostrov-text",
                picked:
                  "border-ostrov-gold bg-ostrov-gold/10 text-ostrov-gold",
                right:
                  "border-emerald-500/60 bg-emerald-500/10 text-emerald-300",
                wrong: "border-red-500/60 bg-red-500/10 text-red-300",
                neutral: "border-white/5 bg-ostrov-panel opacity-40",
              };
              return (
                <motion.button
                  key={name}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => togglePick(name)}
                  disabled={answerState.phase !== "building"}
                  className={`min-h-[40px] rounded-full border px-4 text-sm transition-colors ${styleMap[state]}`}
                >
                  {name}
                </motion.button>
              );
            })}
          </div>

          {answerState.phase === "checked" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-ostrov-panel px-4 py-3 text-sm space-y-1"
            >
              <p className="text-ostrov-gold">
                {answerState.exact
                  ? "Идеально!"
                  : `+${answerState.points} очков`}
              </p>
              <p className="text-ostrov-muted">
                Верно: {answerState.correctHits} · Лишних:{" "}
                {answerState.wrongHits}
              </p>
              <p className="text-ostrov-muted pt-1">
                Метод: {current.method} · {current.glassware}
              </p>
            </motion.div>
          )}

          <div className="mt-auto">
            {answerState.phase === "building" ? (
              <button
                type="button"
                onClick={handleCheck}
                disabled={picked.size === 0}
                className="w-full min-h-[48px] rounded-full bg-ostrov-gold text-black font-medium disabled:opacity-40"
              >
                Проверить
              </button>
            ) : (
              <button
                type="button"
                onClick={() => advance()}
                className="w-full min-h-[48px] rounded-full bg-ostrov-gold text-black font-medium"
              >
                Дальше
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
