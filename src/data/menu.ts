// Плоский справочник всего меню для экрана /menu.
// Источник — тот же menu-snapshot.json, но в отличие от cocktails.ts
// здесь отдаём ВСЕ категории (не только игровые), плюс несплошную
// структуру (групповые секции: алкоголь по видам, вино по подаче, чай
// по происхождению и т.п.).

import snapshot from "./menu-snapshot.json";

export interface MenuEntry {
  name: string;
  /** Цена, например «550 ₽», «700–1000 ₽», «350 / 1800 ₽». */
  price?: string;
  /** Объём/доп. параметр — «400 мл», «100 г», «12 г кофе». */
  detail?: string;
  /** Произвольная заметка (например, краткий состав для коктейлей). */
  note?: string;
}

export interface MenuSubsection {
  title?: string;
  entries: MenuEntry[];
}

export interface MenuSection {
  key: string;
  title: string;
  subsections: MenuSubsection[];
}

// ── Форматтеры ──────────────────────────────────────────────────────

function priceOf(p?: number | string): string | undefined {
  if (p === undefined || p === null) return undefined;
  return `${p} ₽`;
}

function volumeOf(v?: number | string, unit = "мл"): string | undefined {
  if (v === undefined || v === null) return undefined;
  return `${v} ${unit}`;
}

function ingredientsNote(
  ings: { name: string; amount: number; unit: string }[] | undefined,
): string | undefined {
  if (!ings || ings.length === 0) return undefined;
  return ings
    .filter((i) => i.name.toLowerCase() !== "лёд")
    .map((i) => `${i.name} ${i.amount}${i.unit}`)
    .join(", ");
}

// ── Узкие типы для snapshot'а ──────────────────────────────────────

interface Ing {
  name: string;
  amount: number;
  unit: string;
}
interface Item {
  name: string;
  volume_ml?: number;
  price?: number;
  method?: string;
  glassware?: string;
  criteria?: string;
  note?: string;
  grams?: number;
  coffee_grams?: number;
  grams_range?: string;
  volume_range_ml?: string;
  price_range?: string;
  pour_700ml?: number;
  price_125ml?: number;
  price_750ml?: number;
  ingredients?: Ing[];
}
interface Group {
  title: string;
  items: Item[];
}
interface WineCategory {
  title: string;
  bottles_750ml?: Item[];
  by_glass?: Item[];
}
interface FlatCategory {
  title: string;
  items: Item[];
}
interface GroupedCategory {
  title: string;
  groups: Record<string, Group>;
}
type RawCategory = FlatCategory | GroupedCategory | WineCategory;

interface Snapshot {
  categories: Record<string, RawCategory>;
}

const snap = snapshot as unknown as Snapshot;

// ── Маппинг коктейльных позиций (с составом) ──────────────────────

function cocktailEntry(item: Item): MenuEntry {
  const detailParts: string[] = [];
  if (item.volume_ml) detailParts.push(`${item.volume_ml} мл`);
  if (item.method) detailParts.push(item.method.split(",")[0]);
  return {
    name: item.name,
    price: priceOf(item.price),
    detail: detailParts.length ? detailParts.join(" · ") : undefined,
    note: ingredientsNote(item.ingredients),
  };
}

function plainEntry(item: Item): MenuEntry {
  const detailParts: string[] = [];
  if (item.volume_ml) detailParts.push(`${item.volume_ml} мл`);
  if (item.grams) detailParts.push(`${item.grams} г`);
  if (item.volume_range_ml) detailParts.push(`${item.volume_range_ml} мл`);
  if (item.grams_range) detailParts.push(`${item.grams_range} г`);
  if (item.coffee_grams) detailParts.push(`кофе ${item.coffee_grams} г`);
  let price: string | undefined;
  if (item.price !== undefined) price = priceOf(item.price);
  else if (item.price_range) price = `${item.price_range} ₽`;
  if (item.pour_700ml) {
    price = price
      ? `${price} · пролив 700мл ${item.pour_700ml} ₽`
      : `${item.pour_700ml} ₽`;
  }
  return {
    name: item.name,
    price,
    detail: detailParts.length ? detailParts.join(" · ") : undefined,
    note: item.note ?? ingredientsNote(item.ingredients),
  };
}

function wineByGlassEntry(item: Item): MenuEntry {
  const parts: string[] = [];
  if (item.price_125ml) parts.push(`125мл ${item.price_125ml} ₽`);
  if (item.price_750ml) parts.push(`750мл ${item.price_750ml} ₽`);
  return {
    name: item.name,
    price: parts.join(" · ") || undefined,
  };
}

// ── Сборка секций ───────────────────────────────────────────────────

function flatSection(
  key: string,
  entryFn: (i: Item) => MenuEntry,
): MenuSection | null {
  const cat = snap.categories[key] as FlatCategory | undefined;
  if (!cat?.items) return null;
  return {
    key,
    title: cat.title,
    subsections: [{ entries: cat.items.map(entryFn) }],
  };
}

function groupedSection(
  key: string,
  entryFn: (i: Item) => MenuEntry = plainEntry,
): MenuSection | null {
  const cat = snap.categories[key] as GroupedCategory | undefined;
  if (!cat?.groups) return null;
  return {
    key,
    title: cat.title,
    subsections: Object.values(cat.groups).map((g) => ({
      title: g.title,
      entries: g.items.map(entryFn),
    })),
  };
}

function wineSection(): MenuSection | null {
  const cat = snap.categories.wine as WineCategory | undefined;
  if (!cat) return null;
  const subs: MenuSubsection[] = [];
  if (cat.bottles_750ml?.length) {
    subs.push({
      title: "По бутылке (750мл)",
      entries: cat.bottles_750ml.map((i) => ({
        name: i.name,
        price: priceOf(i.price),
      })),
    });
  }
  if (cat.by_glass?.length) {
    subs.push({
      title: "На розлив",
      entries: cat.by_glass.map(wineByGlassEntry),
    });
  }
  return { key: "wine", title: cat.title, subsections: subs };
}

/**
 * Порядок секций в справочнике /menu. Коктейльные секции идут первыми,
 * потом алкоголь/вино, потом безалкогольные/лимонады/чай/кофе,
 * потом кухня и снеки.
 */
export const menuSections: MenuSection[] = [
  flatSection("hits", cocktailEntry),
  flatSection("classic", cocktailEntry),
  flatSection("author", cocktailEntry),
  flatSection("mix", cocktailEntry),
  flatSection("shots", cocktailEntry),
  flatSection("pf_shots", cocktailEntry),
  groupedSection("spirits"),
  wineSection(),
  flatSection("non_alcoholic", plainEntry),
  flatSection("lemonades", plainEntry),
  groupedSection("tea", plainEntry),
  flatSection("coffee", plainEntry),
  groupedSection("snacks", plainEntry),
  flatSection("kitchen", plainEntry),
  flatSection("pizza", plainEntry),
].filter((s): s is MenuSection => s !== null);
