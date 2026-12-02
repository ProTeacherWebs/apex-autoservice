'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Pause, Play } from '@phosphor-icons/react';
import { BlurText } from '@/components/ui/BlurText';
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
    <section className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#060709] pt-28 pb-10 text-[#F3F4F6] sm:pt-32 sm:pb-12">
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
            className="h-full w-full object-cover object-center opacity-70"
          />
        )}

        {/* Calm left-heavy scrim for text legibility + subtle architectural grid */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060709]/95 via-[#060709]/75 to-[#060709]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060709] via-transparent to-[#060709]/65" />
        <div className="bg-tech-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_30%_40%,black_20%,transparent_100%)]" />
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 py-6 sm:px-8">
        <div className="max-w-2xl">
          {hero.eyebrow ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-[#0D1016]/85 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#E5E7EB] uppercase">
                {hero.eyebrow}
              </span>
            </motion.div>
          ) : null}

          <BlurText
            as="h1"
            text={hero.headline}
            className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[62px] lg:leading-[1.04]"
          />

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-[52ch] text-base leading-relaxed text-[#D1D5DB] sm:text-lg"
          >
            {hero.subtext}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#booking"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#FF4D24] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#E03E19] active:scale-[0.98]"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight size={17} weight="regular" aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-white/[0.18] bg-[#0D1016]/80 px-6 text-sm font-medium text-white backdrop-blur-sm transition-[border-color,background-color,transform] duration-150 hover:border-white/35 hover:bg-[#141923] active:scale-[0.98]"
            >
              {hero.secondaryCta}
            </a>
          </motion.div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.1] bg-[#0B0D12]/85 p-4 backdrop-blur-md sm:px-6 sm:py-4"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-medium text-[#E5E7EB]">
                Телеметрия постов
              </span>
              <span className="text-xs text-[#9CA3AF]">
                Свободно {freeBays} из {totalBays} подъёмников · {brand.workingHours}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {Array.from({ length: totalBays }).map((_, index) => {
                  const isFree = index < freeBays;
                  return (
                    <div
                      key={index}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] tabular-nums ${
                        isFree
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-white/[0.08] bg-[#060709]/90 text-[#6B7280]'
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
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.12] bg-[#060709]/80 text-[#D1D5DB] transition-colors hover:border-white/30 hover:text-white"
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
        </motion.div>
      </div>
    </section>
  );
}
