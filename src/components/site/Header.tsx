import { useState } from 'react';
import Icon from '@/components/ui/icon';

const nav = [
  { label: 'Главная', href: '#home' },
  { label: 'Каталог', href: '#catalog' },
  { label: 'Читалка', href: '#reader' },
  { label: 'Топы', href: '#tops' },
  { label: 'Библиотека', href: '#library' },
  { label: 'Профиль', href: '#profile' },
  { label: 'Контакты', href: '#contacts' },
];

interface HeaderProps {
  dark: boolean;
  onToggleTheme: () => void;
}

const Header = ({ dark, onToggleTheme }: HeaderProps) => {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-6">
        <a href="#home" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground font-display text-2xl leading-none">影</span>
          <span className="font-display text-2xl font-semibold tracking-tight">Кагэ</span>
        </a>

        <nav className="hidden lg:flex items-center gap-7 text-sm text-muted-foreground">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="story-underline hover:text-foreground transition-colors">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            aria-label="Сменить тему"
            className="grid h-9 w-9 place-items-center rounded-md border border-border hover:bg-secondary transition-colors"
          >
            <Icon name={dark ? 'Sun' : 'Moon'} size={17} />
          </button>
          <a href="#profile" className="hidden sm:inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
            Войти
          </a>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Меню"
            className="lg:hidden grid h-9 w-9 place-items-center rounded-md border border-border"
          >
            <Icon name={open ? 'X' : 'Menu'} size={18} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-border/60 bg-background animate-fade-in">
          <div className="container flex flex-col py-2">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-2.5 text-sm text-muted-foreground hover:text-foreground border-b border-border/40 last:border-0"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
