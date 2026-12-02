'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowUpRight, Clock } from '@phosphor-icons/react';
import { formatUzs } from '@/lib/format';
import type { ServiceCategory, ServiceItem } from '@/lib/types';

interface ServicesBentoProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

const CATEGORIES: Array<'Все' | ServiceCategory> = [
  'Все',
  'Диагностика',
  'Двигатель и ТО',
  'Подвеска и тормоза',
  'Детейлинг',
];

export function ServicesBento({ services, onSelectService }: ServicesBentoProps) {
  const [activeCategory, setActiveCategory] = useState<'Все' | ServiceCategory>('Все');

  const filtered =
    activeCategory === 'Все'
      ? services
      : services.filter((item) => item.category === activeCategory);

  const handleBookClick = (serviceTitle: string) => {
    onSelectService(serviceTitle);
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="services" className="bg-[#F3F4F6] py-16 text-[#0F1218] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#0F1218] sm:text-4xl">
            Услуги и стоимость в сумах
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            Фиксируем базовую цену до начала работ. Нажмите на услугу, чтобы сразу подставить её в заявку.
          </p>
        </div>

        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Категории услуг"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'border border-black/10 bg-white text-[#374151] hover:border-black/25 hover:text-[#0F1218]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="service-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#0F1218]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service, index) => {
            const isWide = Boolean(service.featured && filtered.length >= 4 && index === 0);
            const hasPhoto = Boolean(service.imageUrl);
            const isDarkTile = !hasPhoto && index % 2 === 1;

            return (
              <motion.article
                key={service.id}
                layout
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={`group flex flex-col justify-between overflow-hidden rounded-xl border transition-colors ${
                  isWide ? 'md:col-span-2' : ''
                } ${
                  hasPhoto || isDarkTile
                    ? 'border-white/10 bg-[#14171E] text-[#F3F4F6]'
                    : 'border-black/10 bg-white text-[#0F1218]'
                }`}
              >
                {hasPhoto && service.imageUrl ? (
                  <div className="relative h-48 w-full overflow-hidden bg-[#0C0E12]">
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14171E] via-[#14171E]/25 to-transparent" />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`text-xs font-medium ${
                          hasPhoto || isDarkTile ? 'text-[#9CA3AF]' : 'text-[#4B5563]'
                        }`}
                      >
                        {service.category}
                      </span>
                      {service.badge ? (
                        <span className="rounded-md bg-[#E84A27] px-2.5 py-1 text-xs font-semibold text-white">
                          {service.badge}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-3 text-xl font-semibold tracking-tight">
                      {service.title}
                    </h3>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
                        hasPhoto || isDarkTile ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
                      }`}
                    >
                      {service.summary}
                    </p>
                  </div>

                  <div
                    className={`mt-6 flex items-end justify-between gap-4 border-t pt-4 ${
                      hasPhoto || isDarkTile ? 'border-white/10' : 'border-black/10'
                    }`}
                  >
                    <div>
                      <div className="font-mono text-lg font-semibold tabular-nums">
                        от {formatUzs(service.priceFromUzs)}
                      </div>
                      <div
                        className={`mt-1 flex items-center gap-1.5 text-xs ${
                          hasPhoto || isDarkTile ? 'text-[#9CA3AF]' : 'text-[#4B5563]'
                        }`}
                      >
                        <Clock size={14} weight="regular" aria-hidden="true" />
                        <span>{service.duration}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookClick(service.title)}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98] ${
                        hasPhoto || isDarkTile
                          ? 'bg-white text-[#0F1218] hover:bg-[#E5E7EB]'
                          : 'bg-[#0F1218] text-white hover:bg-[#1F2937]'
                      }`}
                    >
                      <span>Выбрать</span>
                      <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
