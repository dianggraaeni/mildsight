import {
  ArrowRight,
  Cpu,
  Eye,
  ScanEye,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import type { Language, TranslationContent } from '../i18n/translations';
import { HeroMockup } from './HeroMockup';
import { Button } from './ui/Primitives';

interface LandingPageProps {
  language: Language;
  t: TranslationContent;
  onOpenTryIt: () => void;
}

export function LandingPage({
  t,
  onOpenTryIt,
}: LandingPageProps) {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const stepIcons = [Upload, SlidersHorizontal, Cpu, Eye];

  return (
    <main className="overflow-x-clip">
      {/* ===================================================================== */}
      {/*                              b. HERO                                  */}
      {/* ===================================================================== */}
      <section
        id="home"
        className="relative bg-gradient-to-br from-[#CAF0F8] via-[#E9FAFD] to-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24 border-b border-[#90E0EF]/50"
      >
        {/* Subtle geometric fundus arcs in background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 800"
          className="pointer-events-none absolute -top-24 -right-24 w-[620px] h-[620px] opacity-35 text-[#90E0EF]"
        >
          <circle cx="400" cy="400" r="340" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle
            cx="400"
            cy="400"
            r="250"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />
          <circle cx="400" cy="400" r="160" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-[36px] leading-[44px] sm:text-[48px] sm:leading-[56px] lg:text-[56px] lg:leading-[64px] font-bold tracking-tight text-[#03045E] text-balance">
                {t.hero.headline}
              </h1>

              <p className="text-[16px] leading-[26px] sm:text-[17px] sm:leading-[28px] text-[#4A5568] max-w-[540px]">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button variant="primary" size="lg" onClick={onOpenTryIt}>
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={scrollToHowItWorks}>
                  {t.hero.ctaSecondary}
                </Button>
              </div>
            </div>

            {/* Right Floating Product Mockup Column */}
            <div className="lg:col-span-6">
              <HeroMockup t={t} onTryNow={onOpenTryIt} />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                           c. PROBLEM STRIP                            */}
      {/* ===================================================================== */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-[700px] space-y-2.5">
            <p className="text-[13px] leading-[20px] font-semibold text-[#0077B6]">
              {t.problem.sectionLabel}
            </p>
            <h2 className="text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-semibold tracking-tight text-[#03045E] text-balance">
              {t.problem.heading}
            </h2>
          </div>

          {/* 3 Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.problem.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[16px] bg-white border border-[#90E0EF] p-6 sm:p-7 shadow-[0_8px_28px_rgba(3,4,94,0.04)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="font-mono tabular-nums text-[36px] leading-[44px] font-bold text-[#03045E]">
                    {stat.value}
                  </p>
                  <p className="text-[17px] leading-[24px] font-semibold text-[#0077B6]">
                    {stat.label}
                  </p>
                </div>
                <p className="text-[14px] leading-[22px] text-[#4A5568]">{stat.detail}</p>
              </div>
            ))}
          </div>

          {/* Highlighted Mild NPDR Microaneurysm Insight Strip */}
          <div className="rounded-[16px] bg-[#CAF0F8]/70 border border-[#90E0EF] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-5">
            <div className="w-12 h-12 rounded-[14px] bg-white border border-[#90E0EF] flex items-center justify-center shrink-0">
              <ScanEye className="w-6 h-6 text-[#0077B6]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-[20px] leading-[28px] font-semibold text-[#03045E]">
                {t.problem.mildInsightTitle}
              </h3>
              <p className="text-[15px] leading-[25px] text-[#03045E]/85">
                {t.problem.mildInsightBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                           d. HOW IT WORKS                             */}
      {/* ===================================================================== */}
      <section
        id="how-it-works"
        className="py-16 lg:py-24 bg-[#CAF0F8]/35 border-y border-[#90E0EF]/50"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-[680px] space-y-3">
            <p className="text-[13px] leading-[20px] font-semibold text-[#0077B6]">
              {t.howItWorks.sectionLabel}
            </p>
            <h2 className="text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-semibold tracking-tight text-[#03045E] text-balance">
              {t.howItWorks.heading}
            </h2>
            <p className="text-[16px] leading-[26px] text-[#4A5568]">
              {t.howItWorks.subheading}
            </p>
          </div>

          {/* 4-Step Connected Timeline */}
          <div className="relative">
            {/* Connecting horizontal line on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[44px] left-[8%] right-[8%] h-[2px] bg-[#90E0EF]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {t.howItWorks.steps.map((step, idx) => {
                const Icon = stepIcons[idx];
                return (
                  <div
                    key={step.number}
                    className="rounded-[16px] bg-white border border-[#90E0EF] p-6 shadow-[0_6px_24px_rgba(3,4,94,0.04)] flex flex-col gap-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-[14px] bg-[#CAF0F8] border border-[#90E0EF] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#0077B6]" />
                      </div>
                      <span className="font-mono tabular-nums text-[14px] font-semibold text-[#0077B6]">
                        {step.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-[20px] leading-[28px] font-semibold text-[#03045E]">
                        {step.title}
                      </h3>
                      <p className="text-[15px] leading-[24px] text-[#4A5568]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                           k. FINAL CTA BANNER                         */}
      {/* ===================================================================== */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[20px] bg-gradient-to-r from-[#CAF0F8] via-[#DFF6FC] to-[#90E0EF]/65 border border-[#90E0EF] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-[660px] space-y-3">
              <h2 className="text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-semibold tracking-tight text-[#03045E] text-balance">
                {t.finalCta.heading}
              </h2>
              <p className="text-[16px] leading-[26px] text-[#03045E]/80">
                {t.finalCta.subheading}
              </p>
            </div>
            <div className="shrink-0">
              <Button variant="primary" size="lg" onClick={onOpenTryIt}>
                <span>{t.finalCta.button}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom CTA (slim <= 64px to stay strictly within mobile viewport sticky cap) */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#90E0EF] px-4 py-2.5 shadow-[0_-8px_24px_rgba(3,4,94,0.08)]">
        <Button variant="primary" size="md" fullWidth onClick={onOpenTryIt}>
          <span>{t.nav.cta}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </main>
  );
}
