import Icon from '@/components/ui/icon';

const features = [
  { icon: 'SlidersHorizontal', title: 'Гибкая читалка', text: 'Темы, шрифты, размер и межстрочный интервал — настрой чтение под свои глаза.' },
  { icon: 'History', title: 'История чтения', text: 'Сайт помнит, где ты остановился. Одна кнопка — и ты продолжаешь с нужной главы.' },
  { icon: 'Bell', title: 'Уведомления', text: 'Колокольчик подскажет о новых главах в подписках и ответах на комментарии.' },
  { icon: 'Trophy', title: 'Уровни и стрики', text: 'Прокачивай профиль за чтение, собирай значки и держи серию ежедневных визитов.' },
  { icon: 'ShieldCheck', title: 'Защита контента', text: 'Тексты защищены от копирования — контент команды остаётся под контролем.' },
  { icon: 'Sparkles', title: 'Эксклюзивные аватарки', text: 'Гача-система с рамками, цветными никами и коллекционными аватарками.' },
];

const Features = () => {
  return (
    <section className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Возможности</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Всё для комфортного чтения</h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group bg-card p-7 transition-colors hover:bg-secondary/40">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-accent text-accent-foreground transition-transform group-hover:scale-110">
                <Icon name={f.icon} size={21} />
              </div>
              <h3 className="mb-2 font-display text-2xl font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
