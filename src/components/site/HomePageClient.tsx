'use client';

import { useState } from 'react';
import type { SiteContent } from '@/lib/types';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { BrandMarquee } from './BrandMarquee';
import { ServicesBento } from './ServicesBento';
import { MetricsTelemetryStrip } from './MetricsTelemetryStrip';
import { ProcessTimeline } from './ProcessTimeline';
import { WorkshopShowcase } from './WorkshopShowcase';
import { ReviewsSection } from './ReviewsSection';
import { BookingAndContacts } from './BookingAndContacts';
import { Footer } from './Footer';
import { FloatingAssistant } from '@/components/assistant/FloatingAssistant';

interface HomePageClientProps {
  initialContent: SiteContent;
}

export function HomePageClient({ initialContent }: HomePageClientProps) {
  const [selectedService, setSelectedService] = useState<string>(
    initialContent.services[0]?.title ?? ''
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#090A0D]">
      <Navbar brand={initialContent.brand} />
      <main className="flex-1">
        <HeroSection hero={initialContent.hero} brand={initialContent.brand} />
        <BrandMarquee />
        <ServicesBento
          services={initialContent.services}
          onSelectService={setSelectedService}
        />
        <MetricsTelemetryStrip stats={initialContent.stats} />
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
      <FloatingAssistant brandName={initialContent.brand.name} />
    </div>
  );
}
