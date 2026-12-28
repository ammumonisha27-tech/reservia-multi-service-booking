import type {
  AdminStats,
  AdminStatus,
  AuthResponse,
  BookingItem,
  BookingPayload,
  BookingStatus,
  ServiceCategory,
  ServiceItem,
  ServicePayload,
  UserPublic,
} from '../types/domain';

const KEYS = {
  services: 'reservia_preview_services_v1',
  bookings: 'reservia_preview_bookings_v1',
  users: 'reservia_preview_users_v1',
};

interface LocalUser extends UserPublic {
  passwordHash: string;
}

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

// Active session stays purely in JS memory.
let activeLocalUser: UserPublic | null = null;

function readList<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...fallback];
  } catch {
    return [...fallback];
  }
}

function writeList<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

async function digestPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const buffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function randomId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

function toPublic(u: LocalUser): UserPublic {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt,
  };
}

function makeRef(category: ServiceCategory): string {
  const prefix = category === 'barber' ? 'BRB' : category === 'hotel' ? 'HTL' : 'HLL';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RSV-${prefix}-${num}`;
}

function calcNights(startIso: string, endIso?: string): number {
  if (!endIso) return 1;
  const start = new Date(`${startIso}T00:00:00Z`).getTime();
  const end = new Date(`${endIso}T00:00:00Z`).getTime();
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff >= 1 ? diff : 1;
}

export const localFallbackApi = {
  getAdminStatus(): AdminStatus {
    const users = readList<LocalUser>(KEYS.users, []);
    return {
      hasAdmin: users.some((u) => u.role === 'admin'),
      envAdminConfigured: false,
    };
  },

  async setupAdmin(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    const users = readList<LocalUser>(KEYS.users, []);
    if (users.some((u) => u.role === 'admin')) {
      throw new Error('An administrator account has already been set up.');
    }
    const email = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists.');
    }
    const salt = randomId('s');
    const newUser: LocalUser = {
      id: randomId('usr'),
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      role: 'admin',
      createdAt: new Date().toISOString(),
      passwordHash: `${salt}:${await digestPassword(payload.password, salt)}`,
    };
    users.push(newUser);
    writeList(KEYS.users, users);
    activeLocalUser = toPublic(newUser);
    return { token: `local-${newUser.id}`, user: activeLocalUser };
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    const users = readList<LocalUser>(KEYS.users, []);
    const email = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists.');
    }
    const salt = randomId('s');
    const newUser: LocalUser = {
      id: randomId('usr'),
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      role: 'customer',
      createdAt: new Date().toISOString(),
      passwordHash: `${salt}:${await digestPassword(payload.password, salt)}`,
    };
    users.push(newUser);
    writeList(KEYS.users, users);
    activeLocalUser = toPublic(newUser);
    return { token: `local-${newUser.id}`, user: activeLocalUser };
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const users = readList<LocalUser>(KEYS.users, []);
    const email = payload.email.trim().toLowerCase();
    const user = users.find((u) => u.email === email);
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    const [salt, expected] = user.passwordHash.split(':');
    const computed = await digestPassword(payload.password, salt || '');
    if (computed !== expected) {
      throw new Error('Invalid email or password.');
    }
    activeLocalUser = toPublic(user);
    return { token: `local-${user.id}`, user: activeLocalUser };
  },

  getMe(): UserPublic {
    if (!activeLocalUser) {
      throw new Error('Authentication required. Please sign in.');
    }
    return activeLocalUser;
  },

  listServices(params?: {
    category?: ServiceCategory | 'all';
    q?: string;
    includeUnavailable?: boolean;
  }): { services: ServiceItem[] } {
    let list = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    if (!params?.includeUnavailable) {
      list = list.filter((s) => s.isAvailable);
    }
    if (params?.category && params.category !== 'all') {
      list = list.filter((s) => s.category === params.category);
    }
    if (params?.q?.trim()) {
      const q = params.q.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return { services: list };
  },

  createService(payload: ServicePayload): { service: ServiceItem } {
    if (!activeLocalUser || activeLocalUser.role !== 'admin') {
      throw new Error('Administrator access required.');
    }
    const services = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    const now = new Date().toISOString();
    const created: ServiceItem = {
      id: randomId('srv'),
      ...payload,
      rating: 4.8,
      createdAt: now,
      updatedAt: now,
    };
    services.unshift(created);
    writeList(KEYS.services, services);
    return { service: created };
  },

  updateService(id: string, payload: Partial<ServicePayload>): { service: ServiceItem } {
    if (!activeLocalUser || activeLocalUser.role !== 'admin') {
      throw new Error('Administrator access required.');
    }
    const services = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    const idx = services.findIndex((s) => s.id === id);
    if (idx === -1) {
      throw new Error('Service not found.');
    }
    const updated: ServiceItem = {
      ...services[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    services[idx] = updated;
    writeList(KEYS.services, services);
    return { service: updated };
  },

  deleteService(id: string): { deleted: boolean } {
    if (!activeLocalUser || activeLocalUser.role !== 'admin') {
      throw new Error('Administrator access required.');
    }
    const services = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    writeList(
      KEYS.services,
      services.filter((s) => s.id !== id)
    );
    return { deleted: true };
  },

  listBookings(scope?: 'mine' | 'all'): { bookings: BookingItem[] } {
    if (!activeLocalUser) {
      throw new Error('Authentication required. Please sign in.');
    }
    const bookings = readList<BookingItem>(KEYS.bookings, []);
    if (activeLocalUser.role === 'admin' && scope !== 'mine') {
      return { bookings };
    }
    return { bookings: bookings.filter((b) => b.userId === activeLocalUser?.id) };
  },

  createBooking(payload: BookingPayload): { booking: BookingItem } {
    if (!activeLocalUser) {
      throw new Error('Authentication required. Please sign in.');
    }
    const services = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    const service = services.find((s) => s.id === payload.serviceId);
    if (!service || !service.isAvailable) {
      throw new Error('The selected service is currently unavailable.');
    }
    const totalPrice =
      service.category === 'hotel'
        ? service.price * calcNights(payload.bookingDate, payload.endDate)
        : service.category === 'barber'
        ? service.price * Math.min(payload.guests, 10)
        : service.price;

    const now = new Date().toISOString();
    const created: BookingItem = {
      id: randomId('bkg'),
      referenceCode: makeRef(service.category),
      serviceId: service.id,
      serviceName: service.name,
      serviceCategory: service.category,
      serviceLocation: service.location,
      userId: activeLocalUser.id,
      customerName: activeLocalUser.name,
      customerEmail: activeLocalUser.email,
      customerPhone: payload.customerPhone,
      bookingDate: payload.bookingDate,
      endDate: payload.endDate,
      timeSlot: payload.timeSlot,
      guests: payload.guests,
      totalPrice,
      notes: payload.notes || '',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    const bookings = readList<BookingItem>(KEYS.bookings, []);
    bookings.unshift(created);
    writeList(KEYS.bookings, bookings);
    return { booking: created };
  },

  updateBookingStatus(id: string, status: BookingStatus): { booking: BookingItem } {
    if (!activeLocalUser) {
      throw new Error('Authentication required. Please sign in.');
    }
    const bookings = readList<BookingItem>(KEYS.bookings, []);
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      throw new Error('Booking not found.');
    }
    const existing = bookings[idx];
    const isAdmin = activeLocalUser.role === 'admin';
    const isOwner = existing.userId === activeLocalUser.id;
    if (!isAdmin && (!isOwner || status !== 'cancelled')) {
      throw new Error('You do not have permission to update this booking.');
    }
    const updated: BookingItem = {
      ...existing,
      status,
      updatedAt: new Date().toISOString(),
    };
    bookings[idx] = updated;
    writeList(KEYS.bookings, bookings);
    return { booking: updated };
  },

  deleteBooking(id: string): { deleted: boolean } {
    if (!activeLocalUser || activeLocalUser.role !== 'admin') {
      throw new Error('Administrator access required.');
    }
    const bookings = readList<BookingItem>(KEYS.bookings, []);
    writeList(
      KEYS.bookings,
      bookings.filter((b) => b.id !== id)
    );
    return { deleted: true };
  },

  getAdminStats(): AdminStats {
    const services = readList<ServiceItem>(KEYS.services, SEED_SERVICES);
    const bookings = readList<BookingItem>(KEYS.bookings, []);
    const users = readList<LocalUser>(KEYS.users, []);
    return {
      totalServices: services.length,
      activeServices: services.filter((s) => s.isAvailable).length,
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === 'pending').length,
      confirmedBookings: bookings.filter((b) => b.status === 'confirmed').length,
      cancelledBookings: bookings.filter((b) => b.status === 'cancelled').length,
      totalRevenue: bookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + b.totalPrice, 0),
      totalUsers: users.length,
      categoryBreakdown: {
        barber: services.filter((s) => s.category === 'barber').length,
        hotel: services.filter((s) => s.category === 'hotel').length,
        hall: services.filter((s) => s.category === 'hall').length,
      },
    };
  },
};
