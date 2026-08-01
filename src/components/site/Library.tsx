import { useState } from 'react';
import Icon from '@/components/ui/icon';
import { titles } from '@/data/titles';

const tabs = [
  { id: 'reading', label: 'Читаю', icon: 'BookOpen' },
  { id: 'planned', label: 'В планах', icon: 'Clock' },
  { id: 'done', label: 'Прочитано', icon: 'CheckCheck' },
  { id: 'dropped', label: 'Брошено', icon: 'X' },
] as const;

const data: Record<string, { title: (typeof titles)[number]; vol: number; ch: number; total: number }[]> = {
  reading: [
    { title: titles[0], vol: 3, ch: 27, total: 148 },
    { title: titles[1], vol: 1, ch: 12, total: 62 },
  ],
  planned: [{ title: titles[2], vol: 1, ch: 0, total: 210 }],
  done: [{ title: titles[2], vol: 8, ch: 210, total: 210 }],
  dropped: [{ title: titles[1], vol: 1, ch: 4, total: 62 }],
};

const Library = () => {
  const [tab, setTab] = useState<string>('reading');
  const items = data[tab] ?? [];

  return (
    <section id="library" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mb-8 text-center">
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Библиотека</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Твоя личная полка</h2>
        </div>

        <div className="mx-auto mb-8 flex max-w-2xl flex-wrap justify-center gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm transition-colors ${
                tab === t.id ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:bg-secondary'
              }`}
            >
              <Icon name={t.icon} size={15} />
              {t.label}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-2xl space-y-3">
          {items.map((it, i) => {
            const pct = Math.round((it.ch / it.total) * 100);
            return (
              <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-card p-3">
                <img src={it.title.cover} alt="" className="h-20 w-14 shrink-0 rounded object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{it.title.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {it.ch > 0 ? `Том ${it.vol}, глава ${it.ch} из ${it.total}` : 'Ещё не начато'}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <a href="#reader" className="hidden shrink-0 items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90 sm:inline-flex">
                  <Icon name="Play" size={14} /> {it.ch > 0 ? 'Продолжить' : 'Начать'}
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Library;
