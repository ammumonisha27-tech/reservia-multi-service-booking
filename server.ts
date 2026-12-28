import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  AdminStats,
  BookingItem,
  BookingStatus,
  ServiceCategory,
  ServiceItem,
} from './src/types/domain.ts';
import {
  generateReferenceCode,
  hashPassword,
  isValidEmail,
  isValidIsoDate,
  sanitizeSafeImageUrl,
  signToken,
  timingSafeStringEqual,
  verifyPassword,
  verifyToken,
  type TokenPayload,
} from './server/security.ts';
import {
  readDatabase,
  toPublicUser,
  writeDatabaseAtomic,
  type StoredUser,
} from './server/store.ts';

interface AuthenticatedRequest extends Request {
  authUser?: TokenPayload;
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '1mb' }));

// Restrict CORS strictly to configured origins rather than wildcard on authenticated endpoints.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

const VALID_CATEGORIES = new Set<ServiceCategory>(['barber', 'hotel', 'hall']);
const VALID_STATUSES = new Set<BookingStatus>(['pending', 'confirmed', 'completed', 'cancelled']);

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const password = process.env.ADMIN_PASSWORD || '';
  if (email && password && isValidEmail(email)) {
    return { email, password };
  }
  return null;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  req.authUser = payload;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}

function calculateNights(startIso: string, endIso?: string): number {
  if (!endIso || !isValidIsoDate(endIso)) {
    return 1;
  }
  const start = new Date(`${startIso}T00:00:00Z`).getTime();
  const end = new Date(`${endIso}T00:00:00Z`).getTime();
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diffDays >= 1 ? diffDays : 1;
}

function normalizeStringList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.length > 0 && item.length <= 64)
      .slice(0, 12);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item.length <= 64)
      .slice(0, 12);
  }
  return [];
}

function defaultImageForCategory(category: ServiceCategory): string {
  if (category === 'barber') {
    return '/src/assets/images/barber_classic_lounge_1798431618589.jpg';
  }
  if (category === 'hotel') {
    return '/src/assets/images/hotel_grand_suite_1798431620379.jpg';
  }
  return '/src/assets/images/hall_grand_ballroom_1798431620656.jpg';
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Admin setup status (used for first-run admin claim form when env vars are unset)
app.get('/api/auth/admin-status', (_req, res) => {
  const db = readDatabase();
  const envAdmin = getEnvAdminCredentials();
  const hasDbAdmin = db.users.some((u) => u.role === 'admin');
  res.json({
    hasAdmin: Boolean(envAdmin) || hasDbAdmin,
    envAdminConfigured: Boolean(envAdmin),
  });
});

// One-time bootstrap route for claiming the first admin account when ADMIN_PASSWORD is not configured
app.post('/api/auth/setup-admin', (req, res) => {
  const envAdmin = getEnvAdminCredentials();
  if (envAdmin) {
    res.status(409).json({
      error: 'An administrator account is already configured via environment variables.',
    });
    return;
  }
  const db = readDatabase();
  if (db.users.some((u) => u.role === 'admin')) {
    res.status(409).json({ error: 'An administrator account has already been set up.' });
    return;
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: 'Please provide an admin name (2–80 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const newAdmin: StoredUser = {
    id: `usr-${crypto.randomUUID()}`,
    name,
    email,
    phone,
    role: 'admin',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newAdmin);
  writeDatabaseAtomic(db);

  const token = signToken(newAdmin);
  res.status(201).json({ token, user: toPublicUser(newAdmin) });
});

// Customer Registration
app.post('/api/auth/register', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const envAdmin = getEnvAdminCredentials();
  if (envAdmin && envAdmin.email === email) {
    res.status(409).json({ error: 'This email address is reserved.' });
    return;
  }

  const db = readDatabase();
  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const newUser: StoredUser = {
    id: `usr-${crypto.randomUUID()}`,
    name,
    email,
    phone: phone.slice(0, 24),
    role: 'customer',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDatabaseAtomic(db);

  const token = signToken(newUser);
  res.status(201).json({ token, user: toPublicUser(newUser) });
});

// Login (supports both registered users and optional env-configured admin override)
app.post('/api/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const envAdmin = getEnvAdminCredentials();
  if (envAdmin && timingSafeStringEqual(email, envAdmin.email)) {
    if (!timingSafeStringEqual(password, envAdmin.password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const adminUser = {
      id: 'usr-env-admin',
      name: 'Administrator',
      email: envAdmin.email,
      phone: '',
      role: 'admin' as const,
      createdAt: new Date().toISOString(),
    };
    const token = signToken(adminUser);
    res.json({ token, user: adminUser });
    return;
  }

  const db = readDatabase();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken(user);
  res.json({ token, user: toPublicUser(user) });
});

// Current authenticated user
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const payload = req.authUser!;
  if (payload.sub === 'usr-env-admin') {
    res.json({
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      phone: '',
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    return;
  }
  const db = readDatabase();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json(toPublicUser(user));
});

// List services dynamically with optional category & search filter
app.get('/api/services', (req, res) => {
  const db = readDatabase();
  const categoryParam = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const searchParam = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const includeUnavailable = req.query.includeUnavailable === 'true';

  let list = db.services.slice();
  if (!includeUnavailable) {
    list = list.filter((item) => item.isAvailable);
  }
  if (categoryParam && categoryParam !== 'all' && VALID_CATEGORIES.has(categoryParam as ServiceCategory)) {
    list = list.filter((item) => item.category === categoryParam);
  }
  if (searchParam) {
    list = list.filter(
      (item) =>
        item.name.toLowerCase().includes(searchParam) ||
        item.location.toLowerCase().includes(searchParam) ||
        item.description.toLowerCase().includes(searchParam)
    );
  }

  res.json({ services: list });
});

app.get('/api/services/:id', (req, res) => {
  const db = readDatabase();
  const service = db.services.find((item) => item.id === req.params.id);
  if (!service) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  res.json({ service });
});

// Create service (Admin only)
app.post('/api/services', requireAuth, requireAdmin, (req, res) => {
  const category = req.body?.category as ServiceCategory;
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const price = Number(req.body?.price);
  const priceUnit = typeof req.body?.priceUnit === 'string' ? req.body.priceUnit.trim() : '';
  const capacityLabel =
    typeof req.body?.capacityLabel === 'string' ? req.body.capacityLabel.trim() : '';
  const rawImageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl : '';
  const safeImage = sanitizeSafeImageUrl(rawImageUrl) || defaultImageForCategory(category);
  const amenities = normalizeStringList(req.body?.amenities);
  const timeSlots = normalizeStringList(req.body?.timeSlots);
  const isAvailable = req.body?.isAvailable !== false;

  if (!VALID_CATEGORIES.has(category)) {
    res.status(400).json({ error: 'Category must be barber, hotel, or hall.' });
    return;
  }
  if (name.length < 3 || name.length > 100) {
    res.status(400).json({ error: 'Service name must be 3–100 characters.' });
    return;
  }
  if (location.length < 2 || location.length > 100) {
    res.status(400).json({ error: 'Location must be 2–100 characters.' });
    return;
  }
  if (!Number.isFinite(price) || price <= 0 || price > 5000000) {
    res.status(400).json({ error: 'Please enter a valid positive price.' });
    return;
  }

  const now = new Date().toISOString();
  const newService: ServiceItem = {
    id: `srv-${crypto.randomUUID()}`,
    category,
    name,
    location,
    description: description.slice(0, 600),
    price: Math.round(price),
    priceUnit: priceUnit || (category === 'barber' ? 'session' : category === 'hotel' ? 'night' : 'day'),
    capacityLabel:
      capacityLabel || (category === 'barber' ? '45 min' : category === 'hotel' ? 'Up to 2 guests' : 'Up to 200 guests'),
    rating: 4.8,
    imageUrl: safeImage,
    amenities: amenities.length > 0 ? amenities : ['Verified Listing', 'Instant Request'],
    timeSlots:
      timeSlots.length > 0
        ? timeSlots
        : category === 'barber'
        ? ['10:00 AM', '12:00 PM', '03:00 PM', '05:30 PM']
        : category === 'hotel'
        ? ['12:00 PM Check-in', '02:00 PM Check-in']
        : ['Full Day', 'Morning Slot', 'Evening Slot'],
    isAvailable,
    createdAt: now,
    updatedAt: now,
  };

  const db = readDatabase();
  db.services.unshift(newService);
  writeDatabaseAtomic(db);

  res.status(201).json({ service: newService });
});

// Update service (Admin only)
app.put('/api/services/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDatabase();
  const idx = db.services.findIndex((item) => item.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  const existing = db.services[idx];

  const category = VALID_CATEGORIES.has(req.body?.category as ServiceCategory)
    ? (req.body.category as ServiceCategory)
    : existing.category;
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : existing.name;
  const location =
    typeof req.body?.location === 'string' ? req.body.location.trim() : existing.location;
  const description =
    typeof req.body?.description === 'string' ? req.body.description.trim() : existing.description;
  const price = req.body?.price !== undefined ? Number(req.body.price) : existing.price;
  const priceUnit =
    typeof req.body?.priceUnit === 'string' ? req.body.priceUnit.trim() : existing.priceUnit;
  const capacityLabel =
    typeof req.body?.capacityLabel === 'string'
      ? req.body.capacityLabel.trim()
      : existing.capacityLabel;
  const imageUrl =
    typeof req.body?.imageUrl === 'string'
      ? sanitizeSafeImageUrl(req.body.imageUrl) || existing.imageUrl
      : existing.imageUrl;
  const amenities =
    req.body?.amenities !== undefined ? normalizeStringList(req.body.amenities) : existing.amenities;
  const timeSlots =
    req.body?.timeSlots !== undefined ? normalizeStringList(req.body.timeSlots) : existing.timeSlots;
  const isAvailable =
    typeof req.body?.isAvailable === 'boolean' ? req.body.isAvailable : existing.isAvailable;

  if (name.length < 3 || name.length > 100) {
    res.status(400).json({ error: 'Service name must be 3–100 characters.' });
    return;
  }
  if (!Number.isFinite(price) || price <= 0 || price > 5000000) {
    res.status(400).json({ error: 'Please enter a valid positive price.' });
    return;
  }

  const updated: ServiceItem = {
    ...existing,
    category,
    name,
    location,
    description: description.slice(0, 600),
    price: Math.round(price),
    priceUnit,
    capacityLabel,
    imageUrl,
    amenities: amenities.length > 0 ? amenities : existing.amenities,
    timeSlots: timeSlots.length > 0 ? timeSlots : existing.timeSlots,
    isAvailable,
    updatedAt: new Date().toISOString(),
  };

  db.services[idx] = updated;
  writeDatabaseAtomic(db);

  res.json({ service: updated });
});

// Delete service (Admin only)
app.delete('/api/services/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDatabase();
  const idx = db.services.findIndex((item) => item.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  db.services.splice(idx, 1);
  writeDatabaseAtomic(db);
  res.json({ deleted: true });
});

// List bookings (Admin sees all; customer sees only their own)
app.get('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDatabase();
  const user = req.authUser!;
  const isAdmin = user.role === 'admin';
  const scope = req.query.scope === 'mine' ? 'mine' : 'default';

  const filtered =
    isAdmin && scope !== 'mine'
      ? db.bookings
      : db.bookings.filter((b) => b.userId === user.sub);

  res.json({ bookings: filtered });
});

// Create booking (Authenticated user)
app.post('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  const userPayload = req.authUser!;
  const serviceId = typeof req.body?.serviceId === 'string' ? req.body.serviceId.trim() : '';
  const bookingDate = typeof req.body?.bookingDate === 'string' ? req.body.bookingDate.trim() : '';
  const endDate = typeof req.body?.endDate === 'string' ? req.body.endDate.trim() : '';
  const timeSlot = typeof req.body?.timeSlot === 'string' ? req.body.timeSlot.trim() : '';
  const guests = Number(req.body?.guests ?? 1);
  const customerPhone =
    typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim() : '';
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '';

  if (!serviceId) {
    res.status(400).json({ error: 'Please select a service to book.' });
    return;
  }
  if (!isValidIsoDate(bookingDate)) {
    res.status(400).json({ error: 'Please choose a valid booking date.' });
    return;
  }
  if (!timeSlot || timeSlot.length > 64) {
    res.status(400).json({ error: 'Please choose a time slot or check-in option.' });
    return;
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 2000) {
    res.status(400).json({ error: 'Guest count must be a valid whole number.' });
    return;
  }
  if (customerPhone.length < 7 || customerPhone.length > 24) {
    res.status(400).json({ error: 'Please provide a valid contact phone number.' });
    return;
  }

  const db = readDatabase();
  const service = db.services.find((s) => s.id === serviceId);
  if (!service) {
    res.status(404).json({ error: 'The selected service is no longer available.' });
    return;
  }
  if (!service.isAvailable) {
    res.status(400).json({ error: 'This service is currently paused for reservations.' });
    return;
  }

  // Server-authoritative pricing calculation
  let totalPrice = service.price;
  let validEndDate: string | undefined;
  if (service.category === 'hotel') {
    const nights = endDate && isValidIsoDate(endDate) ? calculateNights(bookingDate, endDate) : 1;
    validEndDate = endDate && isValidIsoDate(endDate) && endDate > bookingDate ? endDate : undefined;
    totalPrice = service.price * nights;
  } else if (service.category === 'barber') {
    totalPrice = service.price * Math.min(guests, 10);
  }

  const now = new Date().toISOString();
  const newBooking: BookingItem = {
    id: `bkg-${crypto.randomUUID()}`,
    referenceCode: generateReferenceCode(service.category),
    serviceId: service.id,
    serviceName: service.name,
    serviceCategory: service.category,
    serviceLocation: service.location,
    userId: userPayload.sub,
    customerName: userPayload.name,
    customerEmail: userPayload.email,
    customerPhone,
    bookingDate,
    endDate: validEndDate,
    timeSlot,
    guests,
    totalPrice,
    notes,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  db.bookings.unshift(newBooking);
  writeDatabaseAtomic(db);

  res.status(201).json({ booking: newBooking });
});

// Update booking status (Admin can set any valid status; customer can only cancel their own)
app.patch('/api/bookings/:id/status', requireAuth, (req: AuthenticatedRequest, res) => {
  const userPayload = req.authUser!;
  const nextStatus = req.body?.status as BookingStatus;

  if (!VALID_STATUSES.has(nextStatus)) {
    res.status(400).json({ error: 'Invalid booking status.' });
    return;
  }

  const db = readDatabase();
  const idx = db.bookings.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  const booking = db.bookings[idx];
  const isAdmin = userPayload.role === 'admin';
  const isOwner = booking.userId === userPayload.sub;

  if (!isAdmin && (!isOwner || nextStatus !== 'cancelled')) {
    res.status(403).json({ error: 'You do not have permission to update this booking.' });
    return;
  }

  db.bookings[idx] = {
    ...booking,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };
  writeDatabaseAtomic(db);

  res.json({ booking: db.bookings[idx] });
});

// Delete booking (Admin only)
app.delete('/api/bookings/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readDatabase();
  const idx = db.bookings.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  db.bookings.splice(idx, 1);
  writeDatabaseAtomic(db);
  res.json({ deleted: true });
});

// Admin summary metrics
app.get('/api/admin/stats', requireAuth, requireAdmin, (_req, res) => {
  const db = readDatabase();
  const stats: AdminStats = {
    totalServices: db.services.length,
    activeServices: db.services.filter((s) => s.isAvailable).length,
    totalBookings: db.bookings.length,
    pendingBookings: db.bookings.filter((b) => b.status === 'pending').length,
    confirmedBookings: db.bookings.filter((b) => b.status === 'confirmed').length,
    cancelledBookings: db.bookings.filter((b) => b.status === 'cancelled').length,
    totalRevenue: db.bookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, item) => sum + item.totalPrice, 0),
    totalUsers: db.users.length,
    categoryBreakdown: {
      barber: db.services.filter((s) => s.category === 'barber').length,
      hotel: db.services.filter((s) => s.category === 'hotel').length,
      hall: db.services.filter((s) => s.category === 'hall').length,
    },
  };
  res.json(stats);
});

async function start(): Promise<void> {
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found.' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Reservia server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
