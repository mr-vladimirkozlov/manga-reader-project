import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { adminOverview, adminSaveSettings } from '@/lib/adminApi';

const SettingsTab = () => {
  const [siteName, setSiteName] = useState('');
  const [botUsername, setBotUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminOverview().then((d) => {
      setSiteName(d.settings.site_name || '');
      setBotUsername(d.settings.telegram_bot_username || '');
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await adminSaveSettings({
        site_name: siteName,
        telegram_bot_username: botUsername,
        ...(newPassword ? { new_password: newPassword } : {}),
      });
      setNewPassword('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-16 text-muted-foreground"><Icon name="Loader2" size={24} className="animate-spin" /></div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon name="Send" size={20} className="text-primary" />
          <h3 className="font-display text-2xl font-semibold">Telegram-бот</h3>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Укажи username бота (без @). После сохранения на сайте включится кнопка «Войти через Telegram».
        </p>
        <label className="mb-1.5 block text-sm font-medium">Username бота</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
          <input
            value={botUsername}
            onChange={(e) => setBotUsername(e.target.value.replace(/^@/, ''))}
            placeholder="kage_reader_bot"
            className="h-11 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="mt-4 rounded-lg border border-border/60 bg-secondary/40 p-4 text-sm text-muted-foreground">
          <p className="mb-2 font-medium text-foreground">Как подключить бота:</p>
          <ol className="list-inside list-decimal space-y-1">
            <li>Открой <span className="text-foreground">@BotFather</span> в Telegram и создай бота командой /newbot</li>
            <li>Задай боту домен сайта через /setdomain</li>
            <li>Скопируй username бота и вставь его в поле выше</li>
          </ol>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon name="Type" size={20} className="text-primary" />
          <h3 className="font-display text-2xl font-semibold">Название сайта</h3>
        </div>
        <input
          value={siteName}
          onChange={(e) => setSiteName(e.target.value)}
          placeholder="Кагэ"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon name="KeyRound" size={20} className="text-primary" />
          <h3 className="font-display text-2xl font-semibold">Пароль владельца</h3>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">Оставь пустым, чтобы не менять текущий пароль.</p>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Новый пароль"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {saving ? <Icon name="Loader2" size={16} className="animate-spin" /> : <Icon name="Save" size={16} />}
          Сохранить настройки
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
            <Icon name="Check" size={15} /> Сохранено
          </span>
        )}
      </div>
    </div>
  );
};

export default SettingsTab;
