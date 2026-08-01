import Icon from '@/components/ui/icon';
import { useSiteData } from '@/context/SiteDataContext';

const Hero = () => {
  const { titles } = useSiteData();
  const featured = titles[0];

  return (
    <section id="home" className="relative overflow-hidden">
      <div className="container grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="animate-fade-in">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Новые главы каждый день
          </div>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Читай ранобэ и мангу<br />
            <span className="italic text-primary">так, как удобно тебе</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Тысячи тайтлов, удобная читалка с настройкой шрифтов и тем, история чтения и любимая библиотека. Всё в одном спокойном месте.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#catalog" className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
              <Icon name="BookOpen" size={18} />
              Открыть каталог
            </a>
            <a href="#reader" className="inline-flex h-11 items-center gap-2 rounded-md border border-border px-6 text-sm font-medium hover:bg-secondary transition-colors">
              Попробовать читалку
            </a>
          </div>
          <div className="mt-10 flex gap-8 text-sm">
            {[['12 400+', 'тайтлов'], ['1.8 млн', 'глав'], ['640 тыс', 'читателей']].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-3xl font-semibold">{n}</div>
                <div className="text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-scale-in">
          <div className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-primary/15 to-transparent blur-2xl" />
          <div className="relative mx-auto max-w-sm">
            <div className="overflow-hidden rounded-xl border border-border shadow-2xl shadow-black/10 rotate-2 hover:rotate-0 transition-transform duration-500">
              <img src={featured.cover} alt={featured.name} className="aspect-[3/4] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-lg border border-border bg-card p-4 shadow-xl">
              <div className="flex items-center gap-1.5 text-primary">
                <Icon name="Star" size={16} className="fill-current" />
                <span className="font-display text-2xl font-semibold text-foreground">{featured.rating}</span>
              </div>
              <div className="text-xs text-muted-foreground">{featured.name}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;