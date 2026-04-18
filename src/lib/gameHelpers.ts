// Чистые утилиты для игровой логики. Без побочных эффектов — удобно покрыть Vitest.

import type { Cocktail } from "@/data/cocktails";

export function shuffle<T>(array: readonly T[]): T[] {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function sample<T>(array: readonly T[], n: number): T[] {
  return shuffle(array).slice(0, n);
}

/**
 * Дистракторы для режима «Угадай коктейль».
 * Берём коктейли той же категории (чтобы вопрос имел смысл), добавляем 4 вариант.
 * Если в категории < 4 — добираем из всего пула.
 */
export function pickGuessDistractors(
  target: Cocktail,
  pool: readonly Cocktail[],
  count = 3,
): Cocktail[] {
  const sameCategory = pool.filter(
    (c) => c.category === target.category && c.id !== target.id,
  );
  const picked = sample(sameCategory, count);
  if (picked.length < count) {
    const fallback = pool.filter(
      (c) => c.id !== target.id && !picked.some((p) => p.id === c.id),
    );
    picked.push(...sample(fallback, count - picked.length));
  }
  return picked;
}

/**
 * Дистракторы для режима «Собери коктейль»:
 * 6 чужих ингредиентов, не пересекающихся с правильными.
 */
export function pickBuildDistractors(
  target: Cocktail,
  pool: readonly Cocktail[],
  count = 6,
): string[] {
  const correct = new Set(target.ingredients.map((i) => i.baseName));
  const others = new Set<string>();
  for (const c of pool) {
    if (c.id === target.id) continue;
    for (const ing of c.ingredients) {
      if (!correct.has(ing.baseName)) others.add(ing.baseName);
    }
  }
  return sample([...others], count);
}

/**
 * Баллы режима «Собери коктейль» (§4.2 CLAUDE.md):
 *   10 за полностью точный набор, иначе max(0, правильные - ошибочные).
 */
export function scoreBuild(
  target: Cocktail,
  picked: readonly string[],
): { score: number; correctHits: number; wrongHits: number; exact: boolean } {
  const correctSet = new Set(target.ingredients.map((i) => i.baseName));
  const pickedSet = new Set(picked);
  let correctHits = 0;
  let wrongHits = 0;
  for (const name of pickedSet) {
    if (correctSet.has(name)) correctHits++;
    else wrongHits++;
  }
  const missed = correctSet.size - correctHits;
  const exact = missed === 0 && wrongHits === 0;
  const score = exact ? 10 : Math.max(0, correctHits - wrongHits);
  return { score, correctHits, wrongHits, exact };
}

/**
 * Собирает раунд из N заданий. В MVP — случайная выборка, без учёта
 * персональной статистики (будет в v1 через FlashcardState).
 */
export function pickRound(pool: readonly Cocktail[], size = 10): Cocktail[] {
  return sample(pool, Math.min(size, pool.length));
}
