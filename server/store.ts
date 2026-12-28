import fs from 'fs';
import path from 'path';
import type {
  BookingItem,
  ServiceItem,
  UserPublic,
  UserRole,
} from '../src/types/domain.ts';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  services: ServiceItem[];
  bookings: BookingItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'reservia.json');

const SEED_NOW = '2026-12-01T09:00:00.000Z';

const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'srv-barber-1',
    category: 'barber',
    name: 'The Brass Razor Studio',
    location: 'Anna Nagar, Chennai',
    description:
      'Precision scissor cuts, hot towel straight-razor shaves, and botanical beard conditioning in a quiet limestone grooming suite.',
    price: 650,
    priceUnit: 'session',
    capacityLabel: '45 min',
    rating: 4.9,
    imageUrl: '/src/assets/images/barber_classic_lounge_1798431618589.jpg',
    amenities: ['Hot Towel Shave', 'Head Massage', 'Organic Oils', 'Private Chair'],
    timeSlots: ['09:30 AM', '11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM', '07:00 PM'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-barber-2',
    category: 'barber',
    name: 'Atelier Grooming Lounge',
    location: 'Nungambakkam, Chennai',
    description:
      'Executive fade cuts, scalp detox rituals, and groom-party prep packages led by senior barbers using Japanese steel shears.',
    price: 950,
    priceUnit: 'session',
    capacityLabel: '60 min',
    rating: 4.8,
    imageUrl: '/src/assets/images/barber_royal_grooming_1798431620498.jpg',
    amenities: ['Scalp Detox', 'Espresso Bar', 'Beard Sculpting', 'Groom Packages'],
    timeSlots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-barber-3',
    category: 'barber',
    name: 'Bespoke Trim & Shave Club',
    location: 'Indiranagar, Bengaluru',
    description:
      'Unrushed classic grooming covering skin fades, traditional wet shaves, and charcoal facial refreshes for daily or event wear.',
    price: 780,
    priceUnit: 'session',
    capacityLabel: '50 min',
    rating: 4.7,
    imageUrl: '/src/assets/images/barber_classic_lounge_1798431618589.jpg',
    amenities: ['Charcoal Facial', 'Wet Shave', 'Hair Wash', 'Walk-In Priority'],
    timeSlots: ['09:00 AM', '10:30 AM', '12:30 PM', '03:00 PM', '05:00 PM', '07:30 PM'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hotel-1',
    category: 'hotel',
    name: 'The Parkside Executive Suite',
    location: 'Guindy, Chennai',
    description:
      'Corner skyline suite featuring smoked oak paneling, king linen bedding, rain shower bath, and complimentary breakfast service.',
    price: 6800,
    priceUnit: 'night',
    capacityLabel: 'Up to 3 guests',
    rating: 4.9,
    imageUrl: '/src/assets/images/hotel_grand_suite_1798431620379.jpg',
    amenities: ['Breakfast Included', 'High-Speed Wi-Fi', 'Airport Transfer', 'Late Check-out'],
    timeSlots: ['12:00 PM Check-in', '02:00 PM Check-in', '04:00 PM Check-in'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hotel-2',
    category: 'hotel',
    name: 'Cypress Courtyard Resort',
    location: 'East Coast Road, Mahabalipuram',
    description:
      'Tranquil garden-facing boutique hotel built around a slate lap pool, shaded stone terraces, and coastal dining pavilions.',
    price: 9400,
    priceUnit: 'night',
    capacityLabel: 'Up to 4 guests',
    rating: 4.8,
    imageUrl: '/src/assets/images/hotel_garden_resort_1798431622352.jpg',
    amenities: ['Pool Access', 'Private Terrace', 'Coastal Dining', 'Spa Credit'],
    timeSlots: ['01:00 PM Check-in', '02:00 PM Check-in', '03:00 PM Check-in'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hotel-3',
    category: 'hotel',
    name: 'The Meridian Atrium Hotel',
    location: 'RS Puram, Coimbatore',
    description:
      'Quiet business and family residence offering sunlit double rooms, work desks, room dining, and direct access to city transit.',
    price: 5200,
    priceUnit: 'night',
    capacityLabel: 'Up to 2 guests',
    rating: 4.7,
    imageUrl: '/src/assets/images/hero_showcase_venue_1798431619050.jpg',
    amenities: ['Executive Desk', 'Gym Access', 'Valet Parking', '24h Room Service'],
    timeSlots: ['11:00 AM Check-in', '02:00 PM Check-in', '06:00 PM Check-in'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hall-1',
    category: 'hall',
    name: 'The Grand Coffered Ballroom',
    location: 'T. Nagar, Chennai',
    description:
      'Column-free wedding and gala hall with 22-foot ceilings, integrated stage lighting, dining foyer, and bridal dressing suites.',
    price: 85000,
    priceUnit: 'day',
    capacityLabel: 'Up to 650 guests',
    rating: 4.9,
    imageUrl: '/src/assets/images/hall_grand_ballroom_1798431620656.jpg',
    amenities: ['Stage & Sound', 'Bridal Suites', 'Valet for 150 Cars', 'Catering Kitchen'],
    timeSlots: ['Full Day (06:00 AM - 10:00 PM)', 'Morning Slot', 'Evening Reception'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hall-2',
    category: 'hall',
    name: 'Travertine Atrium Pavilion',
    location: 'Adyar, Chennai',
    description:
      'Glass-walled event hall suited for intimate engagements, milestone dinners, and corporate product launches with courtyard spillover.',
    price: 48000,
    priceUnit: 'day',
    capacityLabel: 'Up to 250 guests',
    rating: 4.8,
    imageUrl: '/src/assets/images/hero_showcase_venue_1798431619050.jpg',
    amenities: ['Natural Daylight', 'AV Projector', 'Outdoor Lawn', 'Flexible Seating'],
    timeSlots: ['Full Day', 'Half Day Morning', 'Evening Gala'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
  {
    id: 'srv-hall-3',
    category: 'hall',
    name: 'Limestone Garden Lawn & Hall',
    location: 'Race Course, Madurai',
    description:
      'Paired indoor air-conditioned banquet hall and open landscaped pool lawn for multi-day wedding ceremonies and receptions.',
    price: 62000,
    priceUnit: 'day',
    capacityLabel: 'Up to 450 guests',
    rating: 4.8,
    imageUrl: '/src/assets/images/hotel_garden_resort_1798431622352.jpg',
    amenities: ['Indoor + Lawn', 'Backup Generator', 'Guest Rooms Nearby', 'Decor Support'],
    timeSlots: ['Full Day', 'Muhurtham Morning', 'Reception Night'],
    isAvailable: true,
    createdAt: SEED_NOW,
    updatedAt: SEED_NOW,
  },
];

function ensureDatabaseFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      users: [],
      services: SEED_SERVICES,
      bookings: [],
    };
    writeDatabaseAtomic(initial);
  }
}

export function readDatabase(): DatabaseSchema {
  ensureDatabaseFile();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      services: Array.isArray(parsed.services) ? parsed.services : SEED_SERVICES,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch (error) {
    console.error('Failed to read local store, returning empty defaults', error);
    return {
      users: [],
      services: SEED_SERVICES,
      bookings: [],
    };
  }
}

export function writeDatabaseAtomic(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function toPublicUser(user: StoredUser): UserPublic {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}
