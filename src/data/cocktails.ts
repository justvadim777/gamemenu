// Адаптер поверх menu-snapshot.json — выгрузки меню «Остров Lounge» из Notion
// (страница 33403017-bde4-819b-8acb-f868ded22593, §6 CLAUDE.md).
//
// Для игр (§4 CLAUDE.md) нужен состав. Играем всем, где есть ingredients[]:
// hits, classic, author, mix, shots, pf_shots, tea.non_tea («Нечайные»).
// Остальные категории (алкоголь, вино, лимонады, чай, кофе, снеки, кухня,
// пицца) показываются только в справочнике /menu (см. src/data/menu.ts).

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
  | "Шоты"
  | "ПФ шоты"
  | "Нечайные";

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
  methodFull?: string;
  glassware?: Glassware;
  glasswareFull?: string;
  volumeMl?: number;
  price?: number;
  criteria?: string;
  ingredients: CocktailIngredient[];
}

// ── Нормализация ─────────────────────────────────────────────────────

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

// Бренды убираем из baseName, чтобы §4.2 «Собери коктейль» сравнивал по базе
// («Водка Хаски» и «Водка» — одно и то же, §6 CLAUDE.md).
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

// ── Типы snapshot'а ──────────────────────────────────────────────────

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
  ingredients?: SnapshotIngredient[];
}

// ── Источники игровых позиций ───────────────────────────────────────

interface CategorySource {
  slug: string;
  label: CocktailCategory;
  /** Путь в JSON до массива items[]. */
  pick: (snap: unknown) => SnapshotItem[];
}

function get<T = unknown>(obj: unknown, path: readonly string[]): T | undefined {
  let cur: unknown = obj;
  for (const key of path) {
    if (cur && typeof cur === "object" && key in (cur as object)) {
      cur = (cur as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return cur as T | undefined;
}

const PLAYABLE: CategorySource[] = [
  {
    slug: "hits",
    label: "Хиты",
    pick: (s) => get<SnapshotItem[]>(s, ["categories", "hits", "items"]) ?? [],
  },
  {
    slug: "classic",
    label: "Классика",
    pick: (s) =>
      get<SnapshotItem[]>(s, ["categories", "classic", "items"]) ?? [],
  },
  {
    slug: "author",
    label: "Авторские",
    pick: (s) =>
      get<SnapshotItem[]>(s, ["categories", "author", "items"]) ?? [],
  },
  {
    slug: "mix",
    label: "Микс-дринки",
    pick: (s) => get<SnapshotItem[]>(s, ["categories", "mix", "items"]) ?? [],
  },
  {
    slug: "shots",
    label: "Шоты",
    pick: (s) =>
      get<SnapshotItem[]>(s, ["categories", "shots", "items"]) ?? [],
  },
  {
    slug: "pf",
    label: "ПФ шоты",
    pick: (s) =>
      get<SnapshotItem[]>(s, ["categories", "pf_shots", "items"]) ?? [],
  },
  {
    slug: "nontea",
    label: "Нечайные",
    pick: (s) =>
      get<SnapshotItem[]>(s, [
        "categories",
        "tea",
        "groups",
        "non_tea",
        "items",
      ]) ?? [],
  },
];

function toId(name: string, slug: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/(^-|-$)/g, "");
  return `${slug}-${base}`;
}

function toCocktail(item: SnapshotItem, src: CategorySource): Cocktail {
  const ingredients: CocktailIngredient[] = (item.ingredients ?? [])
    .map((i) => ({
      baseName: normalizeIngredient(i.name),
      amount: i.amount,
      unit: (i.unit === "г" || i.unit === "капель"
        ? i.unit
        : "мл") as CocktailIngredient["unit"],
    }))
    // Лёд не показываем — бармен его добавляет по умолчанию.
    .filter((i) => i.baseName.toLowerCase() !== "лёд");

  return {
    id: toId(item.name, src.slug),
    name: item.name,
    category: src.label,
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
  const out: Cocktail[] = [];
  for (const src of PLAYABLE) {
    for (const item of src.pick(snapshot)) {
      if (!item.ingredients || item.ingredients.length === 0) continue;
      out.push(toCocktail(item, src));
    }
  }
  return out;
}

export const cocktails: Cocktail[] = buildCocktails();
export const cocktailById = new Map(cocktails.map((c) => [c.id, c]));
