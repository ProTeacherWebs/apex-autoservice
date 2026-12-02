'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import type { StatItem } from '@/lib/types';

interface MetricsTelemetryStripProps {
  stats: StatItem[];
}

export function MetricsTelemetryStrip({ stats }: MetricsTelemetryStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const counters = gsap.utils.toArray<HTMLElement>('[data-counter-target]');
      counters.forEach((el) => {
        const target = Number(el.dataset.counterTarget ?? '0');
        const state = { val: 0 };

        gsap.to(state, {
          val: target,
          duration: 1.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(state.val).toString();
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [stats]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#060709] py-10 text-[#F3F4F6] sm:py-14"
      aria-label="Ключевые показатели сервиса"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {stats.map((stat) => (
          <SpotlightCard key={stat.id} className="p-6">
            <div className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
              <span data-counter-target={stat.value}>{stat.value}</span>
              <span className="text-[#FF4D24]">{stat.suffix}</span>
            </div>
            <p className="mt-2.5 text-sm font-medium text-[#E5E7EB]">{stat.label}</p>
            <p className="mt-1 text-xs text-[#9CA3AF]">{stat.detail}</p>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
