import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language, TranslationContent } from '../i18n/translations';
import { Button, LanguageToggle, LogoMark } from './ui/Primitives';

export type ActivePage = 'landing' | 'try-it';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationContent;
  activePage: ActivePage;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
}

export function Navbar({
  language,
  onLanguageChange,
  t,
  activePage,
  onNavigatePage,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; page: ActivePage; sectionId?: string }[] = [
    { label: t.nav.home, page: 'landing', sectionId: 'home' },
    { label: t.nav.howItWorks, page: 'landing', sectionId: 'how-it-works' },
    { label: t.nav.tryIt, page: 'try-it' },
  ];

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#90E0EF]/60">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('landing', 'home')}
          className="inline-flex items-center gap-2.5 text-[#03045E] font-bold text-[20px] leading-[24px] tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6] rounded-[8px]"
        >
          <LogoMark className="w-8 h-8 shrink-0" />
          <span>{t.meta.productName}</span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {navItems.map((item) => {
            const isActive = item.page === 'try-it' && activePage === 'try-it';
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.page, item.sectionId)}
                className={`text-[15px] leading-[22px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                  isActive
                    ? 'text-[#0077B6] border-[#0077B6]'
                    : 'text-[#03045E]/85 border-transparent hover:text-[#0077B6] hover:border-[#90E0EF]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Desktop Language Toggle + Primary CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <LanguageToggle language={language} onChange={onLanguageChange} />
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleLinkClick('try-it')}
          >
            {t.nav.cta}
          </Button>
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="w-11 h-11 inline-flex items-center justify-center rounded-[12px] text-[#03045E] bg-[#CAF0F8]/70 hover:bg-[#90E0EF]/70 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Menu (includes Language Toggle inside menu as requested) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#90E0EF] shadow-[0_16px_36px_rgba(3,4,94,0.08)]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 space-y-5">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const isActive = item.page === 'try-it' && activePage === 'try-it';
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleLinkClick(item.page, item.sectionId)}
                    className={`w-full text-left px-3.5 py-3 rounded-[12px] text-[16px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#CAF0F8] text-[#0077B6] font-semibold'
                        : 'text-[#03045E] hover:bg-[#CAF0F8]/50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#CAF0F8] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-medium text-[#4A5568]">
                  {t.footer.languageTitle}
                </span>
                <LanguageToggle language={language} onChange={onLanguageChange} />
              </div>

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
