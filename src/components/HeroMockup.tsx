import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { TranslationContent } from '../i18n/translations';
import heroPhoto from '../assets/images/hero_preprocessed.jpg';
import heroHighlight from '../assets/images/hero_gradcam.png';

interface HeroMockupProps {
  t: TranslationContent;
}

/**
 * Galeri gambar interaktif untuk beranda.
 * Transisi otomatis antara foto asli dan tampilan sorotan setiap beberapa detik,
 * dan juga bisa diklik langsung untuk berganti.
 */
export function HeroMockup({ t }: HeroMockupProps) {
  const [index, setIndex] = useState(0);
  const slides = t.hero.slides;
  const slide = slides[index];

  // Transisi otomatis setiap 3,5 detik; timer di-reset setiap kali index berubah (termasuk saat diklik)
  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [index, slides.length]);

  const px = useMotionValue(0); // -0.5 .. 0.5
  const py = useMotionValue(0);
  const spring = { stiffness: 140, damping: 16, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), spring);
  const glowX = useSpring(useTransform(px, [-0.5, 0.5], [-26, 26]), spring);
  const glowY = useSpring(useTransform(py, [-0.5, 0.5], [-26, 26]), spring);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const reset = () => {
    px.set(0);
    py.set(0);
  };

  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <div className="relative w-full max-w-[520px] mx-auto lg:ml-auto lg:mr-0 [perspective:1100px]">
      {/* Cahaya lembut di belakang gambar, ikut bergeser */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX, y: glowY }}
        className="absolute -inset-6 rounded-[36px] bg-gradient-to-tr from-[#00B4D8]/35 via-[#90E0EF]/30 to-[#0077B6]/20 blur-2xl -z-10"
      />

      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={reset}
        onPointerCancel={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileTap={{ scale: 0.98 }}
        className="animate-floaty"
      >
        <button
          type="button"
          onClick={next}
          aria-label={t.hero.slideHint}
          className="group relative block w-full aspect-square rounded-[28px] overflow-hidden bg-[#03045E] border border-soft shadow-[0_30px_70px_rgba(3,4,94,0.28)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00B4D8]"
        >
          <img
            src={heroPhoto}
            alt={slides[0].alt}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-105"
          />

          <AnimatePresence>
            {index === 1 && (
              <motion.img
                key="highlight"
                src={heroHighlight}
                alt={slide.alt}
                draggable={false}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 0.85, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
              />
            )}
          </AnimatePresence>

          {/* Penanda posisi (tanpa tulisan) */}
          <span
            aria-hidden="true"
            className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5"
          >
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/55'
                }`}
              />
            ))}
          </span>
        </button>
      </motion.div>
    </div>
  );
}
