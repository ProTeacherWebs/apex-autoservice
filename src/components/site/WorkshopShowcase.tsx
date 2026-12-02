'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';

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

  return (
    <section id="workshop" className="bg-[#0B0E14] py-16 text-[#F3F4F6] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Оснащение и рабочие зоны цеха
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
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
                className={`relative rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-white/25 bg-[#141923] text-white'
                    : 'border-white/[0.08] bg-[#080A0F] text-[#9CA3AF] hover:border-white/20 hover:text-white'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:h-[440px] lg:flex-row">
          {ZONES.map((zone, idx) => {
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={zone.id}
                type="button"
                layout
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                aria-label={zone.label}
                className={`group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border bg-[#060709] text-left transition-colors lg:aspect-auto lg:h-full ${
                  isActive
                    ? 'border-[#FF4D24]/50 lg:flex-[2.6]'
                    : 'border-white/[0.08] lg:flex-[1]'
                }`}
              >
                <Image
                  src={zone.image}
                  alt={zone.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-[#060709]/40 via-transparent to-transparent opacity-100'
                      : 'bg-[#060709]/45 opacity-100'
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
