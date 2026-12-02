'use client';

import { motion } from 'motion/react';
import { Star } from '@phosphor-icons/react';
import type { ReviewItem } from '@/lib/types';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section id="reviews" className="bg-[#14171E] py-16 text-[#F3F4F6] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Отзывы владельцев из Ташкента
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#D1D5DB]">
            Обратная связь клиентов после завершения работ и выдачи автомобиля.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {reviews.map((review) => (
            <motion.article
              key={review.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0C0E12] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1 text-[#E84A27]" aria-label={`Оценка ${review.rating} из 5`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} size={16} weight="fill" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="font-mono text-xs text-[#9CA3AF]">{review.date}</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#E5E7EB]">
                  {review.text}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div>
                  <div className="text-sm font-semibold text-white">{review.author}</div>
                  <div className="text-xs text-[#9CA3AF]">{review.car}</div>
                </div>
                <span className="rounded-md border border-white/10 bg-[#14171E] px-2.5 py-1 text-xs text-[#D1D5DB]">
                  {review.serviceDone}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
