import type { ServiceItem } from '../types/domain';
import { formatCurrency, getCategoryLabel } from '../lib/format';
import { ServiceImage } from './ServiceImage';

interface ServiceCardProps {
  service: ServiceItem;
  onBook: (service: ServiceItem) => void;
}

export function ServiceCard({ service, onBook }: ServiceCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E5E7EB] bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECEFF2]">
        <ServiceImage
          src={service.imageUrl}
          alt={service.name}
          category={service.category}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
          <span className="font-medium text-[#0F4C3A]">{getCategoryLabel(service.category)}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{service.location}</span>
        </div>

        <h3 className="mt-2 text-lg font-semibold leading-snug text-[#111827]">
          {service.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#475569]">
          {service.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
          <span>{service.capacityLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{service.rating.toFixed(1)} rating</span>
          {service.amenities.slice(0, 1).map((amenity) => (
            <span key={amenity} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true">·</span>
              <span>{amenity}</span>
            </span>
          ))}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-4 border-t border-[#F1F5F9] pt-4">
            <div>
              <span className="tabular-nums font-mono text-base font-medium text-[#111827]">
                {formatCurrency(service.price)}
              </span>
              <span className="ml-1 text-xs text-[#64748B]">/ {service.priceUnit}</span>
            </div>

            <button
              type="button"
              onClick={() => onBook(service)}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0A3729] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] focus-visible:ring-offset-2"
            >
              Book now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
