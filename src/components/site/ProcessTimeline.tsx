'use client';

import type { ProcessStep } from '@/lib/types';

interface ProcessTimelineProps {
  steps: ProcessStep[];
}

const STICKY_OFFSETS = ['lg:top-24', 'lg:top-28', 'lg:top-32', 'lg:top-36'];
const ELEVATION_CLASSES = ['bg-[#0E1015]', 'bg-[#11141B]', 'bg-[#141821]', 'bg-[#171C26]'];

export function ProcessTimeline({ steps }: ProcessTimelineProps) {
  return (
    <section
      id="process"
      className="bg-[#090A0D] py-20 text-[#F5F6F8] sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="mb-4 font-mono text-xs font-medium tracking-[0.14em] text-[#F04A1D] uppercase">
              Регламент · 01—04
            </p>
            <h2 className="text-[length:var(--text-h2)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
              Как проходит обслуживание
            </h2>
            <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-[#9CA3AF]">
              Последовательный технический процесс: от фиксации состояния кузова при заезде до контрольного выезда и гарантийного заказ-наряда.
            </p>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {steps.map((step, index) => {
            const topClass = STICKY_OFFSETS[index % STICKY_OFFSETS.length];
            const surfaceClass = ELEVATION_CLASSES[index % ELEVATION_CLASSES.length];
            const progressPct = Math.round(((index + 1) / Math.max(steps.length, 1)) * 100);

            return (
              <article
                key={step.id}
                className={`rounded-xl border border-white/12 p-6 shadow-[0_-12px_32px_rgba(0,0,0,0.4)] sm:p-8 lg:sticky ${topClass} ${surfaceClass}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-2xl font-semibold text-[#F04A1D] tabular-nums">
                    {step.stepNumber}
                  </span>
                  <span className="rounded border border-white/12 bg-[#090A0D] px-2.5 py-1 font-mono text-xs text-[#D1D5DB]">
                    {step.duration}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                  {step.description}
                </p>

                <div className="mt-6">
                  <div className="h-[2px] w-full overflow-hidden bg-white/10">
                    <div
                      className="h-full bg-[#F04A1D]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
