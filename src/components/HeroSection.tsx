import { ArrowRight } from 'lucide-react';
import type { ServiceCategory, ServiceItem } from '../types/domain';
import { ServiceImage } from './ServiceImage';

interface HeroSectionProps {
  services: ServiceItem[];
  onExplore: (category: ServiceCategory | 'all') => void;
  onOpenAdminSetup: () => void;
  showAdminSetupLink: boolean;
}

export function HeroSection({
  services,
  onExplore,
  onOpenAdminSetup,
  showAdminSetupLink,
}: HeroSectionProps) {
  const barberCount = services.filter((s) => s.category === 'barber').length;
  const hotelCount = services.filter((s) => s.category === 'hotel').length;
  const hallCount = services.filter((s) => s.category === 'hall').length;

  return (
    <section className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-sm font-medium text-[#0F4C3A]">
              Unified reservations across Chennai, Bengaluru &amp; Madurai
            </p>
            <h1
              className="mt-4 font-display text-[#111827] font-semibold tracking-tight leading-[1.08]"
              style={{
                fontSize: 'clamp(2.35rem, 3.8vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Book trusted grooming, stays, and celebration halls in one place.
            </h1>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#475569]">
              Browse live listings from barber studios, boutique hotels, and wedding halls. Check
              real-time slot options, confirm your reservation, and manage every booking from one
              account.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  onExplore('all');
                  const target = document.getElementById('catalog');
                  target?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#0F4C3A] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0A3729] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] focus-visible:ring-offset-2"
              >
                Explore services
                <ArrowRight className="h-4 w-4" />
              </button>
              {showAdminSetupLink && (
                <button
                  type="button"
                  onClick={onOpenAdminSetup}
                  className="cursor-pointer whitespace-nowrap shrink-0 border-b border-[#CBD5E1] pb-0.5 text-sm font-medium text-[#334155] transition-colors hover:border-[#111827] hover:text-[#111827]"
                >
                  Set up admin account
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-72 w-full overflow-hidden rounded-lg bg-[#ECEFF2] sm:h-96 lg:h-full lg:min-h-[420px]">
              <ServiceImage
                src="/src/assets/images/hero_showcase_venue_1798431619050.jpg"
                alt="Sunlit luxury hotel lobby and event atrium"
                category="hall"
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column category strip below the hero split */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#E5E7EB] pt-8 md:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              onExplore('all');
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="cursor-pointer text-left transition-colors hover:text-[#0F4C3A]"
          >
            <div className="tabular-nums font-mono text-2xl font-medium text-[#111827]">
              {services.length}
            </div>
            <div className="mt-1 text-sm text-[#64748B]">Active listings</div>
          </button>

          <button
            type="button"
            onClick={() => {
              onExplore('barber');
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="cursor-pointer text-left transition-colors hover:text-[#0F4C3A]"
          >
            <div className="tabular-nums font-mono text-2xl font-medium text-[#111827]">
              {barberCount}
            </div>
            <div className="mt-1 text-sm text-[#64748B]">Barber studios</div>
          </button>

          <button
            type="button"
            onClick={() => {
              onExplore('hotel');
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="cursor-pointer text-left transition-colors hover:text-[#0F4C3A]"
          >
            <div className="tabular-nums font-mono text-2xl font-medium text-[#111827]">
              {hotelCount}
            </div>
            <div className="mt-1 text-sm text-[#64748B]">Hotels &amp; resorts</div>
          </button>

          <button
            type="button"
            onClick={() => {
              onExplore('hall');
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="cursor-pointer text-left transition-colors hover:text-[#0F4C3A]"
          >
            <div className="tabular-nums font-mono text-2xl font-medium text-[#111827]">
              {hallCount}
            </div>
            <div className="mt-1 text-sm text-[#64748B]">Function halls</div>
          </button>
        </div>
      </div>
    </section>
  );
}
