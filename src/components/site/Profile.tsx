import { useEffect, useState, useCallback } from 'react';
import Icon from '@/components/ui/icon';
import { useAuth } from '@/context/AuthContext';
import { fetchStats, ReaderStats } from '@/lib/api';

const levelTitle = (lvl: number) => {
  if (lvl >= 20) return 'Легенда чтения';
  if (lvl >= 15) return 'Магистр';
  if (lvl >= 10) return 'Знаток';
  if (lvl >= 6) return 'Опытный читатель';
  if (lvl >= 3) return 'Читатель';
  return 'Новичок';
};

const Profile = () => {
  const { user, openAuth, logout } = useAuth();
  const [stats, setStats] = useState<ReaderStats | null>(null);
  const [loading, setLoading] = useState(false);
  const displayName = user?.username || 'Гость';

  const load = useCallback(() => {
    if (!user) { setStats(null); return; }
    setLoading(true);
    fetchStats().then(setStats).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const h = () => load();
    window.addEventListener('progress-updated', h);
    return () => window.removeEventListener('progress-updated', h);
  }, [load]);

  const pct = stats && stats.to_next > 0 ? Math.round((stats.in_level / stats.to_next) * 100) : 0;

  const statCards = [
    { icon: 'BookOpenCheck', value: stats ? stats.chapters_read : '—', label: 'глав прочитано' },
    { icon: 'Library', value: stats ? stats.titles_count : '—', label: 'тайтлов в полке' },
    { icon: 'CheckCheck', value: stats ? stats.finished_count : '—', label: 'дочитано' },
    { icon: 'CalendarCheck', value: stats ? stats.active_days : '—', label: 'дней с чтением' },
  ];

  const earnedBadges = stats?.badges.filter((b) => b.earned) ?? [];
  const lockedBadges = stats?.badges.filter((b) => !b.earned) ?? [];

  return (
    <section id="profile" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-card">
          <div className="h-32 bg-gradient-to-r from-primary/25 via-accent to-primary/10" />
          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="h-24 w-24 rounded-2xl border-4 border-card object-cover shadow-lg" />
                ) : (
                  <div className="grid h-24 w-24 place-items-center rounded-2xl border-4 border-card bg-primary font-display text-4xl font-semibold text-primary-foreground shadow-lg">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="pb-1">
                  <h3 className="font-display text-3xl font-semibold">{displayName}</h3>
                  <p className="text-sm text-muted-foreground">
                    {user
                      ? `${stats ? levelTitle(stats.level) : 'Читатель'} · ${user.auth_provider === 'telegram' ? 'через Telegram' : user.email}`
                      : 'Гость · войди, чтобы копить уровень и значки'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {user ? (
                  <button onClick={() => logout()} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-4 text-sm hover:bg-secondary transition-colors">
                    <Icon name="LogOut" size={15} /> Выйти
                  </button>
                ) : (
                  <button onClick={openAuth} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm text-primary-foreground hover:opacity-90">
                    <Icon name="LogIn" size={15} /> Войти
                  </button>
                )}
              </div>
            </div>

            {!user ? (
              <div className="mt-8 rounded-xl border border-dashed border-border bg-secondary/30 px-6 py-10 text-center">
                <Icon name="Trophy" size={28} className="mx-auto mb-3 text-primary" />
                <p className="font-medium">Здесь появятся твой уровень и значки</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  Уровень растёт за каждую прочитанную главу, а значки открываются за достижения.
                </p>
              </div>
            ) : loading ? (
              <div className="flex justify-center py-16 text-muted-foreground">
                <Icon name="Loader2" size={24} className="animate-spin" />
              </div>
            ) : (
              <>
                <div className="mt-6">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Уровень {stats?.level} · {stats?.in_level} / {stats?.to_next} EXP
                    </span>
                    <span>до {(stats?.level ?? 0) + 1} уровня — {stats?.remaining} глав</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {statCards.map((s) => (
                    <div key={s.label} className="rounded-xl border border-border p-4">
                      <Icon name={s.icon} size={18} className="mb-2 text-primary" />
                      <div className="font-display text-2xl font-semibold">{s.value}</div>
                      <div className="text-xs text-muted-foreground">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-medium">Значки</p>
                    <span className="text-xs text-muted-foreground">
                      {earnedBadges.length} из {stats?.badges.length} открыто
                    </span>
                  </div>

                  {earnedBadges.length === 0 && (
                    <p className="mb-3 text-sm text-muted-foreground">
                      Пока ни одного значка. Прочитай главу — и появится первый!
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {earnedBadges.map((b) => (
                      <span key={b.id} title={b.desc} className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium">
                        <Icon name={b.icon} size={14} className="text-primary" /> {b.name}
                      </span>
                    ))}
                    {lockedBadges.map((b) => (
                      <span key={b.id} title={b.desc} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground/70">
                        <Icon name="Lock" size={12} /> {b.name}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
