import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ServiceCategory, UserPublic } from '../types/domain';

export type ActivePage = 'discover' | 'bookings' | 'admin';

interface HeaderProps {
  activePage: ActivePage;
  activeCategory: ServiceCategory | 'all';
  user: UserPublic | null;
  onNavigateDiscover: (category?: ServiceCategory | 'all') => void;
  onNavigateBookings: () => void;
  onNavigateAdmin: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function Header({
  activePage,
  activeCategory,
  user,
  onNavigateDiscover,
  onNavigateBookings,
  onNavigateAdmin,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm transition-colors duration-150 pb-0.5 ${
      active
        ? 'font-semibold text-[#111827] border-b border-[#0F4C3A]'
        : 'font-medium text-[#64748B] hover:text-[#111827] border-b border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigateDiscover('all');
            setMobileOpen(false);
          }}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-2xl font-semibold tracking-tight text-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]"
        >
          Reservia
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex"
        >
          <button
            type="button"
            onClick={() => onNavigateDiscover('barber')}
            className={`cursor-pointer ${linkClass(activePage === 'discover' && activeCategory === 'barber')}`}
          >
            Barber Shops
          </button>
          <button
            type="button"
            onClick={() => onNavigateDiscover('hotel')}
            className={`cursor-pointer ${linkClass(activePage === 'discover' && activeCategory === 'hotel')}`}
          >
            Hotels
          </button>
          <button
            type="button"
            onClick={() => onNavigateDiscover('hall')}
            className={`cursor-pointer ${linkClass(activePage === 'discover' && activeCategory === 'hall')}`}
          >
            Function Halls
          </button>
          {user && (
            <button
              type="button"
              onClick={onNavigateBookings}
              className={`cursor-pointer ${linkClass(activePage === 'bookings')}`}
            >
              My Bookings
            </button>
          )}
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className={`cursor-pointer ${linkClass(activePage === 'admin')}`}
            >
              Admin Panel
            </button>
          )}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-[#111827] transition-colors duration-150 hover:border-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] md:inline-flex"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0A3729] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] focus-visible:ring-offset-2 md:inline-flex"
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#111827] hover:bg-[#F3F4F6] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                onNavigateDiscover('barber');
                setMobileOpen(false);
              }}
              className="py-1.5 text-left text-sm font-medium text-[#111827]"
            >
              Barber Shops
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateDiscover('hotel');
                setMobileOpen(false);
              }}
              className="py-1.5 text-left text-sm font-medium text-[#111827]"
            >
              Hotels
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateDiscover('hall');
                setMobileOpen(false);
              }}
              className="py-1.5 text-left text-sm font-medium text-[#111827]"
            >
              Function Halls
            </button>
            {user && (
              <button
                type="button"
                onClick={() => {
                  onNavigateBookings();
                  setMobileOpen(false);
                }}
                className="py-1.5 text-left text-sm font-medium text-[#111827]"
              >
                My Bookings
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onNavigateAdmin();
                  setMobileOpen(false);
                }}
                className="py-1.5 text-left text-sm font-medium text-[#0F4C3A]"
              >
                Admin Panel
              </button>
            )}
            <div className="mt-2 border-t border-[#E5E7EB] pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="w-full rounded-md border border-[#D1D5DB] px-4 py-2.5 text-sm font-medium text-[#111827]"
                >
                  Sign out ({user.name})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth();
                    setMobileOpen(false);
                  }}
                  className="w-full rounded-md bg-[#0F4C3A] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Sign in or register
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
