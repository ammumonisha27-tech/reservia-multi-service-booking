import { useState } from 'react';
import { Building2, Hotel, Scissors } from 'lucide-react';
import type { ServiceCategory } from '../types/domain';
import { sanitizeDisplayImageUrl } from '../lib/format';

interface ServiceImageProps {
  src: string;
  alt: string;
  category: ServiceCategory;
  className?: string;
}

export function ServiceImage({ src, alt, category, className = '' }: ServiceImageProps) {
  const [failed, setFailed] = useState(false);
  const safeUrl = sanitizeDisplayImageUrl(src);

  if (!safeUrl || failed) {
    const Icon = category === 'barber' ? Scissors : category === 'hotel' ? Hotel : Building2;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEFF2] via-[#E5E9EC] to-[#DCE3E0] text-[#0F4C3A]/70 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="h-8 w-8 stroke-[1.5]" />
        <span className="mt-2 max-w-[80%] truncate text-xs font-medium text-[#475569]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
