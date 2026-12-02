'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProcessStep } from '@/lib/types';

interface ProcessTimelineProps {
  steps: ProcessStep[];
}

export function ProcessTimeline({ steps }: ProcessTimelineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('[data-process-line]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });

      gsap.from('[data-process-card]', {
        opacity: 0,
        y: 18,
        stagger: 0.1,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [steps]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="bg-[#0C0E12] py-16 text-[#F3F4F6] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="mb-3 font-mono text-xs font-medium tracking-[0.14em] text-[#9CA3AF] uppercase">
            Прозрачный регламент
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Как проходит обслуживание
          </h2>
        </div>

        <div className="relative mt-12">
          <div className="hidden h-px w-full bg-white/10 lg:block" aria-hidden="true">
            <div data-process-line className="h-full w-full bg-[#E84A27]" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:pt-8">
            {steps.map((step) => (
              <div
                key={step.id}
                data-process-card
                className="rounded-xl border border-white/10 bg-[#14171E] p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-[#E84A27] tabular-nums">
                    {step.stepNumber}
                  </span>
                  <span className="font-mono text-xs text-[#9CA3AF]">{step.duration}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D1D5DB]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
