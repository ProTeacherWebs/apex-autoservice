'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowUpRight, Clock } from '@phosphor-icons/react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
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
    <section id="services" className="bg-[#080A0F] py-16 text-[#F3F4F6] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Услуги и стоимость в сумах
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
            Прозрачная базовая смета в UZS до старта работ. Выберите направление, чтобы подставить его в заявку.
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
                className={`relative rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[#FF4D24] text-white'
                    : 'border-white/[0.08] bg-[#0D1016] text-[#9CA3AF] hover:border-white/20 hover:text-white'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="service-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#FF4D24]"
                  />
                ) : null}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service, index) => {
            const isWide = Boolean(service.featured && filtered.length >= 4 && index === 0);
            const hasPhoto = Boolean(service.imageUrl);

            return (
              <motion.div
                key={service.id}
                layout
                className={isWide ? 'md:col-span-2' : ''}
              >
                <SpotlightCard className="h-full">
                  <div className="flex h-full flex-col justify-between">
                    {hasPhoto && service.imageUrl ? (
                      <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08] bg-[#060709]">
                        <Image
                          src={service.imageUrl}
                          alt={service.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover/spotlight:scale-[1.03]"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1016] via-[#0D1016]/25 to-transparent" />
                      </div>
                    ) : null}

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-xs text-[#9CA3AF]">
                            {service.category}
                          </span>
                          {service.badge ? (
                            <span className="rounded-lg border border-[#FF4D24]/30 bg-[#FF4D24]/15 px-2.5 py-1 text-xs font-medium text-[#FF6B4A]">
                              {service.badge}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                          {service.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#9CA3AF]">
                          {service.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/[0.08] pt-4">
                        <div>
                          <div className="font-mono text-lg font-semibold text-white tabular-nums">
                            от {formatUzs(service.priceFromUzs)}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                            <Clock size={14} weight="regular" aria-hidden="true" />
                            <span>{service.duration}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBookClick(service.title)}
                          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#141923] px-4 text-sm font-medium text-white transition-[border-color,background-color,transform] duration-150 hover:border-[#FF4D24] hover:bg-[#FF4D24] active:scale-[0.98]"
                        >
                          <span>Выбрать</span>
                          <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
