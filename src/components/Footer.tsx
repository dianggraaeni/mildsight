import { ArrowUp } from 'lucide-react';
import type { Language, TranslationContent } from '../i18n/translations';
import type { ActivePage } from './Navbar';
import { DisclaimerBanner, LanguageToggle, LogoMark } from './ui/Primitives';

interface FooterProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationContent;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
}

export function Footer({
  language,
  onLanguageChange,
  t,
  onNavigatePage,
}: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#03045E] text-white pt-16 pb-24 md:pb-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Multi-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2.5 text-white font-bold text-[22px] tracking-tight">
              <LogoMark inverted className="w-8 h-8" />
              <span>{t.meta.productName}</span>
            </div>
            <p className="text-[15px] leading-[24px] text-[#CAF0F8]/90 max-w-md">
              {t.footer.tagline}
            </p>
            <p className="text-[13px] leading-[20px] text-[#90E0EF]/85">
              {t.research.institution}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#90E0EF]">
              {t.footer.navigationTitle}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[14px] text-white/90">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('landing', 'home')}
                  className="hover:text-[#90E0EF] transition-colors cursor-pointer"
                >
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('landing', 'how-it-works')}
                  className="hover:text-[#90E0EF] transition-colors cursor-pointer"
                >
                  {t.nav.howItWorks}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('try-it')}
                  className="hover:text-[#90E0EF] transition-colors cursor-pointer"
                >
                  {t.nav.tryIt}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-1 hover:text-[#90E0EF] transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{t.footer.backToTop}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Language Column */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-[14px] font-semibold text-[#90E0EF]">
              {t.footer.languageTitle}
            </h3>
            <LanguageToggle
              language={language}
              onChange={onLanguageChange}
              surface="dark"
            />
          </div>
        </div>

        {/* Medical Disclaimer Banner inside Footer */}
        <DisclaimerBanner
          surface="dark"
          label={t.disclaimer.label}
          text={t.disclaimer.full}
        />

        {/* Bottom Copyright Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[13px] leading-[20px] text-[#90E0EF]/80">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.institutionNote}</p>
        </div>
      </div>
    </footer>
  );
}
