import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  ClipboardCheck,
  FileText,
  Focus,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Timer,
  Upload,
} from 'lucide-react';
import type { Language, TranslationContent } from '../i18n/translations';
import { HeroMockup } from './HeroMockup';
import { Button } from './ui/Primitives';
import bgHero from '../assets/images/bg-hero.jpg';
import bgWhy from '../assets/images/bg-why.jpg';

interface LandingPageProps {
  language: Language;
  t: TranslationContent;
  onOpenTryIt: () => void;
}

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingPage({ t, onOpenTryIt }: LandingPageProps) {
  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  const stepIcons = [Upload, Sparkles, Stethoscope, ClipboardCheck];

  const whyIcons = [
    { Icon: ScanEye, chip: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' },
    { Icon: Timer, chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
    { Icon: Focus, chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300' },
    { Icon: FileText, chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300' },
    { Icon: ShieldCheck, chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
  ];

  return (
    <main className="overflow-x-clip">
      {/* ===================================================================== */}
      {/*                                HERO                                   */}
      {/* ===================================================================== */}
      <section
        id="home"
        className="relative overflow-hidden bg-page pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24 border-b border-soft/50"
      >
        <img
          src={bgHero}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-85 dark:opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/25 dark:bg-page/65"
        />

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <h1 className="text-[36px] leading-[44px] sm:text-[48px] sm:leading-[56px] lg:text-[56px] lg:leading-[64px] font-bold tracking-tight text-ink text-balance">
                {t.hero.headline}
              </h1>

              <p className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[30px] text-body max-w-[540px]">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button variant="primary" size="lg" onClick={onOpenTryIt}>
                  {t.hero.ctaPrimary}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={scrollToHowItWorks}
                  className="!bg-white !text-[#03045E] border-[#90E0EF] hover:!bg-[#F0FAFD] shadow-[0_6px_18px_rgba(3,4,94,0.08)]"
                >
                  {t.hero.ctaSecondary}
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <HeroMockup t={t} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                            HOW IT WORKS                               */}
      {/* ===================================================================== */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-page scroll-mt-[72px]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal className="max-w-[680px] space-y-3">
            <h2 className="text-[28px] leading-[36px] lg:text-[38px] lg:leading-[46px] font-bold tracking-tight text-ink text-balance">
              {t.howItWorks.heading}
            </h2>
            <p className="text-[16px] leading-[26px] text-body">{t.howItWorks.subheading}</p>
          </Reveal>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[44px] left-[8%] right-[8%] h-[2px] bg-soft/70"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {t.howItWorks.steps.map((step, idx) => {
                const Icon = stepIcons[idx];
                return (
                  <Reveal key={step.number} delay={idx * 0.08}>
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="h-full rounded-[18px] bg-surface border border-soft p-6 shadow-[0_6px_24px_rgba(3,4,94,0.06)] hover:bg-gradient-to-br hover:from-pale hover:via-[#E3F8FD] hover:to-surface dark:hover:from-[#183E61] dark:hover:via-[#142F4D] dark:hover:to-surface hover:shadow-[0_18px_40px_rgba(0,180,216,0.28),inset_0_0_28px_rgba(0,180,216,0.18)] hover:border-[#00B4D8] transition-all duration-200 flex flex-col gap-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-[14px] bg-pale border border-soft flex items-center justify-center">
                          <Icon className="w-5 h-5 text-brand" />
                        </div>
                        <span className="font-mono tabular-nums text-[14px] font-semibold text-brand">
                          {step.number}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-[20px] leading-[28px] font-semibold text-ink">
                          {step.title}
                        </h3>
                        <p className="text-[15px] leading-[24px] text-body">{step.description}</p>
                      </div>
                    </motion.div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                              WHY MILDSIGHT                            */}
      {/* ===================================================================== */}
      <section
        id="why"
        className="relative overflow-hidden py-16 lg:py-24 bg-page border-y border-soft/50 scroll-mt-[72px]"
      >
        <img
          src={bgWhy}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-90 dark:opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/15 dark:bg-page/70"
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal className="max-w-[700px] space-y-3">
            <h2 className="text-[28px] leading-[36px] lg:text-[38px] lg:leading-[46px] font-bold tracking-tight text-ink text-balance">
              {t.why.heading}
            </h2>
            <p className="text-[16px] leading-[26px] text-body">{t.why.subheading}</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.why.items.map((item, idx) => {
              const { Icon, chip } = whyIcons[idx % whyIcons.length];
              return (
                <Reveal key={item.title} delay={(idx % 3) * 0.08}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="h-full rounded-[18px] bg-surface border border-soft p-6 sm:p-7 shadow-[0_8px_28px_rgba(3,4,94,0.05)] hover:bg-gradient-to-br hover:from-pale hover:via-[#E3F8FD] hover:to-surface dark:hover:from-[#183E61] dark:hover:via-[#142F4D] dark:hover:to-surface hover:shadow-[0_18px_40px_rgba(0,180,216,0.28),inset_0_0_28px_rgba(0,180,216,0.18)] hover:border-[#00B4D8] transition-all duration-200 space-y-4"
                  >
                    <div
                      className={`w-12 h-12 rounded-[14px] flex items-center justify-center ${chip}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-[19px] leading-[26px] font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-[15px] leading-[24px] text-body">{item.description}</p>
                  </motion.div>
                </Reveal>
              );
            })}

            {/* Sorotan */}
            <Reveal delay={0.16} className="md:col-span-2 lg:col-span-1">
              <div className="h-full rounded-[18px] bg-gradient-to-br from-[#0077B6] to-[#03045E] p-6 sm:p-7 text-white space-y-3 shadow-[0_18px_40px_rgba(3,4,94,0.25)]">
                <h3 className="text-[20px] leading-[28px] font-semibold">
                  {t.why.highlightTitle}
                </h3>
                <p className="text-[15px] leading-[25px] text-[#CAF0F8]">{t.why.highlightBody}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/*                              FINAL CTA                                */}
      {/* ===================================================================== */}
      <section className="py-16 lg:py-20 bg-page">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-[24px] bg-gradient-to-r from-pale via-pale/70 to-soft/60 border border-soft p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-[660px] space-y-3">
                <h2 className="text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-bold tracking-tight text-ink text-balance">
                  {t.finalCta.heading}
                </h2>
                <p className="text-[16px] leading-[26px] text-body">{t.finalCta.subheading}</p>
              </div>
              <div className="shrink-0">
                <Button variant="primary" size="lg" onClick={onOpenTryIt}>
                  {t.finalCta.button}
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tombol tetap di bawah pada layar ponsel */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-surface/95 backdrop-blur-md border-t border-soft px-4 py-2.5 shadow-[0_-8px_24px_rgba(3,4,94,0.10)]">
        <Button variant="primary" size="md" fullWidth onClick={onOpenTryIt}>
          {t.nav.cta}
        </Button>
      </div>
    </main>
  );
}
