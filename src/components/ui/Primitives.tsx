import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Globe,
  Info,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import type { DRGradeIndex, Language } from '../../i18n/translations';
import logoMildSight from '../../assets/images/logo-mildsight.png';

export type Theme = 'light' | 'dark';

/* -------------------------------------------------------------------------- */
/*                         Warna status (hijau ke merah)                       */
/* -------------------------------------------------------------------------- */

export const GRADE_STYLES: Record<
  DRGradeIndex,
  {
    badge: string;
    text: string;
    bar: string;
    card: string;
    dot: string;
    solid: string;
    accent: string;
  }
> = {
  0: {
    badge:
      'bg-emerald-100 text-emerald-800 border border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/60',
    text: 'text-emerald-700 dark:text-emerald-300',
    bar: 'bg-emerald-500',
    card: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-400/40',
    dot: 'bg-emerald-500',
    solid: 'bg-emerald-600 text-white',
    accent: 'border-l-emerald-500',
  },
  1: {
    badge:
      'bg-yellow-100 text-yellow-800 border border-yellow-500 dark:bg-yellow-500/20 dark:text-yellow-200 dark:border-yellow-400/60',
    text: 'text-yellow-700 dark:text-yellow-300',
    bar: 'bg-yellow-500',
    card: 'bg-yellow-50 border-yellow-300 dark:bg-yellow-500/10 dark:border-yellow-400/40',
    dot: 'bg-yellow-500',
    solid: 'bg-yellow-400 text-yellow-950',
    accent: 'border-l-yellow-500',
  },
  2: {
    badge:
      'bg-orange-100 text-orange-800 border border-orange-500 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-400/60',
    text: 'text-orange-700 dark:text-orange-300',
    bar: 'bg-orange-500',
    card: 'bg-orange-50 border-orange-300 dark:bg-orange-500/10 dark:border-orange-400/40',
    dot: 'bg-orange-500',
    solid: 'bg-orange-500 text-white',
    accent: 'border-l-orange-500',
  },
  3: {
    badge:
      'bg-red-100 text-red-800 border border-red-500 dark:bg-red-500/20 dark:text-red-200 dark:border-red-400/60',
    text: 'text-red-700 dark:text-red-300',
    bar: 'bg-red-500',
    card: 'bg-red-50 border-red-300 dark:bg-red-500/10 dark:border-red-400/40',
    dot: 'bg-red-500',
    solid: 'bg-red-600 text-white',
    accent: 'border-l-red-500',
  },
  4: {
    badge: 'bg-red-700 text-white border border-red-800 dark:bg-red-600 dark:border-red-400',
    text: 'text-red-800 dark:text-red-300',
    bar: 'bg-red-700',
    card: 'bg-red-100 border-red-500 dark:bg-red-600/20 dark:border-red-400/60',
    dot: 'bg-red-700',
    solid: 'bg-red-800 text-white',
    accent: 'border-l-red-700',
  },
};

/* -------------------------------------------------------------------------- */
/*                                  LogoMark                                  */
/* -------------------------------------------------------------------------- */

export function LogoMark({
  inverted = false,
  className = 'h-10 w-auto',
}: {
  inverted?: boolean;
  className?: string;
}) {
  // Logo berwarna biru tua, jadi diberi alas terang pada latar gelap agar tetap terbaca
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-[10px] ${
        inverted ? 'bg-white p-1' : 'dark:bg-white dark:p-1'
      }`}
      aria-hidden="true"
    >
      <img src={logoMildSight} alt="" className={`object-contain ${className}`} />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Button                                   */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark-surface' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B4D8] cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]';

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-[14px] leading-[20px] min-h-[40px]',
    md: 'px-5 py-2.5 text-[15px] leading-[22px] min-h-[44px]',
    lg: 'px-6 py-3.5 text-[16px] leading-[24px] min-h-[48px]',
  };

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[#0077B6] text-white hover:bg-[#005f92] shadow-[0_6px_20px_rgba(0,119,182,0.28)] hover:shadow-[0_10px_26px_rgba(0,119,182,0.38)]',
    success:
      'bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_6px_20px_rgba(5,150,105,0.28)] hover:shadow-[0_10px_26px_rgba(5,150,105,0.38)]',
    secondary:
      'bg-soft/45 text-ink border border-soft hover:bg-soft/75',
    ghost: 'bg-transparent text-ink hover:bg-pale/70',
    'dark-surface':
      'bg-[#CAF0F8] text-[#03045E] hover:bg-white shadow-[0_6px_20px_rgba(3,4,94,0.25)]',
  };

  const disabledClasses =
    'bg-pale/60 text-body/70 border border-soft/60 cursor-not-allowed shadow-none pointer-events-none';

  return (
    <button
      disabled={disabled}
      className={`${base} ${sizes[size]} ${disabled ? disabledClasses : variants[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                               LanguageToggle                               */
/* -------------------------------------------------------------------------- */

export function LanguageToggle({
  language,
  onChange,
  surface = 'light',
}: {
  language: Language;
  onChange: (lang: Language) => void;
  surface?: 'light' | 'dark';
}) {
  const isDark = surface === 'dark';

  const option = (code: Language, label: string) => (
    <button
      type="button"
      onClick={() => onChange(code)}
      aria-pressed={language === code}
      className={`px-2.5 py-1 text-[13px] leading-[18px] font-semibold rounded-[8px] transition-colors whitespace-nowrap cursor-pointer min-h-[32px] ${
        language === code
          ? 'bg-[#0077B6] text-white shadow-xs'
          : isDark
            ? 'text-[#CAF0F8] hover:text-white'
            : 'text-ink hover:text-brand'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center gap-1 rounded-[12px] p-1 shrink-0 ${
        isDark ? 'bg-white/10 border border-white/15' : 'bg-pale/65 border border-soft/80'
      }`}
    >
      <span
        className={`pl-2 pr-1 flex items-center ${isDark ? 'text-[#90E0EF]' : 'text-brand'}`}
        aria-hidden="true"
      >
        <Globe className="w-4 h-4" />
      </span>
      {option('en', 'EN')}
      {option('id', 'ID')}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ThemeToggle                                */
/* -------------------------------------------------------------------------- */

export function ThemeToggle({
  theme,
  onToggle,
  labelToDark,
  labelToLight,
  surface = 'light',
}: {
  theme: Theme;
  onToggle: () => void;
  labelToDark: string;
  labelToLight: string;
  surface?: 'light' | 'dark';
}) {
  const isDarkTheme = theme === 'dark';
  const onDarkSurface = surface === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDarkTheme ? labelToLight : labelToDark}
      title={isDarkTheme ? labelToLight : labelToDark}
      className={`relative w-11 h-11 rounded-[12px] inline-flex items-center justify-center overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B4D8] ${
        onDarkSurface
          ? 'bg-white/10 border border-white/15 text-[#FDE68A] hover:bg-white/20'
          : 'bg-pale/70 border border-soft/80 text-ink hover:bg-soft/60'
      }`}
    >
      <Sun
        className={`absolute w-5 h-5 transition-all duration-300 ${
          isDarkTheme ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100 text-amber-500'
        }`}
      />
      <Moon
        className={`absolute w-5 h-5 transition-all duration-300 ${
          isDarkTheme ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
        }`}
      />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ClassBadge                                 */
/* -------------------------------------------------------------------------- */

export function ClassBadge({
  grade,
  label,
  size = 'lg',
}: {
  grade: DRGradeIndex;
  label: string;
  size?: 'sm' | 'lg';
}) {
  const iconClass = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  const icons: Record<DRGradeIndex, React.ReactNode> = {
    0: <CheckCircle2 className={iconClass} />,
    1: <Eye className={iconClass} />,
    2: <Info className={iconClass} />,
    3: <AlertTriangle className={iconClass} />,
    4: <ShieldAlert className={iconClass} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-2 font-bold rounded-[12px] whitespace-nowrap ${
        size === 'lg' ? 'px-4 py-2 text-[18px] leading-[24px]' : 'px-3 py-1 text-[13px] leading-[18px]'
      } ${GRADE_STYLES[grade].badge}`}
    >
      {icons[grade]}
      <span>{label}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                               ConfidenceBar                                */
/* -------------------------------------------------------------------------- */

export function ConfidenceBar({
  label,
  value,
  isPrimary = false,
  grade,
}: {
  label: string;
  value: number; // 0..1
  isPrimary?: boolean;
  grade: DRGradeIndex;
}) {
  const pct = Math.round(value * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
        <span
          className={`truncate inline-flex items-center gap-2 ${
            isPrimary ? 'font-semibold text-ink' : 'font-medium text-body'
          }`}
        >
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${GRADE_STYLES[grade].dot}`} />
          {label}
        </span>
        <span
          className={`font-mono tabular-nums shrink-0 ${
            isPrimary ? 'font-semibold text-ink' : 'text-body'
          }`}
        >
          {pct}%
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-pale overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${GRADE_STYLES[grade].bar} ${
            isPrimary ? '' : 'opacity-60'
          }`}
          style={{ width: `${Math.max(pct, pct > 0 ? 2 : 0)}%` }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              DisclaimerBanner                              */
/* -------------------------------------------------------------------------- */

export function DisclaimerBanner({
  text,
  label,
  surface = 'light',
}: {
  text: string;
  label?: string;
  surface?: 'light' | 'dark';
}) {
  const isDark = surface === 'dark';

  return (
    <div
      role="note"
      className={`rounded-[16px] px-4 py-3.5 sm:px-5 flex items-start gap-3 ${
        isDark
          ? 'bg-white/8 border border-white/15 text-[#CAF0F8]'
          : 'bg-pale/70 border border-soft text-ink'
      }`}
    >
      <Info
        className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? 'text-[#90E0EF]' : 'text-brand'}`}
        aria-hidden="true"
      />
      <p className="text-[13px] leading-[20px] sm:text-[14px] sm:leading-[22px]">
        {label ? <strong className="font-semibold mr-1.5">{label}:</strong> : null}
        <span className={isDark ? 'text-white/90' : 'text-ink'}>{text}</span>
      </p>
    </div>
  );
}
