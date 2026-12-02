'use client';

const BRANDS = [
  'BYD',
  'ZEEKR',
  'LI AUTO',
  'BMW',
  'MERCEDES-BENZ',
  'AUDI',
  'PORSCHE',
  'TOYOTA',
  'LEXUS',
  'CHEVROLET',
  'KIA',
  'HYUNDAI',
];

export function BrandMarquee() {
  return (
    <section
      aria-label="Обслуживаемые марки автомобилей"
      className="marquee-group relative overflow-hidden border-y border-white/[0.07] bg-[#080A0E] py-5"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] overflow-hidden">
          <div className="marquee-track items-center gap-10">
            {[...BRANDS, ...BRANDS].map((brand, index) => (
              <div key={`${brand}-${index}`} className="flex items-center gap-10">
                <span className="font-mono text-xs font-medium tracking-[0.2em] text-[#9CA3AF] transition-colors hover:text-white sm:text-sm">
                  {brand}
                </span>
                <span className="h-1 w-1 rounded-full bg-[#F04A1D]/70" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
