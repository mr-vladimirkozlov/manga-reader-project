import { useState } from 'react';
import TitleCard from './TitleCard';
import { useSiteData } from '@/context/SiteDataContext';

const filters = ['Все', 'Ранобэ', 'Манга', 'Манхва'] as const;

const Catalog = () => {
  const { titles } = useSiteData();
  const [active, setActive] = useState<(typeof filters)[number]>('Все');
  const base = titles.length >= 5 ? titles : [...titles, ...titles, ...titles];
  const list = base.map((t, i) => ({ ...t, id: t.id + i * 1000 }));
  const shown = active === 'Все' ? list : list.filter((t) => t.type === active);

  return (
    <section id="catalog" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Каталог</p>
            <h2 className="font-display text-4xl font-semibold md:text-5xl">Обновления недавних дней</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={`h-9 rounded-md px-4 text-sm transition-colors ${
                  active === f
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border text-muted-foreground hover:bg-secondary'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((t) => (
            <TitleCard key={t.id} title={t} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Catalog;