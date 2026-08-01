import Icon from '@/components/ui/icon';
import { useSiteData } from '@/context/SiteDataContext';

const Tops = () => {
  const { titles } = useSiteData();
  const source = titles.length >= 5 ? titles : [...titles, ...titles, ...titles, titles[0], titles[1]];
  const rows = source.slice(0, 12).map((t, i) => ({
    ...t,
    rank: i + 1,
    reads: (Math.round((980 - i * 47) * 10) / 10),
  }));

  return (
    <section id="tops" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mb-10 text-center">
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Топы</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Читают прямо сейчас</h2>
        </div>

        <div className="mx-auto max-w-3xl divide-y divide-border/60 overflow-hidden rounded-xl border border-border">
          {rows.map((t) => (
            <a key={t.rank} href="#reader" className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-secondary/50 sm:px-6">
              <span className={`w-8 shrink-0 text-center font-display text-2xl font-semibold ${t.rank <= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                {t.rank}
              </span>
              <img src={t.cover} alt="" className="h-14 w-10 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium group-hover:text-primary transition-colors">{t.name}</p>
                <p className="truncate text-xs text-muted-foreground">{t.type} · {t.genres.slice(0, 2).join(', ')}</p>
              </div>
              <div className="hidden items-center gap-1 text-sm text-primary sm:flex">
                <Icon name="Star" size={14} className="fill-current" /> {t.rating}
              </div>
              <div className="hidden w-24 text-right text-xs text-muted-foreground sm:block">
                {t.reads}k читают
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Tops;