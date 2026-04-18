// Адаптер поверх menu-snapshot.json — выгрузки меню «Остров Lounge» из Notion
// (страница 33403017-bde4-819b-8acb-f868ded22593, см. §6 CLAUDE.md).
//
// В MVP данные идут напрямую из JSON. Когда появится Prisma seed — источник
// заменится на БД, но тип Cocktail и структура CocktailIngredient останутся
// совместимыми с моделями §6.

import snapshot from "./menu-snapshot.json";

export type CocktailMethod = "Шейк" | "Билд" | "Стир" | "Лэйринг";
export type Glassware =
  | "Хайбол"
  | "Рокс"
  | "Шале"
  | "Винный бокал"
  | "Стопка";
export type CocktailCategory =
  | "Хиты"
  | "Классика"
  | "Авторские"
  | "Микс-дринки"
  | "Шоты";

export interface CocktailIngredient {
  baseName: string;
  amount: number;
  unit: "мл" | "г" | "капель";
}

export interface Cocktail {
  id: string;
  name: string;
  category: CocktailCategory;
  method?: CocktailMethod;
  /** Полное описание метода как в меню (для режима «Метод и подача», этап v1). */
  methodFull?: string;
  glassware?: Glassware;
  /** Полное описание подачи как в меню. */
  glasswareFull?: string;
  volumeMl?: number;
  price?: number;
  criteria?: string;
  ingredients: CocktailIngredient[];
}

// ── Нормализация method и glassware ──────────────────────────────────
// Меню использует свободные формулировки («Хардшейк 30 сек, перелить в хайбол»),
// а игра §4.5 требует enum. Собираем keyword-маппинг.

function parseMethod(raw: string | undefined): CocktailMethod | undefined {
  if (!raw) return undefined;
  const s = raw.toLowerCase();
  if (s.includes("лэйринг")) return "Лэйринг";
  if (s.includes("стир")) return "Стир";
  if (s.includes("шейк") || s.includes("хардшейк")) return "Шейк";
  if (s.includes("билд")) return "Билд";
  return undefined;
}

function parseGlassware(raw: string | undefined): Glassware | undefined {
  if (!raw) return undefined;
  const s = raw.toLowerCase();
  if (s.includes("стопк")) return "Стопка";
  if (s.includes("винный") || s.includes("бокал")) return "Винный бокал";
  if (s.includes("хайбол")) return "Хайбол";
  if (s.includes("рокс")) return "Рокс";
  if (s.includes("шале") || s.includes("коктейльн")) return "Шале";
  return undefined;
}

// Для режима «Собери коктейль» сравнение идёт по baseName (см. §6 CLAUDE.md).
// Бренды (Хаски, Барсело, Болс) в игре не учитываются. Из «Водка Хаски» должно
// остаться «Водка», из «Сироп Барлайн яблоко» — «Сироп яблоко».
const BRAND_WORDS = new Set([
  "хаски",
  "барсело",
  "аньехо",
  "болс",
  "барлайн",
  "кампо",
  "азул",
  "хаус",
  "окхард",
  "оригинал",
  "бланко",
  "голд",
  "россо",
  "биттер",
  "фиеро",
  "бьянко",
  "экстра",
  "драй",
]);

function normalizeIngredient(raw: string): string {
  const cleaned = raw
    .split(/\s+/)
    .filter((w) => !BRAND_WORDS.has(w.toLowerCase()))
    .join(" ")
    .trim();
  return cleaned.length === 0 ? raw : cleaned;
}

// ── Чтение snapshot'а ────────────────────────────────────────────────

interface SnapshotIngredient {
  name: string;
  amount: number;
  unit: string;
}

interface SnapshotItem {
  name: string;
  volume_ml?: number;
  price?: number;
  method?: string;
  glassware?: string;
  criteria?: string;
  // Опционально: категории вроде non_alcoholic, tea, kitchen состава не имеют.
  ingredients?: SnapshotIngredient[];
}

interface SnapshotCategory {
  title: string;
  items?: SnapshotItem[];
}

interface Snapshot {
  categories: Record<string, SnapshotCategory>;
}

const CATEGORY_MAP: Record<string, CocktailCategory> = {
  hits: "Хиты",
  classic: "Классика",
  author: "Авторские",
  mix: "Микс-дринки",
  shots: "Шоты",
};

function toId(name: string, category: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/(^-|-$)/g, "");
  return `${category}-${base}`;
}

function toCocktail(
  item: SnapshotItem,
  key: keyof typeof CATEGORY_MAP,
): Cocktail {
  const ingredients: CocktailIngredient[] = (item.ingredients ?? [])
    .map((i) => ({
      baseName: normalizeIngredient(i.name),
      amount: i.amount,
      unit: (i.unit === "г" || i.unit === "капель"
        ? i.unit
        : "мл") as CocktailIngredient["unit"],
    }))
    // Для игр нет смысла показывать «Лёд 120г» как отдельный ингредиент —
    // бармен это добавляет по умолчанию. Исключаем из состава.
    .filter((i) => i.baseName.toLowerCase() !== "лёд");

  return {
    id: toId(item.name, key),
    name: item.name,
    category: CATEGORY_MAP[key],
    method: parseMethod(item.method),
    methodFull: item.method,
    glassware: parseGlassware(item.glassware),
    glasswareFull: item.glassware,
    volumeMl: item.volume_ml,
    price: item.price,
    criteria: item.criteria,
    ingredients,
  };
}

function buildCocktails(): Cocktail[] {
  const snap = snapshot as unknown as Snapshot;
  const out: Cocktail[] = [];
  for (const key of Object.keys(CATEGORY_MAP) as (keyof typeof CATEGORY_MAP)[]) {
    const cat = snap.categories[key];
    if (!cat?.items) continue;
    for (const item of cat.items) {
      if (!item.ingredients || item.ingredients.length === 0) continue;
      out.push(toCocktail(item, key));
    }
  }
  return out;
}

export const cocktails: Cocktail[] = buildCocktails();
export const cocktailById = new Map(cocktails.map((c) => [c.id, c]));
