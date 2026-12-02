'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Clock } from '@phosphor-icons/react';
import { formatUzs } from '@/lib/format';
import { MOTION_DUR_FAST, MOTION_EASE_OUT_EXPO } from '@/lib/motion';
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
  const prefersReduced = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<'Все' | ServiceCategory>('Все');
  const [hoveredId, setHoveredId] = useState<string | null>(services[0]?.id ?? null);

  const filtered =
    activeCategory === 'Все'
      ? services
      : services.filter((item) => item.category === activeCategory);

  const activeService =
    filtered.find((item) => item.id === hoveredId) ?? filtered[0] ?? services[0];

  const handleBookClick = (serviceTitle: string) => {
    onSelectService(serviceTitle);
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="services"
      className="border-t border-black/10 bg-[#EFF1F4] py-20 text-[#0F1116] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-[length:var(--text-h2)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0F1116]">
            Услуги и смета в сумах
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
            Фиксируем базовую стоимость в UZS до старта работ. Выберите строку, чтобы изучить регламент и перейти к записи.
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
                onClick={() => {
                  setActiveCategory(category);
                  const first =
                    category === 'Все'
                      ? services[0]
                      : services.find((s) => s.category === category);
                  if (first) setHoveredId(first.id);
                }}
                className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'border border-black/12 bg-white text-[#374151] hover:border-black/30 hover:text-[#0F1116]'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="atlas-service-tab"
                    transition={{ type: 'spring', stiffness: 440, damping: 36 }}
                    className="absolute inset-0 rounded-lg bg-[#0F1116]"
                  />
                ) : null}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Swiss Editorial Service Index */}
          <div className="border-b border-black/12 lg:col-span-7">
            {filtered.map((service, index) => {
              const isSelected = activeService?.id === service.id;
              const rowNumber = String(index + 1).padStart(2, '0');

              return (
                <div
                  key={service.id}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                      setHoveredId(service.id);
                    }
                  }}
                  className={`border-t border-black/12 transition-colors duration-150 ${
                    isSelected ? 'bg-white' : 'hover:bg-white/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setHoveredId(service.id)}
                    className="flex w-full items-start justify-between gap-4 px-4 py-5 text-left sm:items-center sm:px-5"
                  >
                    <div className="flex min-w-0 items-start gap-4 sm:items-center">
                      <span
                        className={`font-mono text-xs tabular-nums transition-colors ${
                          isSelected ? 'font-semibold text-[#F04A1D]' : 'text-[#6B7280]'
                        }`}
                      >
                        {rowNumber}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold tracking-tight text-[#0F1116] sm:text-lg">
                            {service.title}
                          </span>
                          {service.badge ? (
                            <span className="rounded bg-[#F04A1D]/12 px-2 py-0.5 font-mono text-[11px] font-medium text-[#C83710]">
                              {service.badge}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#4B5563]">
                          <span>{service.category}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} weight="regular" aria-hidden="true" />
                            {service.duration}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-mono text-sm font-semibold text-[#0F1116] tabular-nums sm:text-base">
                        от {formatUzs(service.priceFromUzs)}
                      </div>
                    </div>
                  </button>

                  {/* Mobile inline details */}
                  {isSelected ? (
                    <div className="px-4 pb-5 pt-1 lg:hidden">
                      <p className="text-sm leading-relaxed text-[#4B5563]">
                        {service.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleBookClick(service.title)}
                        className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#F04A1D] px-4 text-sm font-semibold text-white active:scale-[0.98]"
                      >
                        <span>Выбрать и записаться</span>
                        <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Technical Preview Panel (desktop) */}
          <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
            {activeService ? (
              <div className="overflow-hidden rounded-xl border border-black/12 bg-[#090A0D] text-[#F5F6F8]">
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#12141A]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeService.imageUrl || '/images/hero-bay.png'}
                      initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0 }}
                      transition={{ duration: MOTION_DUR_FAST, ease: MOTION_EASE_OUT_EXPO }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeService.imageUrl || '/images/hero-bay.png'}
                        alt={activeService.title}
                        fill
                        className="object-cover"
                        sizes="42vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090A0D]/70 via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#9CA3AF]">
                      {activeService.category}
                    </span>
                    <span className="font-mono text-xs text-[#D1D5DB]">
                      {activeService.duration}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                    {activeService.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                    {activeService.summary}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div>
                      <div className="text-xs text-[#9CA3AF]">Базовая стоимость</div>
                      <div className="mt-0.5 font-mono text-xl font-semibold text-white tabular-nums">
                        от {formatUzs(activeService.priceFromUzs)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookClick(activeService.title)}
                      className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#F04A1D] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98]"
                    >
                      <span>Записаться на сервис</span>
                      <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
