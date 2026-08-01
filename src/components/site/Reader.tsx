import { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/icon';
import { Slider } from '@/components/ui/slider';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { readerChapter, titles } from '@/data/titles';
import { useAuth } from '@/context/AuthContext';
import { saveProgress } from '@/lib/api';

type ReaderTheme = 'light' | 'sepia' | 'dark';
type ReaderFont = 'serif' | 'sans' | 'mono';

const themes: { id: ReaderTheme; label: string; swatch: string }[] = [
  { id: 'light', label: 'Светлая', swatch: '#f6f1e7' },
  { id: 'sepia', label: 'Сепия', swatch: '#e8d9bd' },
  { id: 'dark', label: 'Тёмная', swatch: '#1a1714' },
];

const fonts: { id: ReaderFont; label: string; cls: string }[] = [
  { id: 'serif', label: 'С засечками', cls: 'font-reader-serif' },
  { id: 'sans', label: 'Гротеск', cls: 'font-reader-sans' },
  { id: 'mono', label: 'Акцентный', cls: 'font-reader-mono' },
];

const chapters = Array.from({ length: 6 }, (_, i) => ({
  vol: 3,
  num: 25 + i,
  name: ['Возвращение', 'Молчание тумана', 'Тень над деревней Хиноэ', 'Старый клинок', 'Клятва', 'Рассвет'][i],
}));

const readerTitle = titles[0];

const Reader = () => {
  const { user, openAuth } = useAuth();
  const [theme, setTheme] = useState<ReaderTheme>('sepia');
  const [font, setFont] = useState<ReaderFont>('serif');
  const [size, setSize] = useState(19);
  const [leading, setLeading] = useState(1.8);
  const [chapter, setChapter] = useState(readerChapter.chapter);
  const [saved, setSaved] = useState(false);

  const fontCls = fonts.find((f) => f.id === font)!.cls;

  const persist = useCallback(async (ch: number) => {
    if (!user) return;
    const ok = await saveProgress({
      title_id: readerTitle.id,
      title_name: readerTitle.name,
      cover_url: readerTitle.cover,
      last_volume: readerChapter.volume,
      last_chapter: ch,
      total_chapters: readerTitle.chapters,
      status: 'reading',
    });
    if (ok) {
      setSaved(true);
      window.dispatchEvent(new Event('progress-updated'));
      setTimeout(() => setSaved(false), 2000);
    }
  }, [user]);

  useEffect(() => {
    if (user) persist(chapter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, user]);

  const goChapter = (ch: number) => {
    if (ch < 1) return;
    if (!user) { openAuth(); return; }
    setChapter(ch);
  };

  return (
    <section id="reader" className="border-t border-border/60 py-16 md:py-24">
      <div className="container">
        <div className="mb-8 text-center">
          <p className="mb-2 font-accent text-xs uppercase tracking-[0.2em] text-primary">Читалка</p>
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Настрой чтение под себя</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Три темы, выбор шрифта, размера и межстрочного интервала. Оглавление всегда под рукой.
          </p>
        </div>

        <div className={`mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border shadow-xl reader-${theme}`}>
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 border-b border-current/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{readerChapter.titleName}</p>
              <p className="truncate text-xs opacity-60">
                Том {readerChapter.volume} · Глава {chapter}. {readerChapter.chapterName}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {/* Оглавление */}
              <Sheet>
                <SheetTrigger asChild>
                  <button className="grid h-9 w-9 place-items-center rounded-md border border-current/15 hover:bg-current/5 transition-colors" aria-label="Оглавление">
                    <Icon name="List" size={17} />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle className="font-display text-2xl">Оглавление</SheetTitle>
                  </SheetHeader>
                  <div className="mt-4 space-y-1">
                    <p className="px-2 py-1 text-xs uppercase tracking-wider text-muted-foreground">Том 3</p>
                    {chapters.map((c) => (
                      <button
                        key={c.num}
                        onClick={() => goChapter(c.num)}
                        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          c.num === chapter ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                        }`}
                      >
                        <span>Глава {c.num}. {c.name}</span>
                        {c.num === chapter && <Icon name="BookOpenText" size={15} />}
                      </button>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>

              {/* Настройки */}
              <Sheet>
                <SheetTrigger asChild>
                  <button className="grid h-9 w-9 place-items-center rounded-md border border-current/15 hover:bg-current/5 transition-colors" aria-label="Настройки">
                    <Icon name="Settings2" size={17} />
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle className="font-display text-2xl">Настройки чтения</SheetTitle>
                  </SheetHeader>

                  <div className="mt-6 space-y-7">
                    <div>
                      <p className="mb-2 text-sm font-medium">Тема</p>
                      <div className="grid grid-cols-3 gap-2">
                        {themes.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setTheme(t.id)}
                            className={`rounded-lg border p-3 text-xs transition-all ${
                              theme === t.id ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-muted-foreground'
                            }`}
                          >
                            <span className="mx-auto mb-2 block h-8 w-full rounded" style={{ background: t.swatch }} />
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium">Шрифт</p>
                      <div className="flex flex-col gap-2">
                        {fonts.map((f) => (
                          <button
                            key={f.id}
                            onClick={() => setFont(f.id)}
                            className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-all ${
                              font === f.id ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-muted-foreground'
                            } ${f.cls}`}
                          >
                            {f.label}
                            {font === f.id && <Icon name="Check" size={15} className="text-primary" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm font-medium">
                        <span>Размер текста</span>
                        <span className="text-muted-foreground">{size}px</span>
                      </div>
                      <Slider value={[size]} min={14} max={28} step={1} onValueChange={(v) => setSize(v[0])} />
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm font-medium">
                        <span>Межстрочный интервал</span>
                        <span className="text-muted-foreground">{leading.toFixed(1)}</span>
                      </div>
                      <Slider value={[leading]} min={1.2} max={2.4} step={0.1} onValueChange={(v) => setLeading(v[0])} />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Content — защищённый от копирования */}
          <div
            className={`no-select px-6 py-10 sm:px-12 sm:py-14 ${fontCls}`}
            style={{ fontSize: `${size}px`, lineHeight: leading }}
            onContextMenu={(e) => e.preventDefault()}
            onCopy={(e) => e.preventDefault()}
          >
            <h3 className={`mb-8 text-center font-display font-semibold`} style={{ fontSize: `${size * 1.8}px` }}>
              Глава {chapter}. {readerChapter.chapterName}
            </h3>
            {readerChapter.content.map((p, i) => (
              <p key={i} className="mb-5 last:mb-0">{p}</p>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-current/10 px-6 py-4">
            <button
              onClick={() => goChapter(chapter - 1)}
              disabled={chapter <= 1}
              className="inline-flex items-center gap-1.5 text-sm opacity-70 hover:opacity-100 transition-opacity disabled:opacity-30"
            >
              <Icon name="ArrowLeft" size={16} /> Глава {chapter - 1}
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs opacity-60">
              {user ? (
                saved ? (
                  <><Icon name="Check" size={13} className="text-primary" /> Сохранено</>
                ) : (
                  <><Icon name="Cloud" size={13} /> Автосохранение</>
                )
              ) : (
                <><Icon name="Lock" size={13} /> Войдите для сохранения</>
              )}
            </span>
            <button
              onClick={() => goChapter(chapter + 1)}
              className="inline-flex items-center gap-1.5 text-sm opacity-70 hover:opacity-100 transition-opacity"
            >
              Глава {chapter + 1} <Icon name="ArrowRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reader;