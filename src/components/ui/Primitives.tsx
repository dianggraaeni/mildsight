import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Globe,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { DRGradeIndex, Language } from '../../i18n/translations';

/* -------------------------------------------------------------------------- */
/*                                  LogoMark                                  */
/* -------------------------------------------------------------------------- */

export function LogoMark({
  inverted = false,
  className = 'w-8 h-8',
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="36"
        height="36"
        rx="10"
        fill={inverted ? '#0077B6' : '#03045E'}
      />
      <circle
        cx="18"
        cy="18"
        r="10.5"
        stroke={inverted ? '#CAF0F8' : '#90E0EF'}
        strokeWidth="1.75"
      />
      <circle
        cx="18"
        cy="18"
        r="6"
        stroke="#00B4D8"
        strokeWidth="1.75"
        strokeDasharray="3 2.5"
      />
      <circle cx="18" cy="18" r="2.6" fill="#FFFFFF" />
      <circle cx="23.5" cy="13.5" r="1.5" fill="#00B4D8" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Button                                   */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark-surface';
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
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077B6] cursor-pointer';

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-[14px] leading-[20px] min-h-[40px]',
    md: 'px-5 py-2.5 text-[15px] leading-[22px] min-h-[44px]',
    lg: 'px-6 py-3.5 text-[16px] leading-[24px] min-h-[48px]',
  };

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[#0077B6] text-white hover:bg-[#03045E] active:scale-[0.99] shadow-[0_6px_20px_rgba(0,119,182,0.22)]',
    secondary:
      'bg-[#90E0EF]/45 text-[#03045E] border border-[#90E0EF] hover:bg-[#90E0EF]/75 active:scale-[0.99]',
    ghost:
      'bg-transparent text-[#03045E] hover:bg-[#CAF0F8]/70 active:scale-[0.99]',
    'dark-surface':
      'bg-[#CAF0F8] text-[#03045E] hover:bg-white active:scale-[0.99] shadow-[0_6px_20px_rgba(3,4,94,0.25)]',
  };

  const disabledClasses =
    'bg-[#CAF0F8]/60 text-[#4A5568]/70 border border-[#90E0EF]/60 cursor-not-allowed shadow-none pointer-events-none';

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

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center gap-1 rounded-[12px] p-1 shrink-0 ${
        isDark
          ? 'bg-white/10 border border-white/15'
          : 'bg-[#CAF0F8]/65 border border-[#90E0EF]/80'
      }`}
    >
      <span
        className={`pl-2 pr-1 flex items-center ${isDark ? 'text-[#90E0EF]' : 'text-[#0077B6]'}`}
        aria-hidden="true"
      >
        <Globe className="w-4 h-4" />
      </span>
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={language === 'en'}
        className={`px-2.5 py-1 text-[13px] leading-[18px] font-semibold rounded-[8px] transition-colors whitespace-nowrap cursor-pointer min-h-[32px] ${
          language === 'en'
            ? 'bg-[#0077B6] text-white shadow-xs'
            : isDark
              ? 'text-[#CAF0F8] hover:text-white'
              : 'text-[#03045E] hover:text-[#0077B6]'
        }`}
      >
        EN
      </button>
      <span
        aria-hidden="true"
        className={`text-[12px] select-none ${isDark ? 'text-white/30' : 'text-[#03045E]/25'}`}
      >
        |
      </span>
      <button
        type="button"
        onClick={() => onChange('id')}
        aria-pressed={language === 'id'}
        className={`px-2.5 py-1 text-[13px] leading-[18px] font-semibold rounded-[8px] transition-colors whitespace-nowrap cursor-pointer min-h-[32px] ${
          language === 'id'
            ? 'bg-[#0077B6] text-white shadow-xs'
            : isDark
              ? 'text-[#CAF0F8] hover:text-white'
              : 'text-[#03045E] hover:text-[#0077B6]'
        }`}
      >
        ID
      </button>
    </div>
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
  // 5-level clinical color mapping respecting accessibility & restrained warm warning tones ONLY for Severe/Proliferative
  const styles: Record<DRGradeIndex, { container: string; icon: React.ReactNode }> = {
    0: {
      container: 'bg-[#CAF0F8] text-[#03045E] border border-[#90E0EF]',
      icon: <CheckCircle2 className={size === 'lg' ? 'w-5 h-5 text-[#0077B6]' : 'w-4 h-4 text-[#0077B6]'} />,
    },
    1: {
      container: 'bg-[#90E0EF]/75 text-[#03045E] border border-[#00B4D8]',
      icon: <Eye className={size === 'lg' ? 'w-5 h-5 text-[#03045E]' : 'w-4 h-4 text-[#03045E]'} />,
    },
    2: {
      container: 'bg-[#0077B6] text-white border border-[#0077B6]',
      icon: <Info className={size === 'lg' ? 'w-5 h-5 text-[#CAF0F8]' : 'w-4 h-4 text-[#CAF0F8]'} />,
    },
    3: {
      container: 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]',
      icon: <AlertTriangle className={size === 'lg' ? 'w-5 h-5 text-[#B45309]' : 'w-4 h-4 text-[#B45309]'} />,
    },
    4: {
      container: 'bg-[#FEE2E2] text-[#991B1B] border border-[#EF4444]',
      icon: <ShieldAlert className={size === 'lg' ? 'w-5 h-5 text-[#B91C1C]' : 'w-4 h-4 text-[#B91C1C]'} />,
    },
  };

  const s = styles[grade];

  return (
    <span
      className={`inline-flex items-center gap-2 font-bold rounded-[12px] whitespace-nowrap ${
        size === 'lg' ? 'px-4 py-2 text-[18px] leading-[24px]' : 'px-3 py-1 text-[13px] leading-[18px]'
      } ${s.container}`}
    >
      {s.icon}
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
  const fillClass =
    isPrimary && grade === 4
      ? 'bg-[#DC2626]'
      : isPrimary && grade === 3
        ? 'bg-[#D97706]'
        : isPrimary
          ? 'bg-[#0077B6]'
          : 'bg-[#00B4D8]/75';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
        <span
          className={`truncate ${
            isPrimary ? 'font-semibold text-[#03045E]' : 'font-medium text-[#4A5568]'
          }`}
        >
          {label}
        </span>
        <span
          className={`font-mono tabular-nums shrink-0 ${
            isPrimary ? 'font-semibold text-[#03045E]' : 'text-[#4A5568]'
          }`}
        >
          {pct}%
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-[#CAF0F8] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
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
          : 'bg-[#CAF0F8]/70 border border-[#90E0EF] text-[#03045E]'
      }`}
    >
      <Info
        className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? 'text-[#90E0EF]' : 'text-[#0077B6]'}`}
        aria-hidden="true"
      />
      <p className="text-[13px] leading-[20px] sm:text-[14px] sm:leading-[22px]">
        {label ? <strong className="font-semibold mr-1.5">{label}:</strong> : null}
        <span className={isDark ? 'text-white/90' : 'text-[#03045E]'}>{text}</span>
      </p>
    </div>
  );
}
