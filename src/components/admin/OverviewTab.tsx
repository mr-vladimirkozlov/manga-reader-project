import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { adminOverview, Overview } from '@/lib/adminApi';

const OverviewTab = () => {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminOverview().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-16 text-muted-foreground"><Icon name="Loader2" size={24} className="animate-spin" /></div>;
  }
  if (!data) return <p className="text-muted-foreground">Не удалось загрузить статистику</p>;

  const cards = [
    { icon: 'Users', label: 'Пользователей', value: data.stats.users, tint: 'text-blue-500' },
    { icon: 'Send', label: 'Через Telegram', value: data.stats.telegram_users, tint: 'text-sky-500' },
    { icon: 'BookMarked', label: 'Тайтлов в каталоге', value: data.stats.titles, tint: 'text-primary' },
    { icon: 'BookOpenCheck', label: 'Глав прочитано', value: data.stats.chapters_read, tint: 'text-emerald-500' },
    { icon: 'Activity', label: 'Активных читателей', value: data.stats.active_readers, tint: 'text-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <Icon name={c.icon} size={20} className={`mb-3 ${c.tint}`} />
            <div className="font-display text-3xl font-semibold">{c.value}</div>
            <div className="text-xs text-muted-foreground">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-display text-2xl font-semibold">Популярные тайтлы</h3>
        {data.popular.length === 0 ? (
          <p className="text-sm text-muted-foreground">Пока нет данных о чтении.</p>
        ) : (
          <div className="space-y-2">
            {data.popular.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-2.5">
                <span className="font-display text-xl font-semibold text-primary">{i + 1}</span>
                <span className="flex-1 truncate text-sm font-medium">{p.name}</span>
                <span className="text-xs text-muted-foreground">{p.readers} читателей</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewTab;
