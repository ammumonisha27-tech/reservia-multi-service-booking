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
import { localFallbackApi } from './localFallback';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

// Session token is kept strictly in JS memory rather than localStorage/sessionStorage.
let memoryToken: string | null = null;
let mode: 'unknown' | 'remote' | 'local' = API_BASE ? 'remote' : 'unknown';

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function detectMode(): Promise<'remote' | 'local'> {
  if (mode !== 'unknown') {
    return mode;
  }
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      mode = 'remote';
      return mode;
    }
  } catch {
    // Same-origin API unavailable; switch cleanly to browser-local preview mode.
  }
  mode = 'local';
  return mode;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      (data && typeof data.detail === 'string' && data.detail) ||
      'Unable to complete your request. Please try again.';
    throw new Error(message);
  }

  if (!isJson || data === null) {
    throw new Error(
      'Backend API is not connected yet. Set VITE_API_BASE_URL in Vercel to your Django API URL.'
    );
  }

  return data as T;
}

export const api = {
  async getAdminStatus(): Promise<AdminStatus> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.getAdminStatus();
    }
    return request<AdminStatus>('/api/auth/admin-status');
  },

  async setupAdmin(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.setupAdmin(payload);
    }
    return request<AuthResponse>('/api/auth/setup-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.register(payload);
    }
    return request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.login(payload);
    }
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMe(): Promise<UserPublic> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.getMe();
    }
    return request<UserPublic>('/api/auth/me');
  },

  async listServices(params?: {
    category?: ServiceCategory | 'all';
    q?: string;
    includeUnavailable?: boolean;
  }): Promise<{ services: ServiceItem[] }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.listServices(params);
    }
    const search = new URLSearchParams();
    if (params?.category && params.category !== 'all') {
      search.set('category', params.category);
    }
    if (params?.q?.trim()) {
      search.set('q', params.q.trim());
    }
    if (params?.includeUnavailable) {
      search.set('includeUnavailable', 'true');
    }
    const qs = search.toString();
    return request<{ services: ServiceItem[] }>(`/api/services${qs ? `?${qs}` : ''}`);
  },

  async createService(payload: ServicePayload): Promise<{ service: ServiceItem }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.createService(payload);
    }
    return request<{ service: ServiceItem }>('/api/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateService(id: string, payload: Partial<ServicePayload>): Promise<{ service: ServiceItem }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.updateService(id, payload);
    }
    return request<{ service: ServiceItem }>(`/api/services/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteService(id: string): Promise<{ deleted: boolean }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.deleteService(id);
    }
    return request<{ deleted: boolean }>(`/api/services/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async listBookings(scope?: 'mine' | 'all'): Promise<{ bookings: BookingItem[] }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.listBookings(scope);
    }
    const qs = scope === 'mine' ? '?scope=mine' : '';
    return request<{ bookings: BookingItem[] }>(`/api/bookings${qs}`);
  },

  async createBooking(payload: BookingPayload): Promise<{ booking: BookingItem }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.createBooking(payload);
    }
    return request<{ booking: BookingItem }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateBookingStatus(id: string, status: BookingStatus): Promise<{ booking: BookingItem }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.updateBookingStatus(id, status);
    }
    return request<{ booking: BookingItem }>(`/api/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async deleteBooking(id: string): Promise<{ deleted: boolean }> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.deleteBooking(id);
    }
    return request<{ deleted: boolean }>(`/api/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getAdminStats(): Promise<AdminStats> {
    if ((await detectMode()) === 'local') {
      return localFallbackApi.getAdminStats();
    }
    return request<AdminStats>('/api/admin/stats');
  },
};
