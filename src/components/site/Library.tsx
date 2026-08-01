import { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/icon';
import { useAuth } from '@/context/AuthContext';
import { fetchProgress, ProgressItem } from '@/lib/api';

const Library = () => {
  const { user, openAuth } = useAuth();
  const [items, setItems] = useState<ProgressItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    fetchProgress().then(setItems).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const h = () => load();
    window.addEventListener('progress-updated', h);
    return () => window.removeEventListener('progress-updated', h);
  }, [load]);

  return (
    <section id="library" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mb-8 text-center">
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Библиотека</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Твоя личная полка</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Прогресс чтения сохраняется автоматически и синхронизируется между устройствами.
          </p>
        </div>

        {!user ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-accent">
              <Icon name="Library" size={26} className="text-primary" />
            </div>
            <h3 className="font-display text-2xl font-semibold">Войди, чтобы собрать полку</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              После входа сюда попадут все тайтлы, которые ты читаешь, — с прогрессом и закладками.
            </p>
            <button
              onClick={openAuth}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <Icon name="LogIn" size={16} /> Войти или зарегистрироваться
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-12 text-muted-foreground">
            <Icon name="Loader2" size={24} className="animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-accent">
              <Icon name="BookOpen" size={26} className="text-primary" />
            </div>
            <h3 className="font-display text-2xl font-semibold">Полка пока пуста</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Открой любую главу в читалке — и тайтл появится здесь автоматически.
            </p>
            <a href="#reader" className="mt-5 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90">
              <Icon name="BookOpenText" size={16} /> Перейти к читалке
            </a>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-3">
            {items.map((it) => {
              const pct = Math.min(100, Math.round((it.last_chapter / Math.max(1, it.total_chapters)) * 100));
              return (
                <div key={it.title_id} className="flex items-center gap-4 rounded-xl border border-border bg-card p-3">
                  {it.cover_url && <img src={it.cover_url} alt="" className="h-20 w-14 shrink-0 rounded object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{it.title_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Том {it.last_volume}, глава {it.last_chapter} из {it.total_chapters}
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <a href="#reader" className="hidden shrink-0 items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90 sm:inline-flex">
                    <Icon name="Play" size={14} /> Продолжить
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Library;
