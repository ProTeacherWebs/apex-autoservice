'use client';

import { Star } from '@phosphor-icons/react';
import type { ReviewItem } from '@/lib/types';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section
      id="reviews"
      className="bg-[#090A0D] py-20 text-[#F5F6F8] sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums sm:text-6xl">
                5.0
              </span>
              <div className="flex items-center gap-1 text-[#F04A1D]" aria-label="Средняя оценка 5 из 5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} size={16} weight="fill" aria-hidden="true" />
                ))}
              </div>
            </div>
            <h2 className="mt-5 text-[length:var(--text-h2)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
              Отзывы владельцев из Ташкента
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
              Оценки клиентов после диагностики, ремонта и выдачи автомобиля с гарантией.
            </p>
          </div>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
          {reviews.map((review, index) => (
            <article key={review.id} className="py-8 first:pt-2 sm:py-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#6B7280] tabular-nums">
                    0{index + 1}
                  </span>
                  <span className="text-sm font-semibold text-white">{review.author}</span>
                  <span className="text-xs text-[#9CA3AF]">· {review.car}</span>
                </div>
                <span className="font-mono text-xs text-[#9CA3AF]">{review.date}</span>
              </div>

              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#D1D5DB]">
                {review.text}
              </p>

              <div className="mt-4">
                <span className="inline-block rounded border border-white/12 bg-[#12141A] px-2.5 py-1 font-mono text-xs text-[#D1D5DB]">
                  {review.serviceDone}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
