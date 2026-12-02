'use client';

import { useState } from 'react';
import type { SiteContent } from '@/lib/types';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { BrandMarquee } from './BrandMarquee';
import { MetricsTelemetryStrip } from './MetricsTelemetryStrip';
import { ServicesBento } from './ServicesBento';
import { ProcessTimeline } from './ProcessTimeline';
import { WorkshopShowcase } from './WorkshopShowcase';
import { ReviewsSection } from './ReviewsSection';
import { BookingAndContacts } from './BookingAndContacts';
import { Footer } from './Footer';

interface HomePageClientProps {
  initialContent: SiteContent;
}

export function HomePageClient({ initialContent }: HomePageClientProps) {
  const [selectedService, setSelectedService] = useState<string>(
    initialContent.services[0]?.title ?? ''
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#060709]">
      <Navbar brand={initialContent.brand} />
      <main className="flex-1">
        <HeroSection hero={initialContent.hero} brand={initialContent.brand} />
        <BrandMarquee />
        <MetricsTelemetryStrip stats={initialContent.stats} />
        <ServicesBento
          services={initialContent.services}
          onSelectService={setSelectedService}
        />
        <ProcessTimeline steps={initialContent.processSteps} />
        <WorkshopShowcase />
        <ReviewsSection reviews={initialContent.reviews} />
        <BookingAndContacts
          brand={initialContent.brand}
          services={initialContent.services}
          selectedService={selectedService}
          onSelectService={setSelectedService}
        />
      </main>
      <Footer brand={initialContent.brand} />
    </div>
  );
}
