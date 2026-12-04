import { useCallback, useEffect, useState } from 'react';
import { translations, type Language } from './i18n/translations';
import { Navbar, type ActivePage } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { TryItTool } from './components/TryItTool';
import { Footer } from './components/Footer';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [activePage, setActivePage] = useState<ActivePage>('landing');

  const t = translations[language];

  // Keep <html lang> and <title> synchronized with the active language
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${t.meta.productName} — ${t.meta.tagline}`;
  }, [language, t.meta.productName, t.meta.tagline]);

  const handleNavigatePage = useCallback(
    (page: ActivePage, sectionId?: string) => {
      setActivePage(page);
      if (page === 'landing' && sectionId) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleOpenTryIt = useCallback(() => {
    setActivePage('try-it');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#03045E]">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        t={t}
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
      />

      <div className="flex-1">
        {activePage === 'landing' ? (
          <LandingPage
            language={language}
            t={t}
            onOpenTryIt={handleOpenTryIt}
          />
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
      />
    </div>
  );
}
