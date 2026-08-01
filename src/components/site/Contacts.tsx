import { useState } from 'react';
import Icon from '@/components/ui/icon';

const Contacts = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!form.name.trim()) err.name = 'Укажите имя';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) err.email = 'Некорректный e-mail';
    if (form.message.trim().length < 10) err.message = 'Минимум 10 символов';
    setErrors(err);
    if (Object.keys(err).length === 0) {
      setSent(true);
      setForm({ name: '', email: '', message: '' });
    }
  };

  return (
    <section id="contacts" className="border-t border-border/60 py-16 md:py-24">
      <div className="container grid gap-10 lg:grid-cols-2">
        <div>
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Контакты</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Свяжись с командой</h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            Вопросы, предложения, сотрудничество или запросы по DMCA — напиши нам, мы отвечаем быстро.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { icon: 'Mail', label: 'team@kage.reader' },
              { icon: 'Send', label: '@kage_team' },
              { icon: 'Scale', label: 'DMCA и правовая информация' },
            ].map((c) => (
              <div key={c.label} className="flex items-center gap-3 text-sm">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-secondary">
                  <Icon name={c.icon} size={16} className="text-primary" />
                </span>
                {c.label}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          {sent ? (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
              <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-accent">
                <Icon name="Check" size={26} className="text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold">Сообщение отправлено</h3>
              <p className="mt-2 text-sm text-muted-foreground">Мы ответим на указанный e-mail.</p>
              <button onClick={() => setSent(false)} className="mt-5 text-sm text-primary hover:underline">
                Отправить ещё
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {[
                { key: 'name', label: 'Имя', type: 'text', ph: 'Как к тебе обращаться' },
                { key: 'email', label: 'E-mail', type: 'email', ph: 'you@example.com' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="mb-1.5 block text-sm font-medium">{f.label}</label>
                  <input
                    type={f.type}
                    value={form[f.key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.ph}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors[f.key] && <p className="mt-1 text-xs text-destructive">{errors[f.key]}</p>}
                </div>
              ))}
              <div>
                <label className="mb-1.5 block text-sm font-medium">Сообщение</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Расскажи, чем можем помочь"
                  className="w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.message && <p className="mt-1 text-xs text-destructive">{errors.message}</p>}
              </div>
              <button type="submit" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:opacity-90">
                <Icon name="Send" size={16} /> Отправить
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
};

export default Contacts;
