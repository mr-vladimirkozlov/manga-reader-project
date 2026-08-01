import { useState, useEffect, useRef } from 'react';
import Icon from '@/components/ui/icon';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { useSiteData } from '@/context/SiteDataContext';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const AuthDialog = ({ open, onOpenChange }: Props) => {
  const { login, register, loginTelegram } = useAuth();
  const { botUsername } = useSiteData();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', username: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const tgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (window as unknown as { onTelegramAuth?: (u: Record<string, unknown>) => void }).onTelegramAuth = async (u) => {
      try {
        await loginTelegram(u);
        onOpenChange(false);
      } catch {
        setError('Не удалось войти через Telegram');
      }
    };
  }, [loginTelegram, onOpenChange]);

  useEffect(() => {
    if (!open || !botUsername || !tgRef.current) return;
    tgRef.current.innerHTML = '';
    const s = document.createElement('script');
    s.src = 'https://telegram.org/js/telegram-widget.js?22';
    s.async = true;
    s.setAttribute('data-telegram-login', botUsername);
    s.setAttribute('data-size', 'large');
    s.setAttribute('data-radius', '8');
    s.setAttribute('data-onauth', 'onTelegramAuth(user)');
    s.setAttribute('data-request-access', 'write');
    tgRef.current.appendChild(s);
  }, [open, botUsername]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return setError('Некорректный e-mail');
    if (form.password.length < 6) return setError('Пароль от 6 символов');
    setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.email, form.password, form.username);
      onOpenChange(false);
      setForm({ email: '', password: '', username: '' });
    } catch (err) {
      const msg = (err as Error).message;
      const map: Record<string, string> = {
        invalid_credentials: 'Неверный e-mail или пароль',
        email_exists: 'Такой e-mail уже зарегистрирован',
        weak_password: 'Слишком простой пароль',
      };
      setError(map[msg] || 'Что-то пошло не так');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-primary/20 to-accent px-8 pt-8 pb-6">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-3xl leading-none">影</span>
          <h2 className="mt-4 font-display text-3xl font-semibold">
            {mode === 'login' ? 'С возвращением' : 'Добро пожаловать'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === 'login' ? 'Войди, чтобы синхронизировать прогресс чтения' : 'Создай аккаунт и сохраняй любимые тайтлы'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4 px-8 py-6">
          {mode === 'register' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">Имя</label>
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Как тебя показывать"
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium">E-mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Пароль</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Минимум 6 символов"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-sm text-destructive">
              <Icon name="TriangleAlert" size={14} /> {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Icon name="Loader2" size={16} className="animate-spin" /> : <Icon name={mode === 'login' ? 'LogIn' : 'UserPlus'} size={16} />}
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>

          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">или</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          {botUsername ? (
            <div ref={tgRef} className="flex justify-center" />
          ) : (
            <div className="flex items-center gap-2 rounded-md border border-dashed border-border bg-secondary/40 px-3 py-2.5 text-xs text-muted-foreground">
              <Icon name="Send" size={15} className="shrink-0 text-primary" />
              Вход через Telegram включится после подключения бота
            </div>
          )}

          <p className="text-center text-sm text-muted-foreground">
            {mode === 'login' ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="font-medium text-primary hover:underline"
            >
              {mode === 'login' ? 'Создать' : 'Войти'}
            </button>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AuthDialog;
