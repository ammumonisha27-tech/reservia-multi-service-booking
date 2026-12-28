import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AdminStats,
  BookingItem,
  BookingStatus,
  ServiceItem,
  ServicePayload,
} from '../types/domain';
import {
  formatCurrency,
  formatDisplayDate,
  getCategoryLabel,
  getStatusStyles,
} from '../lib/format';
import { ServiceFormModal } from './ServiceFormModal';

interface AdminDashboardProps {
  stats: AdminStats | null;
  services: ServiceItem[];
  bookings: BookingItem[];
  loading: boolean;
  onCreateService: (payload: ServicePayload) => Promise<void>;
  onUpdateService: (id: string, payload: Partial<ServicePayload>) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
  onUpdateBookingStatus: (id: string, status: BookingStatus) => Promise<void>;
  onDeleteBooking: (id: string) => Promise<void>;
}

type AdminTab = 'services' | 'bookings';

export function AdminDashboard({
  stats,
  services,
  bookings,
  loading,
  onCreateService,
  onUpdateService,
  onDeleteService,
  onUpdateBookingStatus,
  onDeleteBooking,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('services');
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [query, setQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [services, query]);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
      const matchesQuery =
        !q ||
        b.referenceCode.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, query, bookingStatusFilter]);

  async function handleSaveService(payload: ServicePayload, id?: string) {
    if (id) {
      await onUpdateService(id, payload);
    } else {
      await onCreateService(payload);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-[#0F4C3A]">Administration</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#111827]">
            Services &amp; bookings console
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingService(null);
            setServiceModalOpen(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-md bg-[#0F4C3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A3729] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add service
        </button>
      </div>

      {/* Flat single-elevation KPI strip */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="text-xs font-medium text-[#64748B]">Active services</div>
          <div className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#111827]">
            {stats?.activeServices ?? services.filter((s) => s.isAvailable).length}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {stats?.totalServices ?? services.length} total listings
          </div>
        </div>

        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="text-xs font-medium text-[#64748B]">Total bookings</div>
          <div className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#111827]">
            {stats?.totalBookings ?? bookings.length}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {stats?.pendingBookings ?? 0} awaiting review
          </div>
        </div>

        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="text-xs font-medium text-[#64748B]">Confirmed revenue</div>
          <div className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#111827]">
            {formatCurrency(stats?.totalRevenue ?? 0)}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {stats?.confirmedBookings ?? 0} confirmed orders
          </div>
        </div>

        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="text-xs font-medium text-[#64748B]">Category mix</div>
          <div className="mt-2 text-sm font-medium tabular-nums text-[#111827]">
            {stats?.categoryBreakdown.barber ?? 0} Barber · {stats?.categoryBreakdown.hotel ?? 0}{' '}
            Hotel · {stats?.categoryBreakdown.hall ?? 0} Hall
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            {stats?.totalUsers ?? 0} registered accounts
          </div>
        </div>
      </div>

      {/* Controls toolbar */}
      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#E5E7EB]/60 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('services');
              setConfirmDeleteId(null);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'services'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            Manage services ({services.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('bookings');
              setConfirmDeleteId(null);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'bookings'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            Manage bookings ({bookings.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeTab === 'bookings' && (
            <select
              aria-label="Filter bookings by status"
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value as BookingStatus | 'all')}
              className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          )}

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'services' ? 'Search services...' : 'Search bookings or guests...'
              }
              className="w-60 rounded-md border border-[#D1D5DB] bg-white py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-lg border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      ) : activeTab === 'services' ? (
        <div className="mt-5 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5 text-right">Rate</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-[#64748B]">
                    No services match your search.
                  </td>
                </tr>
              ) : (
                filteredServices.map((service) => (
                  <tr key={service.id} className="hover:bg-[#F8F9FA]/70">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#111827]">{service.name}</div>
                      <div className="text-xs text-[#64748B]">{service.capacityLabel}</div>
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">
                      {getCategoryLabel(service.category)}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{service.location}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#111827]">
                      {formatCurrency(service.price)}
                      <span className="ml-1 font-sans text-xs text-[#64748B]">
                        /{service.priceUnit}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateService(service.id, { isAvailable: !service.isAvailable })
                        }
                        className={`cursor-pointer text-xs font-medium underline underline-offset-2 ${
                          service.isAvailable ? 'text-[#166534]' : 'text-[#92400E]'
                        }`}
                      >
                        {service.isAvailable ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingService(service);
                            setServiceModalOpen(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#334155] hover:text-[#111827]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {confirmDeleteId === service.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteService(service.id);
                              setConfirmDeleteId(null);
                            }}
                            className="cursor-pointer text-xs font-semibold text-[#991B1B] hover:underline"
                          >
                            Confirm delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(service.id)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#991B1B] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Date &amp; Slot</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#64748B]">
                    No customer reservations found yet.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const statusInfo = getStatusStyles(booking.status);
                  return (
                    <tr key={booking.id} className="hover:bg-[#F8F9FA]/70">
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#334155]">
                        {booking.referenceCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-[#111827]">{booking.customerName}</div>
                        <div className="text-xs text-[#64748B]">
                          {booking.customerEmail} · {booking.customerPhone}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-[#111827]">{booking.serviceName}</div>
                        <div className="text-xs text-[#64748B]">
                          {getCategoryLabel(booking.serviceCategory)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#334155]">
                        <div>
                          {formatDisplayDate(booking.bookingDate)}
                          {booking.endDate ? ` – ${formatDisplayDate(booking.endDate)}` : ''}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {booking.timeSlot} · {booking.guests}{' '}
                          {booking.guests === 1 ? 'guest' : 'guests'}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums font-medium text-[#111827]">
                        {formatCurrency(booking.totalPrice)}
                      </td>
                      <td className={`px-5 py-3.5 text-xs font-medium ${statusInfo.textClass}`}>
                        {statusInfo.label}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${booking.referenceCode}`}
                            value={booking.status}
                            onChange={(e) =>
                              onUpdateBookingStatus(booking.id, e.target.value as BookingStatus)
                            }
                            className="rounded border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#111827] focus:border-[#0F4C3A] focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => onDeleteBooking(booking.id)}
                            aria-label={`Delete booking ${booking.referenceCode}`}
                            className="cursor-pointer p-1 text-[#991B1B] hover:bg-[#FEF2F2] rounded"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {serviceModalOpen && (
        <ServiceFormModal
          service={editingService}
          onClose={() => {
            setServiceModalOpen(false);
            setEditingService(null);
          }}
          onSave={handleSaveService}
        />
      )}
    </section>
  );
}
