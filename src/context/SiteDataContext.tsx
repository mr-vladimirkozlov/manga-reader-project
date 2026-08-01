import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { fetchPublic } from '@/lib/adminApi';
import { titles as fallbackTitles, Title } from '@/data/titles';

interface SiteData {
  titles: Title[];
  botUsername: string;
  siteName: string;
  loading: boolean;
}

const SiteDataContext = createContext<SiteData>({
  titles: fallbackTitles,
  botUsername: '',
  siteName: 'Кагэ',
  loading: true,
});

export const SiteDataProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<SiteData>({
    titles: fallbackTitles,
    botUsername: '',
    siteName: 'Кагэ',
    loading: true,
  });

  useEffect(() => {
    fetchPublic().then((res) => {
      if (res && res.titles) {
        setData({
          titles: res.titles.length ? res.titles : fallbackTitles,
          botUsername: res.telegram_bot_username || '',
          siteName: res.site_name || 'Кагэ',
          loading: false,
        });
      } else {
        setData((d) => ({ ...d, loading: false }));
      }
    }).catch(() => setData((d) => ({ ...d, loading: false })));
  }, []);

  return <SiteDataContext.Provider value={data}>{children}</SiteDataContext.Provider>;
};

export const useSiteData = () => useContext(SiteDataContext);
