'use client';

import { Star } from '@phosphor-icons/react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import type { ReviewItem } from '@/lib/types';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section id="reviews" className="bg-[#060709] py-16 text-[#F3F4F6] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Отзывы владельцев из Ташкента
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
            Обратная связь клиентов после завершения работ и выдачи автомобиля.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {reviews.map((review) => (
            <SpotlightCard key={review.id} className="p-6">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className="flex items-center gap-1 text-[#FF4D24]"
                      aria-label={`Оценка ${review.rating} из 5`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} size={15} weight="fill" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="font-mono text-xs text-[#9CA3AF]">{review.date}</span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#D1D5DB]">
                    {review.text}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                  <div>
                    <div className="text-sm font-semibold text-white">{review.author}</div>
                    <div className="text-xs text-[#9CA3AF]">{review.car}</div>
                  </div>
                  <span className="rounded-lg border border-white/[0.08] bg-[#060709] px-2.5 py-1 text-xs text-[#D1D5DB]">
                    {review.serviceDone}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
