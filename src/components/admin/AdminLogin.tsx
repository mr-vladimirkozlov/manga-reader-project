import { useState } from 'react';
import Icon from '@/components/ui/icon';
import { adminLogin } from '@/lib/adminApi';

const AdminLogin = ({ onSuccess }: { onSuccess: () => void }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(password);
      onSuccess();
    } catch {
      setError('Неверный пароль владельца');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grain flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm animate-scale-in rounded-2xl border border-border bg-card p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-14 w-14 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-3xl leading-none">影</span>
          <h1 className="mt-4 font-display text-3xl font-semibold">Кабинет владельца</h1>
          <p className="mt-1 text-sm text-muted-foreground">Доступ только для администратора сайта</p>
        </div>

        <label className="mb-1.5 block text-sm font-medium">Пароль владельца</label>
        <div className="relative">
          <Icon name="Lock" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            autoFocus
            className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
            <Icon name="TriangleAlert" size={14} /> {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {loading ? <Icon name="Loader2" size={16} className="animate-spin" /> : <Icon name="LogIn" size={16} />}
          Войти в кабинет
        </button>

        <a href="/" className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <Icon name="ArrowLeft" size={14} /> На сайт
        </a>
      </form>
    </div>
  );
};

export default AdminLogin;
