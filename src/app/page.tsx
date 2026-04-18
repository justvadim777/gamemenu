import Link from "next/link";

// Главное меню режимов. MVP (CLAUDE.md §12):
//   «Угадай коктейль», «Собери коктейль», «Флешкарты».
// v1 подключит «На скорость», «Метод и подача», ежедневный челлендж.

interface ModeCard {
  href: string;
  title: string;
  description: string;
  tag: string;
}

const modes: ModeCard[] = [
  {
    href: "/play/guess",
    title: "Угадай коктейль",
    description: "По составу выбери один из четырёх вариантов",
    tag: "MVP",
  },
  {
    href: "/play/build",
    title: "Собери коктейль",
    description: "По названию собери правильные ингредиенты",
    tag: "MVP",
  },
  {
    href: "/play/flash",
    title: "Флешкарты",
    description: "Название → состав, метод, подача",
    tag: "MVP",
  },
  {
    href: "/menu",
    title: "Меню бара",
    description: "Полный справочник: коктейли, алкоголь, кухня",
    tag: "Справка",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-10">
        <header className="space-y-2 text-center">
          <p className="text-ostrov-muted text-xs uppercase tracking-[0.3em]">
            Остров Lounge
          </p>
          <h1 className="text-4xl text-ostrov-gold">Бармен-тренажёр</h1>
          <p className="text-ostrov-muted text-sm">
            Выбери режим, чтобы начать раунд.
          </p>
        </header>

        <nav className="flex flex-col gap-3">
          {modes.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="block rounded-2xl border border-white/5 bg-ostrov-panel px-5 py-4 min-h-[72px] hover:border-ostrov-gold transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-ostrov-gold text-base">{m.title}</p>
                <span className="text-ostrov-muted text-[10px] uppercase tracking-widest">
                  {m.tag}
                </span>
              </div>
              <p className="text-ostrov-muted text-xs mt-1">
                {m.description}
              </p>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
