import { useState } from 'react';
import { Eye, Layers } from 'lucide-react';
import type { TranslationContent } from '../i18n/translations';

// Aset statis dari keluaran model sebenarnya (Grad-CAM tahap C pada satu citra contoh); tidak memanggil backend saat halaman dibuka.
const HERO_IMAGE = '/src/assets/images/hero_preprocessed.jpg';
const HERO_GRADCAM = '/src/assets/images/hero_gradcam.png';

interface HeroMockupProps {
  t: TranslationContent;
  onTryNow: () => void;
}

export function HeroMockup({ t, onTryNow }: HeroMockupProps) {
  const [showOverlay, setShowOverlay] = useState(true);
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative w-full max-w-[540px] mx-auto lg:ml-auto lg:mr-0">
      {/* Soft ambient cyan glow behind mockup */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-[28px] bg-gradient-to-tr from-[#00B4D8]/20 via-[#90E0EF]/30 to-white/60 blur-2xl -z-10"
      />

      {/* Main Floating Product UI Mockup Card */}
      <div className="bg-white rounded-[20px] border border-[#90E0EF] shadow-[0_20px_50px_rgba(3,4,94,0.10)] p-4 sm:p-5 space-y-4">
        {/* Top Mockup Header */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12px] font-semibold bg-[#CAF0F8] text-[#03045E] hover:bg-[#90E0EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#0077B6]" />
            <span>{showOverlay ? t.hero.mockupOverlayOn : t.hero.mockupOverlayOff}</span>
          </button>
        </div>

        {/* Fundus Image Frame with Grad-CAM Overlay */}
        <div className="relative aspect-square w-full rounded-[16px] overflow-hidden bg-[#03045E] border border-[#03045E]/10">
          {!imageError ? (
            <img
              src={HERO_IMAGE}
              alt="Example retinal fundus photograph used for the interface preview"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover select-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#03045E] to-[#0077B6] text-white p-6 text-center">
              <Eye className="w-12 h-12 text-[#90E0EF]" />
            </div>
          )}

          {/* Live Grad-CAM Heatmap Canvas Overlay */}
          {showOverlay && (
            <img
              src={HERO_GRADCAM}
              alt="Grad-CAM heatmap overlay produced by the model for this example image"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-200 opacity-80"
            />
          )}

          {/* Bottom Scrim Legend inside fundus frame */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03045E]/90 via-[#03045E]/55 to-transparent px-4 py-3 flex items-center justify-between gap-2">
            <span className="text-[12px] leading-[18px] font-medium text-[#CAF0F8] truncate">
              {t.hero.mockupRegionNote}
            </span>
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="text-[11px] font-mono text-[#90E0EF]">Low</span>
              <span className="w-14 h-2 rounded-full bg-gradient-to-r from-[#0077B6] via-[#00B4D8] to-[#F59E0B]" />
              <span className="text-[11px] font-mono text-white">High</span>
            </div>
          </div>
        </div>

        {/* Ringkasan: tata letak ilustrasi, tanpa angka klaim */}
        <div className="rounded-[14px] bg-[#CAF0F8]/55 border border-[#90E0EF] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#03045E]">{t.hero.mockupConfidence}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[13px] leading-[18px]">
            <span className="text-[#4A5568] font-medium">{t.hero.mockupMildFlagLabel}</span>
            <button
              type="button"
              onClick={onTryNow}
              className="font-semibold text-[#0077B6] hover:text-[#03045E] underline underline-offset-2 cursor-pointer"
            >
              {t.hero.mockupMildFlagValue}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
