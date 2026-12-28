import type { BookingItem } from '../types/domain';
import {
  formatCurrency,
  formatDisplayDate,
  getCategoryLabel,
  getStatusStyles,
} from '../lib/format';

interface MyBookingsViewProps {
  bookings: BookingItem[];
  loading: boolean;
  onCancelBooking: (id: string) => Promise<void>;
  onExplore: () => void;
}

export function MyBookingsView({
  bookings,
  loading,
  onCancelBooking,
  onExplore,
}: MyBookingsViewProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#111827]">My bookings</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            View reservation details, reference numbers, and current confirmation status.
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="cursor-pointer self-start rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:border-[#111827] sm:self-auto"
        >
          Browse services
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-lg border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#E5E7EB] bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-[#111827]">No reservations yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#64748B]">
            When you book a barber appointment, hotel stay, or function hall, it will appear here
            with its live status.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 cursor-pointer rounded-md bg-[#0F4C3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3729]"
          >
            Explore available services
          </button>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Date &amp; Slot</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {bookings.map((booking) => {
                const statusInfo = getStatusStyles(booking.status);
                const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
                return (
                  <tr key={booking.id} className="hover:bg-[#F8F9FA]/70">
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-[#334155]">
                      {booking.referenceCode}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#111827]">{booking.serviceName}</div>
                      <div className="mt-0.5 text-xs text-[#64748B]">
                        {getCategoryLabel(booking.serviceCategory)} · {booking.serviceLocation}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#334155]">
                      <div>
                        {formatDisplayDate(booking.bookingDate)}
                        {booking.endDate ? ` – ${formatDisplayDate(booking.endDate)}` : ''}
                      </div>
                      <div className="mt-0.5 text-xs text-[#64748B]">
                        {booking.timeSlot} · {booking.guests}{' '}
                        {booking.guests === 1 ? 'guest' : 'guests'}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono tabular-nums font-medium text-[#111827]">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                    <td className={`px-5 py-4 font-medium ${statusInfo.textClass}`}>
                      {statusInfo.label}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="cursor-pointer whitespace-nowrap text-xs font-medium text-[#991B1B] hover:underline"
                        >
                          Cancel booking
                        </button>
                      ) : (
                        <span className="text-xs text-[#94A3B8]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
