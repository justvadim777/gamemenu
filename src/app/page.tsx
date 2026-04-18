// Главное меню режимов (заглушка).
// MVP режимы (CLAUDE.md §12): «Угадай коктейль», «Собери коктейль», «Флешкарты».
// Остальные подключатся на следующих этапах.

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-10 text-center">
        <header className="space-y-2">
          <p className="text-ostrov-muted text-xs uppercase tracking-[0.3em]">
            Остров Lounge
          </p>
          <h1 className="text-4xl text-ostrov-gold">Бармен-тренажёр</h1>
          <p className="text-ostrov-muted text-sm">
            Выбери режим, чтобы начать раунд.
          </p>
        </header>

        <nav className="flex flex-col gap-3">
          <div className="rounded-2xl border border-white/5 bg-ostrov-panel px-5 py-4 text-left opacity-60">
            <p className="text-ostrov-gold text-sm">Угадай коктейль</p>
            <p className="text-ostrov-muted text-xs mt-1">
              Скоро · MVP
            </p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-ostrov-panel px-5 py-4 text-left opacity-60">
            <p className="text-ostrov-gold text-sm">Собери коктейль</p>
            <p className="text-ostrov-muted text-xs mt-1">
              Скоро · MVP
            </p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-ostrov-panel px-5 py-4 text-left opacity-60">
            <p className="text-ostrov-gold text-sm">Флешкарты</p>
            <p className="text-ostrov-muted text-xs mt-1">
              Скоро · MVP
            </p>
          </div>
        </nav>
      </div>
    </main>
  );
}
