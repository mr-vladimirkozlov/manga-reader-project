import { useState, useEffect } from 'react';
import Header from '@/components/site/Header';
import Hero from '@/components/site/Hero';
import Catalog from '@/components/site/Catalog';
import Reader from '@/components/site/Reader';
import Features from '@/components/site/Features';
import Tops from '@/components/site/Tops';
import Library from '@/components/site/Library';
import Profile from '@/components/site/Profile';
import Contacts from '@/components/site/Contacts';
import Footer from '@/components/site/Footer';
import AuthDialog from '@/components/site/AuthDialog';
import { useAuth } from '@/context/AuthContext';
import { SiteDataProvider } from '@/context/SiteDataContext';

const Index = () => {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const { authOpen, setAuthOpen } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <SiteDataProvider>
      <div className="grain min-h-screen bg-background">
        <Header dark={dark} onToggleTheme={() => setDark((v) => !v)} />
        <main>
          <Hero />
          <Catalog />
          <Reader />
          <Features />
          <Tops />
          <Library />
          <Profile />
          <Contacts />
        </main>
        <Footer />
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      </div>
    </SiteDataProvider>
  );
};

export default Index;
