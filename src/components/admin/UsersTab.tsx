import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { adminUsers, AdminUser } from '@/lib/adminApi';

const UsersTab = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminUsers().then((d) => setUsers(d.users)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-16 text-muted-foreground"><Icon name="Loader2" size={24} className="animate-spin" /></div>;
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="font-display text-2xl font-semibold">Пользователи</h3>
        <span className="text-sm text-muted-foreground">{users.length} всего</span>
      </div>
      {users.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">Пока никто не зарегистрировался.</p>
      ) : (
        <div className="divide-y divide-border/60">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-secondary text-sm font-medium">
                {u.username.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {u.username}
                  {u.is_admin && <span className="ml-2 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-primary">admin</span>}
                </p>
                <p className="truncate text-xs text-muted-foreground">{u.email || 'без e-mail'}</p>
              </div>
              <span className="hidden items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground sm:inline-flex">
                <Icon name={u.provider === 'telegram' ? 'Send' : 'Mail'} size={11} />
                {u.provider === 'telegram' ? 'Telegram' : 'E-mail'}
              </span>
              <span className="hidden text-xs text-muted-foreground md:block">
                {u.created_at ? new Date(u.created_at).toLocaleDateString('ru-RU') : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UsersTab;
