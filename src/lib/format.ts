import type { BookingStatus, ServiceCategory } from '../types/domain';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function getCategoryLabel(category: ServiceCategory): string {
  switch (category) {
    case 'barber':
      return 'Barber Shop';
    case 'hotel':
      return 'Hotel';
    case 'hall':
      return 'Function Hall';
  }
}

export function getStatusStyles(status: BookingStatus): {
  label: string;
  textClass: string;
} {
  switch (status) {
    case 'confirmed':
      return { label: 'Confirmed', textClass: 'text-[#166534]' };
    case 'completed':
      return { label: 'Completed', textClass: 'text-[#0F4C3A]' };
    case 'cancelled':
      return { label: 'Cancelled', textClass: 'text-[#991B1B]' };
    default:
      return { label: 'Pending confirmation', textClass: 'text-[#92400E]' };
  }
}

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIsoDate(baseIso: string, days: number): string {
  const date = new Date(`${baseIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function sanitizeDisplayImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export const IMAGE_PRESETS = [
  {
    label: 'Barber Studio — Classic',
    category: 'barber' as ServiceCategory,
    url: '/src/assets/images/barber_classic_lounge_1798431618589.jpg',
  },
  {
    label: 'Barber Lounge — Minimal',
    category: 'barber' as ServiceCategory,
    url: '/src/assets/images/barber_royal_grooming_1798431620498.jpg',
  },
  {
    label: 'Hotel Suite — Skyline',
    category: 'hotel' as ServiceCategory,
    url: '/src/assets/images/hotel_grand_suite_1798431620379.jpg',
  },
  {
    label: 'Hotel Resort — Courtyard Pool',
    category: 'hotel' as ServiceCategory,
    url: '/src/assets/images/hotel_garden_resort_1798431622352.jpg',
  },
  {
    label: 'Function Hall — Ballroom',
    category: 'hall' as ServiceCategory,
    url: '/src/assets/images/hall_grand_ballroom_1798431620656.jpg',
  },
  {
    label: 'Atrium Pavilion — Daylight',
    category: 'hall' as ServiceCategory,
    url: '/src/assets/images/hero_showcase_venue_1798431619050.jpg',
  },
];
