import { useState } from 'react';
import Icon from '@/components/ui/icon';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
  const { user, openAuth, logout } = useAuth();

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
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-9 items-center gap-2 rounded-md border border-border pl-1 pr-3 hover:bg-secondary transition-colors">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" className="h-7 w-7 rounded-md object-cover" />
                  ) : (
                    <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground text-sm font-medium">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[100px] truncate text-sm font-medium sm:inline">{user.username}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild><a href="#profile"><Icon name="User" size={15} className="mr-2" />Профиль</a></DropdownMenuItem>
                <DropdownMenuItem asChild><a href="#library"><Icon name="Library" size={15} className="mr-2" />Библиотека</a></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:text-destructive">
                  <Icon name="LogOut" size={15} className="mr-2" />Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button onClick={openAuth} className="hidden sm:inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
              Войти
            </button>
          )}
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
            {!user && (
              <button
                onClick={() => { setOpen(false); openAuth(); }}
                className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
              >
                Войти
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;