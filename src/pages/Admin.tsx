import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import AdminLogin from '@/components/admin/AdminLogin';
import OverviewTab from '@/components/admin/OverviewTab';
import TitlesTab from '@/components/admin/TitlesTab';
import UsersTab from '@/components/admin/UsersTab';
import SettingsTab from '@/components/admin/SettingsTab';
import { adminCheck, clearAdminToken } from '@/lib/adminApi';

const tabs = [
  { id: 'overview', label: 'Обзор', icon: 'LayoutDashboard' },
  { id: 'titles', label: 'Тайтлы', icon: 'BookMarked' },
  { id: 'users', label: 'Пользователи', icon: 'Users' },
  { id: 'settings', label: 'Настройки', icon: 'Settings' },
];

const Admin = () => {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState('overview');
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    adminCheck().then(setAuthed);
  }, []);

  if (authed === null) {
    return (
      <div className="grain flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Icon name="Loader2" size={28} className="animate-spin" />
      </div>
    );
  }

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  const logout = () => {
    clearAdminToken();
    setAuthed(false);
  };

  return (
    <div className="grain flex min-h-screen bg-background">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-card transition-transform lg:static lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground font-display text-2xl leading-none">影</span>
          <div>
            <p className="font-display text-lg font-semibold leading-none">Кагэ</p>
            <p className="text-xs text-muted-foreground">Кабинет владельца</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setMenu(false); }}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                tab === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'
              }`}
            >
              <Icon name={t.icon} size={17} />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-0 bottom-0 border-t border-border p-3">
          <a href="/" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary">
            <Icon name="ExternalLink" size={17} /> Открыть сайт
          </a>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10">
            <Icon name="LogOut" size={17} /> Выйти
          </button>
        </div>
      </aside>

      {menu && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMenu(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-border px-5 lg:px-8">
          <button onClick={() => setMenu(true)} className="grid h-9 w-9 place-items-center rounded-md border border-border lg:hidden" aria-label="Меню">
            <Icon name="Menu" size={18} />
          </button>
          <h1 className="font-display text-2xl font-semibold">{tabs.find((t) => t.id === tab)?.label}</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-5 lg:p-8">
          {tab === 'overview' && <OverviewTab />}
          {tab === 'titles' && <TitlesTab />}
          {tab === 'users' && <UsersTab />}
          {tab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  );
};

export default Admin;
