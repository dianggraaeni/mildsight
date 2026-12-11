import { useCallback, useEffect, useState } from 'react';
import { translations, type Language } from './i18n/translations';
import { Navbar, type ActivePage } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { TryItTool } from './components/TryItTool';
import { Footer } from './components/Footer';
import type { Theme } from './components/ui/Primitives';

function readStored<T extends string>(key: string, allowed: T[]): T | null {
  try {
    const v = window.localStorage.getItem(key);
    return v && (allowed as string[]).includes(v) ? (v as T) : null;
  } catch {
    return null;
  }
}

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export default function App() {
  const [language, setLanguage] = useState<Language>(
    () => readStored<Language>('mildsight-lang', ['id', 'en']) ?? 'id'
  );
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = readStored<Theme>('mildsight-theme', ['light', 'dark']);
    if (stored) return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [activePage, setActivePage] = useState<ActivePage>('landing');
  const [activeSection, setActiveSection] = useState<string>('home');

  const t = translations[language];

  // Pantau bagian yang sedang dilihat di halaman beranda agar menu navbar ikut aktif
  useEffect(() => {
    if (activePage !== 'landing') return;
    const sectionIds = ['home', 'how-it-works', 'why'];
    const updateActive = () => {
      const offset = 180;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [activePage]);

  // Bahasa halaman, judul tab, dan deskripsi mengikuti bahasa yang dipilih
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${t.meta.productName}: ${t.meta.tagline}`;
    setMeta('meta[name="description"]', 'content', t.meta.description);
    setMeta('meta[property="og:title"]', 'content', `${t.meta.productName}: ${t.meta.tagline}`);
    setMeta('meta[property="og:description"]', 'content', t.meta.description);
    setMeta('meta[property="og:locale"]', 'content', language === 'id' ? 'id_ID' : 'en_US');
    try {
      window.localStorage.setItem('mildsight-lang', language);
    } catch {
      /* abaikan */
    }
  }, [language, t.meta.productName, t.meta.tagline, t.meta.description]);

  // Mode terang atau gelap
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    setMeta('meta[name="theme-color"]', 'content', theme === 'dark' ? '#0A1020' : '#FFFFFF');
    try {
      window.localStorage.setItem('mildsight-theme', theme);
    } catch {
      /* abaikan */
    }
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    []
  );

  const handleNavigatePage = useCallback((page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'landing' && sectionId) {
      setActiveSection(sectionId);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el && sectionId !== 'home') {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenTryIt = useCallback(() => {
    setActivePage('try-it');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        t={t}
        activePage={activePage}
        activeSection={activeSection}
        onNavigatePage={handleNavigatePage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex-1">
        {activePage === 'landing' ? (
          <LandingPage language={language} t={t} onOpenTryIt={handleOpenTryIt} />
        ) : (
          <TryItTool
            language={language}
            t={t}
            initialFile={null}
            onClearInitialFile={() => {}}
            onBackToLanding={() => handleNavigatePage('landing', 'home')}
          />
        )}
      </div>

      <Footer
        language={language}
        onLanguageChange={setLanguage}
        t={t}
        onNavigatePage={handleNavigatePage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
