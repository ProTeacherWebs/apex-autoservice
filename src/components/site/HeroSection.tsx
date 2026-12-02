'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Pause, Play } from '@phosphor-icons/react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MaskReveal } from '@/components/ui/MaskReveal';
import { MOTION_DUR_BASE, MOTION_EASE_OUT_EXPO } from '@/lib/motion';
import type { BrandInfo, HeroContent } from '@/lib/types';

interface HeroSectionProps {
  hero: HeroContent;
  brand: BrandInfo;
}

export function HeroSection({ hero, brand }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const totalBays = Math.max(1, Math.min(brand.totalBays, 12));
  const freeBays = Math.max(0, Math.min(brand.freeBays, totalBays));

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <section className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#090A0D] pt-24 pb-8 text-[#F5F6F8] sm:pt-28 sm:pb-10">
      {/* Full-bleed background video rendered with Remotion + FFmpeg */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {prefersReduced ? (
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: 'url(/videos/hero-poster.jpg)' }}
          />
        ) : (
          <video
            ref={videoRef}
            src="/videos/hero-bg.mp4"
            poster="/videos/hero-poster.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover object-center opacity-75"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0D]/95 via-[#090A0D]/72 to-[#090A0D]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-transparent to-[#090A0D]/60" />
        <div className="bg-tech-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_75%_65%_at_30%_45%,black_15%,transparent_100%)]" />
      </div>

      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 px-5 py-8 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {hero.eyebrow ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DUR_BASE, ease: MOTION_EASE_OUT_EXPO }}
              className="mb-6 inline-flex items-center gap-3 border-l-2 border-[#F04A1D] pl-3"
            >
              <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#D1D5DB] uppercase">
                {hero.eyebrow}
              </span>
            </motion.div>
          ) : null}

          <MaskReveal
            as="h1"
            text={hero.headline}
            className="text-[length:var(--text-hero)] font-semibold leading-[1.02] tracking-[-0.035em] text-white"
          />

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_DUR_BASE,
              delay: 0.24,
              ease: MOTION_EASE_OUT_EXPO,
            }}
            className="mt-6 max-w-[52ch] text-base leading-relaxed text-[#D1D5DB] sm:text-lg"
          >
            {hero.subtext}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_DUR_BASE,
              delay: 0.34,
              ease: MOTION_EASE_OUT_EXPO,
            }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              href="#booking"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-[#F04A1D] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98]"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight size={17} weight="regular" aria-hidden="true" />
            </MagneticButton>
            <a
              href="#services"
              className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/20 bg-[#090A0D]/75 px-6 text-sm font-medium text-white backdrop-blur-sm transition-[border-color,background-color,transform] duration-150 hover:border-white/40 hover:bg-[#12141A] active:scale-[0.98]"
            >
              {hero.secondaryCta}
            </a>
          </motion.div>
        </div>
      </div>

      {/* Bottom Swiss Instrument Bay Telemetry Bar */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="border-t border-white/15 bg-[#090A0D]/80 pt-4 backdrop-blur-md">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-white">
                  Свободно {freeBays} из {totalBays} постов
                </span>
              </div>
              <span className="text-xs text-[#9CA3AF]">{brand.workingHours}</span>
              <span className="hidden font-mono text-xs text-[#D1D5DB] tabular-nums sm:inline">
                {brand.phone}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {Array.from({ length: totalBays }).map((_, index) => {
                  const isFree = index < freeBays;
                  return (
                    <div
                      key={index}
                      className={`flex items-center justify-center gap-1.5 rounded border px-2.5 py-1.5 font-mono text-[11px] tabular-nums ${
                        isFree
                          ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                          : 'border-white/10 bg-[#12141A]/80 text-[#6B7280]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isFree ? 'bg-emerald-400' : 'bg-[#4B5563]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>0{index + 1}</span>
                    </div>
                  );
                })}
              </div>

              {!prefersReduced ? (
                <button
                  type="button"
                  onClick={toggleVideo}
                  aria-label={isPaused ? 'Воспроизвести фоновое видео' : 'Поставить видео на паузу'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-white/15 bg-[#12141A] text-[#E5E7EB] transition-colors hover:border-white/35 hover:text-white"
                >
                  {isPaused ? (
                    <Play size={14} weight="fill" aria-hidden="true" />
                  ) : (
                    <Pause size={14} weight="fill" aria-hidden="true" />
                  )}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
