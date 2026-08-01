import Icon from '@/components/ui/icon';

const cols = [
  { title: 'Каталог', links: ['Ранобэ', 'Манга', 'Манхва', 'Новинки', 'Топы'] },
  { title: 'Аккаунт', links: ['Профиль', 'Библиотека', 'История чтения', 'Уведомления'] },
  { title: 'Правовое', links: ['Правила', 'DMCA', 'Конфиденциальность', 'Контакты'] },
];

const Footer = () => {
  return (
    <footer className="border-t border-border/60 bg-secondary/30">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <a href="#home" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground font-display text-2xl leading-none">影</span>
              <span className="font-display text-2xl font-semibold">Кагэ</span>
            </a>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Спокойное место для чтения ранобэ и манги. Удобная читалка, живое сообщество и любимая библиотека.
            </p>
            <div className="mt-5 flex gap-2">
              {['Send', 'MessageCircle', 'Rss'].map((ic) => (
                <a key={ic} href="#" className="grid h-9 w-9 place-items-center rounded-md border border-border hover:bg-secondary transition-colors">
                  <Icon name={ic} size={16} />
                </a>
              ))}
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-4 text-sm font-medium">{c.title}</p>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="hover:text-foreground transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>© 2026 Кагэ. Все права на контент принадлежат правообладателям.</span>
          <span>По вопросам DMCA: team@kage.reader</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
