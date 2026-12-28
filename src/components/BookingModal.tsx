import { CheckCircle2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { BookingItem, ServiceItem, UserPublic } from '../types/domain';
import { api } from '../lib/api';
import {
  addDaysIsoDate,
  formatCurrency,
  formatDisplayDate,
  getCategoryLabel,
  todayIsoDate,
} from '../lib/format';
import { ServiceImage } from './ServiceImage';

interface BookingModalProps {
  service: ServiceItem | null;
  user: UserPublic | null;
  onClose: () => void;
  onRequireAuth: (service: ServiceItem) => void;
  onBooked: (booking: BookingItem) => void;
}

export function BookingModal({
  service,
  user,
  onClose,
  onRequireAuth,
  onBooked,
}: BookingModalProps) {
  const defaultDate = addDaysIsoDate(todayIsoDate(), 1);
  const [bookingDate, setBookingDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState(addDaysIsoDate(defaultDate, 1));
  const [timeSlot, setTimeSlot] = useState(service?.timeSlots[0] || '');
  const [guests, setGuests] = useState(1);
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  const selectedSlot = timeSlot || service?.timeSlots[0] || 'Standard slot';

  const nights = useMemo(() => {
    if (!service || service.category !== 'hotel') return 1;
    const start = new Date(`${bookingDate}T00:00:00Z`).getTime();
    const end = new Date(`${endDate}T00:00:00Z`).getTime();
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff >= 1 ? diff : 1;
  }, [service, bookingDate, endDate]);

  const estimatedTotal = useMemo(() => {
    if (!service) return 0;
    if (service.category === 'hotel') return service.price * nights;
    if (service.category === 'barber') return service.price * Math.min(guests, 10);
    return service.price;
  }, [service, nights, guests]);

  if (!service) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!service) return;
    if (!user) {
      onRequireAuth(service);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const { booking } = await api.createBooking({
        serviceId: service.id,
        bookingDate,
        endDate: service.category === 'hotel' ? endDate : undefined,
        timeSlot: selectedSlot,
        guests,
        customerPhone: phone.trim(),
        notes: notes.trim(),
      });
      setConfirmedBooking(booking);
      onBooked(booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save reservation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <p className="text-xs font-medium text-[#0F4C3A]">
              {getCategoryLabel(service.category)} · {service.location}
            </p>
            <h2
              id="booking-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#111827]"
            >
              {confirmedBooking ? 'Reservation submitted' : service.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6">
            <div className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C3A]" />
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  Reference code:{' '}
                  <span className="font-mono tabular-nums">{confirmedBooking.referenceCode}</span>
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Your request is currently pending confirmation. You can track or cancel it anytime
                  in My Bookings.
                </p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-[#F1F5F9] text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#64748B]">Service</dt>
                <dd className="font-medium text-[#111827]">{confirmedBooking.serviceName}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#64748B]">Date</dt>
                <dd className="font-medium text-[#111827]">
                  {formatDisplayDate(confirmedBooking.bookingDate)}
                  {confirmedBooking.endDate
                    ? ` – ${formatDisplayDate(confirmedBooking.endDate)}`
                    : ''}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#64748B]">Time / Check-in</dt>
                <dd className="font-medium text-[#111827]">{confirmedBooking.timeSlot}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#64748B]">Guests</dt>
                <dd className="tabular-nums font-medium text-[#111827]">
                  {confirmedBooking.guests}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#64748B]">Total estimate</dt>
                <dd className="tabular-nums font-mono font-semibold text-[#111827]">
                  {formatCurrency(confirmedBooking.totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-md bg-[#0F4C3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3729]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-md bg-[#ECEFF2]">
                  <ServiceImage
                    src={service.imageUrl}
                    alt={service.name}
                    category={service.category}
                    className="h-full w-full"
                  />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {service.description}
                </p>
                <div className="mt-3 text-xs text-[#64748B]">
                  {service.amenities.join(' · ')}
                </div>
              </div>

              <div className="space-y-4 sm:col-span-7">
                {!user && (
                  <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FA] p-3 text-sm text-[#334155]">
                    Please sign in or register an account to complete this reservation.{' '}
                    <button
                      type="button"
                      onClick={() => onRequireAuth(service)}
                      className="cursor-pointer font-semibold text-[#0F4C3A] underline underline-offset-2"
                    >
                      Sign in now
                    </button>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <div className={`grid gap-4 ${service.category === 'hotel' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-sm font-medium text-[#111827]"
                    >
                      {service.category === 'hotel' ? 'Check-in date' : 'Preferred date'}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIsoDate()}
                      value={bookingDate}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        if (endDate <= e.target.value) {
                          setEndDate(addDaysIsoDate(e.target.value, 1));
                        }
                      }}
                      required
                      className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                    />
                  </div>

                  {service.category === 'hotel' && (
                    <div>
                      <label
                        htmlFor="booking-end-date"
                        className="block text-sm font-medium text-[#111827]"
                      >
                        Check-out date
                      </label>
                      <input
                        id="booking-end-date"
                        type="date"
                        min={addDaysIsoDate(bookingDate, 1)}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        required
                        className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#111827]">
                    {service.category === 'hotel' ? 'Check-in window' : 'Available time slot'}
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {service.timeSlots.map((slot) => {
                      const active = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`cursor-pointer whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#0F4C3A] bg-[#0F4C3A] text-white'
                              : 'border-[#D1D5DB] bg-white text-[#334155] hover:border-[#111827]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-guests"
                      className="block text-sm font-medium text-[#111827]"
                    >
                      {service.category === 'barber'
                        ? 'Chairs / people'
                        : service.category === 'hotel'
                        ? 'Guests'
                        : 'Expected guests'}
                    </label>
                    <input
                      id="booking-guests"
                      type="number"
                      min={1}
                      max={service.category === 'hall' ? 2000 : 10}
                      value={guests}
                      onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                      required
                      className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm tabular-nums text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-sm font-medium text-[#111827]"
                    >
                      Contact phone
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-sm font-medium text-[#111827]"
                  >
                    Special requests (optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    placeholder="Barber preference, early check-in, catering notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full resize-none rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs text-[#64748B]">
                  {service.category === 'hotel'
                    ? `${formatCurrency(service.price)} × ${nights} ${nights === 1 ? 'night' : 'nights'}`
                    : service.category === 'barber'
                    ? `${formatCurrency(service.price)} × ${Math.min(guests, 10)} ${
                        guests === 1 ? 'session' : 'sessions'
                      }`
                    : `Full venue rate (${service.priceUnit})`}
                </span>
                <div className="tabular-nums font-mono text-xl font-semibold text-[#111827]">
                  {formatCurrency(estimatedTotal)}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-md border border-[#D1D5DB] px-4 py-2.5 text-sm font-medium text-[#334155] hover:border-[#111827]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer whitespace-nowrap rounded-md bg-[#0F4C3A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A3729] disabled:opacity-60"
                >
                  {submitting
                    ? 'Saving...'
                    : user
                    ? 'Confirm reservation'
                    : 'Sign in to book'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
