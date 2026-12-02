'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
          duration: 1.0,
          ease: 'power3.out',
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
      className="border-y border-black/12 bg-white text-[#0F1116]"
      aria-label="Ключевые показатели сервиса"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-black/12 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {stats.map((stat, idx) => (
          <div key={stat.id} className="px-5 py-9 sm:px-8 lg:py-12">
            <div className="font-mono text-xs text-[#6B7280] tabular-nums">
              0{idx + 1}
            </div>
            <div className="mt-3 font-mono text-3xl font-semibold tracking-tight text-[#0F1116] tabular-nums sm:text-5xl">
              <span data-counter-target={stat.value}>{stat.value}</span>
              <span className="text-[#F04A1D]">{stat.suffix}</span>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0F1116]">{stat.label}</p>
            <p className="mt-1 text-xs text-[#4B5563]">{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
