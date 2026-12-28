import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AdminStats,
  AdminStatus,
  BookingItem,
  BookingStatus,
  ServiceCategory,
  ServiceItem,
  ServicePayload,
  UserPublic,
} from './types/domain';
import { api, setAuthToken } from './lib/api';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal, type AuthTab } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { Header, type ActivePage } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MyBookingsView } from './components/MyBookingsView';
import { ServiceCard } from './components/ServiceCard';

const FILTER_TABS: { key: ServiceCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All services' },
  { key: 'barber', label: 'Barber shops' },
  { key: 'hotel', label: 'Hotels' },
  { key: 'hall', label: 'Function halls' },
];

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('discover');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [user, setUser] = useState<UserPublic | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    hasAdmin: true,
    envAdminConfigured: false,
  });

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [allAdminServices, setAllAdminServices] = useState<ServiceItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);

  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bannerError, setBannerError] = useState('');

  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [pendingBookingService, setPendingBookingService] = useState<ServiceItem | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<AuthTab>('login');

  const fetchPublicServices = useCallback(async () => {
    setLoadingServices(true);
    setBannerError('');
    try {
      const response = await api.listServices();
      if (Array.isArray(response?.services)) {
        setServices(response.services);
      } else {
        setServices([]);
        setBannerError(
          'Backend API is not connected yet. Set VITE_API_BASE_URL to your deployed Django API URL.'
        );
      }
    } catch (err) {
      setServices([]);
      setBannerError(err instanceof Error ? err.message : 'Unable to load services.');
    } finally {
      setLoadingServices(false);
    }
  }, []);

  const fetchAdminStatus = useCallback(async () => {
    try {
      const status = await api.getAdminStatus();
      if (status && typeof status.hasAdmin === 'boolean') {
        setAdminStatus({
          hasAdmin: status.hasAdmin,
          envAdminConfigured: Boolean(status.envAdminConfigured),
        });
      }
    } catch {
      // Leave default true so setup link never flashes erroneously.
    }
  }, []);

  const fetchUserBookings = useCallback(async (currentUser: UserPublic) => {
    setLoadingBookings(true);
    try {
      const scope = currentUser.role === 'admin' ? 'mine' : undefined;
      const { bookings: list } = await api.listBookings(scope);
      setBookings(list);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Unable to load bookings.');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const fetchAdminData = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const [statsResp, srvResp, bkgResp] = await Promise.all([
        api.getAdminStats(),
        api.listServices({ includeUnavailable: true }),
        api.listBookings('all'),
      ]);
      setAdminStats(statsResp);
      setAllAdminServices(srvResp.services);
      setBookings(bkgResp.bookings);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicServices();
    fetchAdminStatus();
  }, [fetchPublicServices, fetchAdminStatus]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [services, activeCategory, searchQuery]);

  function openAuth(tab: AuthTab = 'login') {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  }

  async function handleAuthenticated(authenticatedUser: UserPublic) {
    setUser(authenticatedUser);
    await fetchAdminStatus();

    if (pendingBookingService) {
      setSelectedService(pendingBookingService);
      setPendingBookingService(null);
      return;
    }

    if (authenticatedUser.role === 'admin') {
      setActivePage('admin');
      await fetchAdminData();
    } else {
      await fetchUserBookings(authenticatedUser);
    }
  }

  function handleLogout() {
    setAuthToken(null);
    setUser(null);
    setBookings([]);
    setAdminStats(null);
    setActivePage('discover');
  }

  async function handleNavigateBookings() {
    if (!user) {
      openAuth('login');
      return;
    }
    setActivePage('bookings');
    await fetchUserBookings(user);
  }

  async function handleNavigateAdmin() {
    if (!user || user.role !== 'admin') {
      openAuth('login');
      return;
    }
    setActivePage('admin');
    await fetchAdminData();
  }

  function handleNavigateDiscover(category: ServiceCategory | 'all' = 'all') {
    setActivePage('discover');
    setActiveCategory(category);
  }

  async function handleCancelBooking(id: string) {
    await api.updateBookingStatus(id, 'cancelled');
    if (user?.role === 'admin' && activePage === 'admin') {
      await fetchAdminData();
    } else if (user) {
      await fetchUserBookings(user);
    }
  }

  async function handleCreateService(payload: ServicePayload) {
    await api.createService(payload);
    await Promise.all([fetchPublicServices(), fetchAdminData()]);
  }

  async function handleUpdateService(id: string, payload: Partial<ServicePayload>) {
    await api.updateService(id, payload);
    await Promise.all([fetchPublicServices(), fetchAdminData()]);
  }

  async function handleDeleteService(id: string) {
    await api.deleteService(id);
    await Promise.all([fetchPublicServices(), fetchAdminData()]);
  }

  async function handleAdminBookingStatus(id: string, status: BookingStatus) {
    await api.updateBookingStatus(id, status);
    await fetchAdminData();
  }

  async function handleAdminDeleteBooking(id: string) {
    await api.deleteBooking(id);
    await fetchAdminData();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#111827]">
      <Header
        activePage={activePage}
        activeCategory={activeCategory}
        user={user}
        onNavigateDiscover={handleNavigateDiscover}
        onNavigateBookings={handleNavigateBookings}
        onNavigateAdmin={handleNavigateAdmin}
        onOpenAuth={() => openAuth('login')}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {bannerError && (
          <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="flex items-center justify-between rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm text-[#991B1B]"
            >
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => setBannerError('')}
                className="cursor-pointer font-medium underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {activePage === 'discover' && (
          <>
            <HeroSection
              services={services}
              onExplore={(category) => setActiveCategory(category)}
              onOpenAdminSetup={() => openAuth('setup-admin')}
              showAdminSetupLink={!user && !adminStatus.hasAdmin && !adminStatus.envAdminConfigured}
            />

            <section
              id="catalog"
              className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
            >
              <div className="flex flex-col justify-between gap-5 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[#111827]">
                    Available services
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Filter by category or search by venue name and neighborhood.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div
                    role="tablist"
                    aria-label="Filter services by category"
                    className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#E5E7EB]/60 p-1"
                  >
                    {FILTER_TABS.map((tab) => {
                      const active = activeCategory === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveCategory(tab.key)}
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-white text-[#111827] shadow-sm'
                              : 'text-[#475569] hover:text-[#111827]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name or city..."
                      aria-label="Search services"
                      className="w-full rounded-md border border-[#D1D5DB] bg-white py-2 pl-9 pr-3 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20 sm:w-56"
                    />
                  </div>
                </div>
              </div>

              {loadingServices ? (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div
                      key={idx}
                      className="h-[380px] animate-pulse rounded-lg border border-[#E5E7EB] bg-white"
                    />
                  ))}
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="mt-8 rounded-lg border border-[#E5E7EB] bg-white px-6 py-16 text-center">
                  <h3 className="text-lg font-semibold text-[#111827]">No matching listings</h3>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Try clearing your search term or selecting a different category.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setSearchQuery('');
                    }}
                    className="mt-5 cursor-pointer rounded-md border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-[#111827] hover:border-[#111827]"
                  >
                    Show all services
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      onBook={(item) => setSelectedService(item)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Concise 3-step booking guide */}
            <section className="border-t border-[#E5E7EB] bg-white">
              <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <h2 className="font-display text-2xl font-semibold text-[#111827]">
                  How reservations work
                </h2>
                <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
                  <div>
                    <div className="text-sm font-semibold text-[#0F4C3A]">01. Choose a listing</div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      Compare barber shops, hotels, and function halls with upfront INR pricing,
                      location details, and included amenities.
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#0F4C3A]">02. Pick date and slot</div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      Select your preferred appointment window, hotel stay nights, or full-day hall
                      booking with live price calculation.
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#0F4C3A]">03. Track confirmation</div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      Receive an instant booking reference and follow status updates or cancel from
                      your My Bookings page.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activePage === 'bookings' && user && (
          <MyBookingsView
            bookings={bookings}
            loading={loadingBookings}
            onCancelBooking={handleCancelBooking}
            onExplore={() => setActivePage('discover')}
          />
        )}

        {activePage === 'admin' && user?.role === 'admin' && (
          <AdminDashboard
            stats={adminStats}
            services={allAdminServices}
            bookings={bookings}
            loading={loadingBookings}
            onCreateService={handleCreateService}
            onUpdateService={handleUpdateService}
            onDeleteService={handleDeleteService}
            onUpdateBookingStatus={handleAdminBookingStatus}
            onDeleteBooking={handleAdminDeleteBooking}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="font-display text-base font-semibold text-[#111827]">Reservia</div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigateDiscover('barber')}
              className="cursor-pointer hover:text-[#111827]"
            >
              Barber Shops
            </button>
            <button
              type="button"
              onClick={() => handleNavigateDiscover('hotel')}
              className="cursor-pointer hover:text-[#111827]"
            >
              Hotels
            </button>
            <button
              type="button"
              onClick={() => handleNavigateDiscover('hall')}
              className="cursor-pointer hover:text-[#111827]"
            >
              Function Halls
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="cursor-pointer hover:text-[#111827]"
              >
                Create account
              </button>
            )}
          </div>
          <div className="text-xs text-[#64748B]">© 2026 Reservia</div>
        </div>
      </footer>

      {selectedService && (
        <BookingModal
          service={selectedService}
          user={user}
          onClose={() => setSelectedService(null)}
          onRequireAuth={(srv) => {
            setPendingBookingService(srv);
            setSelectedService(null);
            openAuth('login');
          }}
          onBooked={async () => {
            if (user) {
              await fetchUserBookings(user);
            }
          }}
        />
      )}

      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          initialTab={authInitialTab}
          adminStatus={adminStatus}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
