export type ServiceCategory = 'barber' | 'hotel' | 'hall';

export type UserRole = 'customer' | 'admin';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  name: string;
  location: string;
  description: string;
  price: number;
  priceUnit: string;
  capacityLabel: string;
  rating: number;
  imageUrl: string;
  amenities: string[];
  timeSlots: string[];
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingItem {
  id: string;
  referenceCode: string;
  serviceId: string;
  serviceName: string;
  serviceCategory: ServiceCategory;
  serviceLocation: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bookingDate: string;
  endDate?: string;
  timeSlot: string;
  guests: number;
  totalPrice: number;
  notes: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalServices: number;
  activeServices: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalUsers: number;
  categoryBreakdown: {
    barber: number;
    hotel: number;
    hall: number;
  };
}

export interface AdminStatus {
  hasAdmin: boolean;
  envAdminConfigured: boolean;
}

export interface AuthResponse {
  token: string;
  user: UserPublic;
}

export interface ServicePayload {
  category: ServiceCategory;
  name: string;
  location: string;
  description: string;
  price: number;
  priceUnit: string;
  capacityLabel: string;
  imageUrl: string;
  amenities: string[];
  timeSlots: string[];
  isAvailable: boolean;
}

export interface BookingPayload {
  serviceId: string;
  bookingDate: string;
  endDate?: string;
  timeSlot: string;
  guests: number;
  customerPhone: string;
  notes?: string;
}
