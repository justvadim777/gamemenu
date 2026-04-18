// ⚠️ Временный датасет. Подлежит замене на снимок меню «Остров Lounge»
// из Notion (страница 33403017-bde4-819b-8acb-f868ded22593, см. §6 CLAUDE.md).
// Когда появится seed-скрипт и БД — данные приедут из Prisma, структура
// TemplateCocktail совпадает с моделью Cocktail + CocktailIngredient.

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
  method: CocktailMethod;
  glassware: Glassware;
  ingredients: CocktailIngredient[];
}

export const cocktails: Cocktail[] = [
  // ── Хиты ──────────────────────────────────────────────────────────
  {
    id: "mojito",
    name: "Мохито",
    category: "Хиты",
    method: "Билд",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Ром", amount: 50, unit: "мл" },
      { baseName: "Лайм", amount: 20, unit: "мл" },
      { baseName: "Мята", amount: 8, unit: "г" },
      { baseName: "Сахарный сироп", amount: 15, unit: "мл" },
      { baseName: "Содовая", amount: 80, unit: "мл" },
    ],
  },
  {
    id: "margarita",
    name: "Маргарита",
    category: "Хиты",
    method: "Шейк",
    glassware: "Рокс",
    ingredients: [
      { baseName: "Текила", amount: 50, unit: "мл" },
      { baseName: "Куантро", amount: 25, unit: "мл" },
      { baseName: "Лайм", amount: 25, unit: "мл" },
    ],
  },
  {
    id: "pina-colada",
    name: "Пина Колада",
    category: "Хиты",
    method: "Шейк",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Ром", amount: 50, unit: "мл" },
      { baseName: "Ананасовый сок", amount: 90, unit: "мл" },
      { baseName: "Кокосовый сироп", amount: 30, unit: "мл" },
      { baseName: "Сливки", amount: 30, unit: "мл" },
    ],
  },
  {
    id: "aperol-spritz",
    name: "Апероль Шприц",
    category: "Хиты",
    method: "Билд",
    glassware: "Винный бокал",
    ingredients: [
      { baseName: "Апероль", amount: 60, unit: "мл" },
      { baseName: "Просекко", amount: 90, unit: "мл" },
      { baseName: "Содовая", amount: 30, unit: "мл" },
    ],
  },
  {
    id: "cosmopolitan",
    name: "Космополитен",
    category: "Хиты",
    method: "Шейк",
    glassware: "Шале",
    ingredients: [
      { baseName: "Водка", amount: 40, unit: "мл" },
      { baseName: "Куантро", amount: 15, unit: "мл" },
      { baseName: "Лайм", amount: 15, unit: "мл" },
      { baseName: "Клюквенный сок", amount: 30, unit: "мл" },
    ],
  },

  // ── Классика ─────────────────────────────────────────────────────
  {
    id: "negroni",
    name: "Негрони",
    category: "Классика",
    method: "Стир",
    glassware: "Рокс",
    ingredients: [
      { baseName: "Джин", amount: 30, unit: "мл" },
      { baseName: "Кампари", amount: 30, unit: "мл" },
      { baseName: "Мартини Россо", amount: 30, unit: "мл" },
    ],
  },
  {
    id: "old-fashioned",
    name: "Олд Фешн",
    category: "Классика",
    method: "Стир",
    glassware: "Рокс",
    ingredients: [
      { baseName: "Бурбон", amount: 60, unit: "мл" },
      { baseName: "Сахарный сироп", amount: 10, unit: "мл" },
      { baseName: "Ангостура", amount: 2, unit: "капель" },
    ],
  },
  {
    id: "manhattan",
    name: "Манхэттен",
    category: "Классика",
    method: "Стир",
    glassware: "Шале",
    ingredients: [
      { baseName: "Виски", amount: 50, unit: "мл" },
      { baseName: "Мартини Россо", amount: 25, unit: "мл" },
      { baseName: "Ангостура", amount: 2, unit: "капель" },
    ],
  },
  {
    id: "daiquiri",
    name: "Дайкири",
    category: "Классика",
    method: "Шейк",
    glassware: "Шале",
    ingredients: [
      { baseName: "Ром", amount: 60, unit: "мл" },
      { baseName: "Лайм", amount: 25, unit: "мл" },
      { baseName: "Сахарный сироп", amount: 15, unit: "мл" },
    ],
  },
  {
    id: "tom-collins",
    name: "Том Коллинз",
    category: "Классика",
    method: "Билд",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Джин", amount: 50, unit: "мл" },
      { baseName: "Лимон", amount: 25, unit: "мл" },
      { baseName: "Сахарный сироп", amount: 15, unit: "мл" },
      { baseName: "Содовая", amount: 80, unit: "мл" },
    ],
  },

  // ── Авторские ────────────────────────────────────────────────────
  {
    id: "ostrov-breeze",
    name: "Островной Бриз",
    category: "Авторские",
    method: "Шейк",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Водка", amount: 40, unit: "мл" },
      { baseName: "Кокосовый сироп", amount: 20, unit: "мл" },
      { baseName: "Ананасовый сок", amount: 60, unit: "мл" },
      { baseName: "Лайм", amount: 15, unit: "мл" },
    ],
  },
  {
    id: "island-gold",
    name: "Золото Острова",
    category: "Авторские",
    method: "Билд",
    glassware: "Рокс",
    ingredients: [
      { baseName: "Бурбон", amount: 40, unit: "мл" },
      { baseName: "Мёд", amount: 15, unit: "мл" },
      { baseName: "Лимон", amount: 20, unit: "мл" },
      { baseName: "Имбирный эль", amount: 60, unit: "мл" },
    ],
  },

  // ── Микс-дринки ──────────────────────────────────────────────────
  {
    id: "gin-tonic",
    name: "Джин-Тоник",
    category: "Микс-дринки",
    method: "Билд",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Джин", amount: 50, unit: "мл" },
      { baseName: "Тоник", amount: 150, unit: "мл" },
    ],
  },
  {
    id: "cuba-libre",
    name: "Куба Либре",
    category: "Микс-дринки",
    method: "Билд",
    glassware: "Хайбол",
    ingredients: [
      { baseName: "Ром", amount: 50, unit: "мл" },
      { baseName: "Кола", amount: 120, unit: "мл" },
      { baseName: "Лайм", amount: 10, unit: "мл" },
    ],
  },

  // ── Шоты ─────────────────────────────────────────────────────────
  {
    id: "b52",
    name: "Б-52",
    category: "Шоты",
    method: "Лэйринг",
    glassware: "Стопка",
    ingredients: [
      { baseName: "Калуа", amount: 15, unit: "мл" },
      { baseName: "Бейлис", amount: 15, unit: "мл" },
      { baseName: "Куантро", amount: 15, unit: "мл" },
    ],
  },
  {
    id: "hiroshima",
    name: "Хиросима",
    category: "Шоты",
    method: "Лэйринг",
    glassware: "Стопка",
    ingredients: [
      { baseName: "Самбука", amount: 15, unit: "мл" },
      { baseName: "Бейлис", amount: 10, unit: "мл" },
      { baseName: "Абсент", amount: 5, unit: "мл" },
      { baseName: "Гренадин", amount: 2, unit: "капель" },
    ],
  },
];

export const cocktailById = new Map(cocktails.map((c) => [c.id, c]));
