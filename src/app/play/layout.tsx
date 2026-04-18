import Link from "next/link";
import type { ReactNode } from "react";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <Link
          href="/"
          className="text-ostrov-muted text-sm hover:text-ostrov-gold transition-colors"
        >
          ← В меню
        </Link>
        <span className="text-ostrov-gold text-xs uppercase tracking-[0.3em]">
          Остров · Тренажёр
        </span>
        <span className="w-16" />
      </header>
      {children}
    </div>
  );
}
