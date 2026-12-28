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

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

// Session token is kept strictly in JS memory rather than localStorage/sessionStorage.
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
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
      'Backend API is not connected yet. Set VITE_API_BASE_URL in Vercel Environment Variables to your deployed Django API URL.'
    );
  }

  return data as T;
}

export const api = {
  getAdminStatus(): Promise<AdminStatus> {
    return request<AdminStatus>('/api/auth/admin-status');
  },

  setupAdmin(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/setup-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<UserPublic> {
    return request<UserPublic>('/api/auth/me');
  },

  listServices(params?: {
    category?: ServiceCategory | 'all';
    q?: string;
    includeUnavailable?: boolean;
  }): Promise<{ services: ServiceItem[] }> {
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

  createService(payload: ServicePayload): Promise<{ service: ServiceItem }> {
    return request<{ service: ServiceItem }>('/api/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateService(id: string, payload: Partial<ServicePayload>): Promise<{ service: ServiceItem }> {
    return request<{ service: ServiceItem }>(`/api/services/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteService(id: string): Promise<{ deleted: boolean }> {
    return request<{ deleted: boolean }>(`/api/services/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  listBookings(scope?: 'mine' | 'all'): Promise<{ bookings: BookingItem[] }> {
    const qs = scope === 'mine' ? '?scope=mine' : '';
    return request<{ bookings: BookingItem[] }>(`/api/bookings${qs}`);
  },

  createBooking(payload: BookingPayload): Promise<{ booking: BookingItem }> {
    return request<{ booking: BookingItem }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateBookingStatus(id: string, status: BookingStatus): Promise<{ booking: BookingItem }> {
    return request<{ booking: BookingItem }>(`/api/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  deleteBooking(id: string): Promise<{ deleted: boolean }> {
    return request<{ deleted: boolean }>(`/api/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getAdminStats(): Promise<AdminStats> {
    return request<AdminStats>('/api/admin/stats');
  },
};
