import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { ServiceCategory, ServiceItem, ServicePayload } from '../types/domain';
import { IMAGE_PRESETS } from '../lib/format';

interface ServiceFormModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onSave: (payload: ServicePayload, id?: string) => Promise<void>;
}

export function ServiceFormModal({ service, onClose, onSave }: ServiceFormModalProps) {
  const [category, setCategory] = useState<ServiceCategory>(service?.category || 'barber');
  const [name, setName] = useState(service?.name || '');
  const [location, setLocation] = useState(service?.location || '');
  const [description, setDescription] = useState(service?.description || '');
  const [price, setPrice] = useState(service ? String(service.price) : '');
  const [priceUnit, setPriceUnit] = useState(service?.priceUnit || 'session');
  const [capacityLabel, setCapacityLabel] = useState(service?.capacityLabel || '45 min');
  const [imageUrl, setImageUrl] = useState(
    service?.imageUrl || IMAGE_PRESETS[0].url
  );
  const [amenitiesText, setAmenitiesText] = useState(
    service?.amenities.join(', ') || 'Verified Listing, Instant Booking'
  );
  const [timeSlotsText, setTimeSlotsText] = useState(
    service?.timeSlots.join(', ') || '10:00 AM, 12:00 PM, 03:00 PM, 05:30 PM'
  );
  const [isAvailable, setIsAvailable] = useState(service?.isAvailable ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleCategoryChange(next: ServiceCategory) {
    setCategory(next);
    if (!service) {
      if (next === 'barber') {
        setPriceUnit('session');
        setCapacityLabel('45 min');
        setTimeSlotsText('09:30 AM, 11:00 AM, 02:00 PM, 05:00 PM');
        setImageUrl(IMAGE_PRESETS[0].url);
      } else if (next === 'hotel') {
        setPriceUnit('night');
        setCapacityLabel('Up to 2 guests');
        setTimeSlotsText('12:00 PM Check-in, 02:00 PM Check-in, 04:00 PM Check-in');
        setImageUrl(IMAGE_PRESETS[2].url);
      } else {
        setPriceUnit('day');
        setCapacityLabel('Up to 300 guests');
        setTimeSlotsText('Full Day, Morning Slot, Evening Reception');
        setImageUrl(IMAGE_PRESETS[4].url);
      }
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid positive price.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          category,
          name: name.trim(),
          location: location.trim(),
          description: description.trim(),
          price: Math.round(numericPrice),
          priceUnit: priceUnit.trim() || 'session',
          capacityLabel: capacityLabel.trim() || 'Standard',
          imageUrl: imageUrl.trim(),
          amenities: amenitiesText
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          timeSlots: timeSlotsText
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          isAvailable,
        },
        service?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save service.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-form-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2
            id="service-form-title"
            className="font-display text-2xl font-semibold text-[#111827]"
          >
            {service ? 'Edit service' : 'Add new service'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service form"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="srv-category" className="block text-sm font-medium text-[#111827]">
                Category
              </label>
              <select
                id="srv-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ServiceCategory)}
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              >
                <option value="barber">Barber Shop</option>
                <option value="hotel">Hotel</option>
                <option value="hall">Function Hall</option>
              </select>
            </div>

            <div>
              <label htmlFor="srv-location" className="block text-sm font-medium text-[#111827]">
                Location
              </label>
              <input
                id="srv-location"
                type="text"
                required
                placeholder="Velachery, Chennai"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="srv-name" className="block text-sm font-medium text-[#111827]">
              Service name
            </label>
            <input
              id="srv-name"
              type="text"
              required
              placeholder="Royal Heritage Grooming Studio"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          <div>
            <label htmlFor="srv-description" className="block text-sm font-medium text-[#111827]">
              Description
            </label>
            <textarea
              id="srv-description"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what guests can expect from this service or venue."
              className="mt-1.5 w-full resize-none rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="srv-price" className="block text-sm font-medium text-[#111827]">
                Price (INR)
              </label>
              <input
                id="srv-price"
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm tabular-nums text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>

            <div>
              <label htmlFor="srv-unit" className="block text-sm font-medium text-[#111827]">
                Pricing unit
              </label>
              <input
                id="srv-unit"
                type="text"
                required
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value)}
                placeholder="session / night / day"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>

            <div>
              <label htmlFor="srv-capacity" className="block text-sm font-medium text-[#111827]">
                Duration or capacity
              </label>
              <input
                id="srv-capacity"
                type="text"
                required
                value={capacityLabel}
                onChange={(e) => setCapacityLabel(e.target.value)}
                placeholder="Up to 300 guests"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="srv-image-preset" className="block text-sm font-medium text-[#111827]">
                Image preset
              </label>
              <select
                id="srv-image-preset"
                value={IMAGE_PRESETS.some((p) => p.url === imageUrl) ? imageUrl : ''}
                onChange={(e) => {
                  if (e.target.value) setImageUrl(e.target.value);
                }}
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              >
                <option value="">Custom image URL</option>
                {IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="srv-image-url" className="block text-sm font-medium text-[#111827]">
                Image URL
              </label>
              <input
                id="srv-image-url"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /src/assets/..."
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="srv-amenities" className="block text-sm font-medium text-[#111827]">
              Highlights / amenities (comma separated)
            </label>
            <input
              id="srv-amenities"
              type="text"
              value={amenitiesText}
              onChange={(e) => setAmenitiesText(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          <div>
            <label htmlFor="srv-slots" className="block text-sm font-medium text-[#111827]">
              Available slots (comma separated)
            </label>
            <input
              id="srv-slots"
              type="text"
              value={timeSlotsText}
              onChange={(e) => setTimeSlotsText(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-[#334155]">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-[#D1D5DB] accent-[#0F4C3A]"
            />
            Listing is active and open for customer bookings
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E5E7EB] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-[#334155] hover:border-[#111827]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0A3729] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : service ? 'Save changes' : 'Create service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
