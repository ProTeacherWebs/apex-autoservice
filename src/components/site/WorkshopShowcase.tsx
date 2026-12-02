'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { MOTION_DUR_BASE, MOTION_EASE_OUT_EXPO } from '@/lib/motion';

const ZONES = [
  {
    id: 'diag',
    label: 'Пост диагностики',
    image: '/images/diagnostics.png',
    alt: 'Пост компьютерной диагностики и осциллографии двигателя',
  },
  {
    id: 'brakes',
    label: 'Тормоза и подвеска',
    image: '/images/brakes-suspension.png',
    alt: 'Обслуживание тормозной системы и подвески',
  },
  {
    id: 'detailing',
    label: 'Бокс детейлинга',
    image: '/images/detailing-bay.png',
    alt: 'Закрытый бокс детейлинга и выдачи автомобилей',
  },
];

export function WorkshopShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-atlas-gallery]',
        { clipPath: 'inset(4% 0% 4% 0% round 12px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 12px)',
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="workshop"
      ref={sectionRef}
      className="border-t border-black/10 bg-[#EFF1F4] py-20 text-[#0F1116] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[length:var(--text-h2)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0F1116]">
            Оснащение и рабочие зоны цеха
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
            Восемь подъёмников, стенд осциллографии, динамометрический инструмент и отдельный закрытый бокс для детейлинга.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Зоны автосервиса">
          {ZONES.map((zone, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={zone.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[#0F1116] bg-[#0F1116] text-white'
                    : 'border-black/12 bg-white text-[#374151] hover:border-black/30 hover:text-[#0F1116]'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        <div
          data-atlas-gallery
          className="mt-8 flex flex-col gap-4 lg:h-[460px] lg:flex-row"
        >
          {ZONES.map((zone, idx) => {
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={zone.id}
                type="button"
                layout
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    setActiveIndex(idx);
                  }
                }}
                transition={{ duration: MOTION_DUR_BASE, ease: MOTION_EASE_OUT_EXPO }}
                aria-label={zone.label}
                className={`group relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#090A0D] text-left transition-colors lg:aspect-auto lg:h-full ${
                  isActive
                    ? 'border-[#F04A1D] lg:flex-[2.6]'
                    : 'border-black/15 lg:flex-[1]'
                }`}
              >
                <Image
                  src={zone.image}
                  alt={zone.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isActive ? 'bg-transparent' : 'bg-[#090A0D]/35'
                  }`}
                />
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
