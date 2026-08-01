import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { adminTitles, adminSaveTitle, adminDeleteTitle, AdminTitle } from '@/lib/adminApi';

const empty: AdminTitle = {
  name: '', original: '', cover_url: '', type: 'Ранобэ', status: 'Онгоинг',
  rating: 0, year: new Date().getFullYear(), author: '', chapters: 0,
  genres: '', description: '', is_published: true,
};

const inp = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
    {children}
  </div>
);

const TitlesTab = () => {
  const [titles, setTitles] = useState<AdminTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminTitle | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    adminTitles().then((d) => setTitles(d.titles)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async () => {
    if (!editing || !editing.name.trim()) return;
    setSaving(true);
    try {
      await adminSaveTitle(editing);
      setEditing(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    if (deleteId == null) return;
    await adminDeleteTitle(deleteId);
    setDeleteId(null);
    load();
  };

  const upd = (patch: Partial<AdminTitle>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  if (loading) {
    return <div className="flex justify-center py-16 text-muted-foreground"><Icon name="Loader2" size={24} className="animate-spin" /></div>;
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold">Каталог тайтлов ({titles.length})</h3>
        <button
          onClick={() => setEditing({ ...empty })}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Icon name="Plus" size={16} /> Добавить тайтл
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {titles.map((t) => (
          <div key={t.id} className="flex gap-3 rounded-xl border border-border bg-card p-3">
            {t.cover_url ? (
              <img src={t.cover_url} alt="" className="h-24 w-16 shrink-0 rounded object-cover" />
            ) : (
              <div className="grid h-24 w-16 shrink-0 place-items-center rounded bg-secondary text-muted-foreground">
                <Icon name="Image" size={18} />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm font-medium">{t.name}</p>
              <p className="truncate text-xs text-muted-foreground">{t.type} · {t.status}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-primary">
                <Icon name="Star" size={11} className="fill-current" /> {t.rating} · {t.chapters} гл.
              </p>
              {!t.is_published && (
                <span className="mt-1 inline-flex w-fit rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">скрыт</span>
              )}
              <div className="mt-auto flex gap-1.5 pt-2">
                <button onClick={() => setEditing(t)} className="grid h-7 w-7 place-items-center rounded border border-border hover:bg-secondary" aria-label="Редактировать">
                  <Icon name="Pencil" size={13} />
                </button>
                <button onClick={() => setDeleteId(t.id!)} className="grid h-7 w-7 place-items-center rounded border border-border text-destructive hover:bg-destructive/10" aria-label="Удалить">
                  <Icon name="Trash2" size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {editing?.id ? 'Редактировать тайтл' : 'Новый тайтл'}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              {editing.cover_url && (
                <img src={editing.cover_url} alt="" className="mx-auto h-40 w-28 rounded-lg object-cover" />
              )}
              <Field label="Название"><input className={inp} value={editing.name} onChange={(e) => upd({ name: e.target.value })} /></Field>
              <Field label="Оригинальное название"><input className={inp} value={editing.original} onChange={(e) => upd({ original: e.target.value })} /></Field>
              <Field label="Ссылка на обложку"><input className={inp} value={editing.cover_url} onChange={(e) => upd({ cover_url: e.target.value })} placeholder="https://..." /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Тип">
                  <select className={inp} value={editing.type} onChange={(e) => upd({ type: e.target.value })}>
                    {['Ранобэ', 'Манга', 'Манхва'].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Field>
                <Field label="Статус">
                  <select className={inp} value={editing.status} onChange={(e) => upd({ status: e.target.value })}>
                    {['Онгоинг', 'Завершён', 'Анонс'].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Рейтинг"><input type="number" step="0.1" min="0" max="10" className={inp} value={editing.rating} onChange={(e) => upd({ rating: parseFloat(e.target.value) || 0 })} /></Field>
                <Field label="Год"><input type="number" className={inp} value={editing.year ?? ''} onChange={(e) => upd({ year: parseInt(e.target.value) || null })} /></Field>
                <Field label="Глав"><input type="number" className={inp} value={editing.chapters} onChange={(e) => upd({ chapters: parseInt(e.target.value) || 0 })} /></Field>
              </div>
              <Field label="Автор"><input className={inp} value={editing.author} onChange={(e) => upd({ author: e.target.value })} /></Field>
              <Field label="Жанры (через запятую)"><input className={inp} value={editing.genres} onChange={(e) => upd({ genres: e.target.value })} placeholder="Фэнтези, Экшен" /></Field>
              <Field label="Описание"><textarea rows={3} className={`${inp} resize-none py-2`} value={editing.description} onChange={(e) => upd({ description: e.target.value })} /></Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.is_published} onChange={(e) => upd({ is_published: e.target.checked })} className="h-4 w-4 accent-primary" />
                Показывать на сайте
              </label>
            </div>
          )}
          <DialogFooter>
            <button onClick={() => setEditing(null)} className="h-10 rounded-md border border-border px-4 text-sm hover:bg-secondary">Отмена</button>
            <button onClick={save} disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {saving && <Icon name="Loader2" size={15} className="animate-spin" />} Сохранить
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId != null} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить тайтл?</AlertDialogTitle>
            <AlertDialogDescription>Действие нельзя отменить. Тайтл исчезнет из каталога сайта.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TitlesTab;
