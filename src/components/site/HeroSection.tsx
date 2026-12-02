'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import type { BrandInfo, HeroContent } from '@/lib/types';

interface HeroSectionProps {
  hero: HeroContent;
  brand: BrandInfo;
}

export function HeroSection({ hero, brand }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative overflow-hidden bg-[#0C0E12] text-[#F3F4F6]">
      <div className="mx-auto grid min-h-[calc(100dvh-68px)] max-w-7xl grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-14">
        <div className="lg:col-span-6">
          {hero.eyebrow ? (
            <motion.p
              {...fadeUp(0)}
              className="mb-4 font-mono text-xs font-medium tracking-[0.14em] text-[#9CA3AF] uppercase"
            >
              {hero.eyebrow}
            </motion.p>
          ) : null}

          <motion.h1
            {...fadeUp(0.08)}
            className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.06]"
          >
            {hero.headline}
          </motion.h1>

          <motion.p
            {...fadeUp(0.16)}
            className="mt-5 max-w-[52ch] text-base leading-relaxed text-[#D1D5DB] sm:text-lg"
          >
            {hero.subtext}
          </motion.p>

          <motion.div
            {...fadeUp(0.24)}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <a
              href="#booking"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#E84A27] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#CF3E1E] active:scale-[0.98]"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/15 bg-[#14171E] px-6 text-sm font-medium text-[#F3F4F6] transition-[border-color,background-color,transform] duration-150 hover:border-white/30 hover:bg-[#1C2029] active:scale-[0.98]"
            >
              {hero.secondaryCta}
            </a>
          </motion.div>
        </div>

        <motion.div
          {...(prefersReduced
            ? {}
            : {
                initial: { opacity: 0, scale: 0.98 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] as const },
              })}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl border border-white/10 bg-[#14171E]">
            <Image
              src={hero.imageUrl}
              alt={hero.headline}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0E12]/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0C0E12]/90 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="text-xs font-medium text-[#E5E7EB]">
                  Свободно {brand.freeBays} из {brand.totalBays} постов
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#D1D5DB]">
                {brand.phone}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
