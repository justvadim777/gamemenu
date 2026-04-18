// Справочник всего меню бара. Не игра — просто длинный список категорий
// с ценами и составом (где он есть). Нужен чтобы бармен мог быстро свериться.

import Link from "next/link";
import { menuSections, type MenuEntry } from "@/data/menu";

export const metadata = {
  title: "Меню · Остров Lounge",
};

function EntryRow({ entry }: { entry: MenuEntry }) {
  return (
    <li className="py-2.5 border-b border-white/5 last:border-b-0">
      <div className="flex justify-between items-baseline gap-3">
        <span className="text-ostrov-text text-sm">{entry.name}</span>
        {entry.price && (
          <span className="text-ostrov-gold text-sm whitespace-nowrap">
            {entry.price}
          </span>
        )}
      </div>
      {entry.detail && (
        <p className="text-ostrov-muted text-xs mt-0.5">{entry.detail}</p>
      )}
      {entry.note && (
        <p className="text-ostrov-muted text-xs mt-1 leading-relaxed">
          {entry.note}
        </p>
      )}
    </li>
  );
}

export default function MenuPage() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 backdrop-blur bg-ostrov-bg/80 border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <Link
          href="/"
          className="text-ostrov-muted text-sm hover:text-ostrov-gold"
        >
          ← В меню
        </Link>
        <span className="text-ostrov-gold text-xs uppercase tracking-[0.3em]">
          Меню бара
        </span>
        <span className="w-16" />
      </header>

      <div className="px-4 py-5 max-w-2xl w-full mx-auto">
        <nav className="mb-6 flex flex-wrap gap-2">
          {menuSections.map((s) => (
            <a
              key={s.key}
              href={`#${s.key}`}
              className="text-[11px] px-3 py-1.5 rounded-full bg-ostrov-panel border border-white/10 text-ostrov-muted hover:border-ostrov-gold hover:text-ostrov-gold transition-colors"
            >
              {s.title}
            </a>
          ))}
        </nav>

        <div className="space-y-10">
          {menuSections.map((section) => (
            <section key={section.key} id={section.key} className="scroll-mt-16">
              <h2 className="text-2xl text-ostrov-gold mb-3">
                {section.title}
              </h2>
              <div className="space-y-5">
                {section.subsections.map((sub, idx) => (
                  <div key={sub.title ?? idx}>
                    {sub.title && (
                      <h3 className="text-xs uppercase tracking-widest text-ostrov-muted mb-2">
                        {sub.title}
                      </h3>
                    )}
                    <ul className="rounded-2xl bg-ostrov-panel px-4 py-1">
                      {sub.entries.map((e) => (
                        <EntryRow key={e.name + (e.detail ?? "")} entry={e} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
