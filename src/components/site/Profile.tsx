import Icon from '@/components/ui/icon';

const stats = [
  { icon: 'Flame', value: '47', label: 'дней подряд' },
  { icon: 'BookMarked', value: '1 284', label: 'глав прочитано' },
  { icon: 'Star', value: '9', label: 'уровень' },
  { icon: 'Heart', value: 'Фэнтези', label: 'любимый жанр' },
];

const badges = ['Ночной читатель', 'Марафонец', 'Первопроходец', 'Рецензент'];

const Profile = () => {
  return (
    <section id="profile" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-card">
          <div className="h-32 bg-gradient-to-r from-primary/25 via-accent to-primary/10" />
          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="grid h-24 w-24 place-items-center rounded-2xl border-4 border-card bg-primary font-display text-4xl font-semibold text-primary-foreground shadow-lg">
                  К
                </div>
                <div className="pb-1">
                  <h3 className="font-display text-3xl font-semibold">Кагэно</h3>
                  <p className="text-sm text-muted-foreground">Читатель · с 2023 года</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-4 text-sm hover:bg-secondary transition-colors">
                  <Icon name="Send" size={15} /> Telegram
                </button>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm text-primary-foreground hover:opacity-90">
                  <Icon name="Pencil" size={15} /> Изменить
                </button>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                <span>Уровень 9 · 3 400 / 4 000 EXP</span>
                <span>до 10 уровня — 600 EXP</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary" style={{ width: '85%' }} />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-border p-4">
                  <Icon name={s.icon} size={18} className="mb-2 text-primary" />
                  <div className="font-display text-2xl font-semibold">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-medium">Значки</p>
              <div className="flex flex-wrap gap-2">
                {badges.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs">
                    <Icon name="Medal" size={13} className="text-primary" /> {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
