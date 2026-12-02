'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import type { ProcessStep } from '@/lib/types';

interface ProcessTimelineProps {
  steps: ProcessStep[];
}

export function ProcessTimeline({ steps }: ProcessTimelineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section
      id="process"
      className="border-y border-white/[0.07] bg-[#060709] py-16 text-[#F3F4F6] sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="mb-3 font-mono text-xs font-medium tracking-[0.14em] text-[#FF4D24] uppercase">
              Прозрачный регламент
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Как проходит обслуживание
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
              Каждый этап фиксируется в системе: от осмотра кузова и фотоотчёта с подъёмника до гарантийного заказ-наряда.
            </p>
          </div>
        </div>

        <div ref={containerRef} className="relative pl-7 lg:col-span-8 lg:pl-10">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2 top-2 w-px bg-white/[0.1]"
          >
            <motion.div
              className="h-full w-full origin-top bg-[#FF4D24]"
              style={{ scaleY: prefersReduced ? 1 : scaleY }}
            />
          </div>

          <div className="space-y-5">
            {steps.map((step) => (
              <div key={step.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-7 h-3 w-3 rounded-full border-2 border-[#FF4D24] bg-[#060709] lg:-left-[37px]"
                />
                <SpotlightCard className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-semibold text-[#FF4D24] tabular-nums">
                      Этап {step.stepNumber}
                    </span>
                    <span className="rounded-md border border-white/[0.08] bg-[#060709] px-2.5 py-1 font-mono text-xs text-[#9CA3AF]">
                      {step.duration}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                    {step.description}
                  </p>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
