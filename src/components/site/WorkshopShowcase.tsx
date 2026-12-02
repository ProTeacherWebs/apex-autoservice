'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function WorkshopShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-showcase-img]').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.05 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="workshop"
      ref={sectionRef}
      className="bg-white py-16 text-[#0F1218] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#0F1218] sm:text-4xl">
            Оснащение и рабочие зоны цеха
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            Восемь подъёмников, стенд осциллографии, динамометрический инструмент и отдельный закрытый бокс для детейлинга.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#14171E] lg:col-span-7 lg:aspect-[16/11]">
            <Image
              src="/images/diagnostics.png"
              alt="Пост компьютерной диагностики и осциллографии двигателя"
              fill
              data-showcase-img
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#14171E] lg:aspect-[16/9]">
              <Image
                src="/images/brakes-suspension.png"
                alt="Обслуживание тормозной системы и подвески"
                fill
                data-showcase-img
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>

            <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#14171E] lg:aspect-[16/9]">
              <Image
                src="/images/detailing-bay.png"
                alt="Закрытый бокс детейлинга и выдачи автомобилей"
                fill
                data-showcase-img
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
