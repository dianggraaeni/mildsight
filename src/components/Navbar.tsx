import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language, TranslationContent } from '../i18n/translations';
import { Button, LanguageToggle, LogoMark, ThemeToggle, type Theme } from './ui/Primitives';

export type ActivePage = 'landing' | 'try-it';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationContent;
  activePage: ActivePage;
  activeSection: string;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({
  language,
  onLanguageChange,
  t,
  activePage,
  activeSection,
  onNavigatePage,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; sectionId: string }[] = [
    { label: t.nav.home, sectionId: 'home' },
    { label: t.nav.howItWorks, sectionId: 'how-it-works' },
    { label: t.nav.why, sectionId: 'why' },
  ];

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  const themeToggle = (
    <ThemeToggle
      theme={theme}
      onToggle={onToggleTheme}
      labelToDark={t.nav.switchToDark}
      labelToLight={t.nav.switchToLight}
    />
  );

  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-soft/60">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLinkClick('landing', 'home')}
          className="inline-flex items-center gap-3 text-ink font-bold text-[20px] leading-[24px] tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B4D8] rounded-[8px]"
        >
          <LogoMark className="h-11 w-auto" />
          <span>{t.meta.productName}</span>
        </button>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-2 xl:gap-3"
        >
          {navItems.map((item) => {
            const isActive = activePage === 'landing' && activeSection === item.sectionId;
            return (
              <button
                key={item.sectionId}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleLinkClick('landing', item.sectionId)}
                className={`text-[15px] leading-[22px] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer px-3.5 py-2 rounded-[10px] ${
                  isActive
                    ? 'bg-pale text-brand font-semibold shadow-xs border border-soft/80'
                    : 'text-ink/80 font-medium border border-transparent hover:text-brand hover:bg-pale/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <LanguageToggle language={language} onChange={onLanguageChange} />
          {themeToggle}
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleLinkClick('try-it')}
            className={
              activePage === 'try-it'
                ? 'bg-[#03045E] dark:bg-[#00B4D8] dark:text-[#03045E] ring-2 ring-[#00B4D8] ring-offset-2 ring-offset-surface'
                : ''
            }
          >
            {t.nav.cta}
          </Button>
        </div>

        {/* Mobile actions */}
        <div className="flex lg:hidden items-center gap-2">
          {themeToggle}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="w-11 h-11 inline-flex items-center justify-center rounded-[12px] text-ink bg-pale/70 border border-soft/80 hover:bg-soft/60 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-surface border-b border-soft shadow-[0_16px_36px_rgba(3,4,94,0.12)]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 space-y-5">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const isActive = activePage === 'landing' && activeSection === item.sectionId;
                return (
                  <button
                    key={item.sectionId}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleLinkClick('landing', item.sectionId)}
                    className={`w-full text-left px-3.5 py-3 rounded-[12px] text-[16px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-pale text-brand font-semibold border border-soft/80'
                        : 'font-medium text-ink hover:bg-pale/60'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex flex-col gap-3 pt-4 border-t border-soft/70">
              <LanguageToggle language={language} onChange={onLanguageChange} />
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => handleLinkClick('try-it')}
              >
                {t.nav.cta}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
