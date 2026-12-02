'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import { BlurText } from '@/components/ui/BlurText';
import type { BrandInfo, HeroContent } from '@/lib/types';

interface HeroSectionProps {
  hero: HeroContent;
  brand: BrandInfo;
}

export function HeroSection({ hero, brand }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const imageWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (imageWrapRef.current) {
        gsap.to(imageWrapRef.current, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: imageWrapRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const totalBays = Math.max(1, Math.min(brand.totalBays, 12));
  const freeBays = Math.max(0, Math.min(brand.freeBays, totalBays));

  return (
    <section className="relative overflow-hidden bg-[#060709] pt-28 pb-10 text-[#F3F4F6] sm:pt-32 sm:pb-14">
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_30%,transparent_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            {hero.eyebrow ? (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#0D1016] px-3.5 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#D1D5DB] uppercase">
                  {hero.eyebrow}
                </span>
              </motion.div>
            ) : null}

            <BlurText
              as="h1"
              text={hero.headline}
              className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.05]"
            />

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-[50ch] text-base leading-relaxed text-[#9CA3AF] sm:text-lg"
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
                className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-white/[0.12] bg-[#0D1016] px-6 text-sm font-medium text-[#E5E7EB] transition-[border-color,background-color,transform] duration-150 hover:border-white/25 hover:bg-[#141923] active:scale-[0.98]"
              >
                {hero.secondaryCta}
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0D1016] p-2">
              <div
                ref={imageWrapRef}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#060709]"
              >
                <Image
                  src={hero.imageUrl}
                  alt={hero.headline}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060709]/65 via-transparent to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 rounded-2xl border border-white/[0.08] bg-[#0D1016]/90 p-4 sm:px-6 sm:py-5"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-medium text-[#D1D5DB]">
                Телеметрия постов
              </span>
              <span className="text-xs text-[#9CA3AF]">
                Свободно {freeBays} из {totalBays} подъёмников · {brand.workingHours}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {Array.from({ length: totalBays }).map((_, index) => {
                const isFree = index < freeBays;
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] tabular-nums ${
                      isFree
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-white/[0.07] bg-[#060709] text-[#6B7280]'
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}
