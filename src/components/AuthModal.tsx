import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AdminStatus, UserPublic } from '../types/domain';
import { api, setAuthToken } from '../lib/api';

export type AuthTab = 'login' | 'register' | 'setup-admin';

interface AuthModalProps {
  isOpen: boolean;
  initialTab: AuthTab;
  adminStatus: AdminStatus;
  onClose: () => void;
  onAuthenticated: (user: UserPublic) => void;
}

export function AuthModal({
  isOpen,
  initialTab,
  adminStatus,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const canSetupAdmin = !adminStatus.hasAdmin && !adminStatus.envAdminConfigured;
  const resolvedInitial: AuthTab =
    initialTab === 'setup-admin' && !canSetupAdmin ? 'login' : initialTab;

  const [tab, setTab] = useState<AuthTab>(resolvedInitial);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let response;
      if (tab === 'login') {
        response = await api.login({ email: email.trim(), password });
      } else if (tab === 'register') {
        response = await api.register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
      } else {
        response = await api.setupAdmin({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
      }
      setAuthToken(response.token);
      onAuthenticated(response.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2
            id="auth-modal-title"
            className="font-display text-2xl font-semibold text-[#111827]"
          >
            {tab === 'login'
              ? 'Sign in'
              : tab === 'register'
              ? 'Create account'
              : 'Set up admin account'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === 'login'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === 'register'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Register
            </button>
            {canSetupAdmin && (
              <button
                type="button"
                onClick={() => {
                  setTab('setup-admin');
                  setError('');
                }}
                className={`flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  tab === 'setup-admin'
                    ? 'bg-white text-[#0F4C3A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#111827]'
                }`}
              >
                Admin setup
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {tab === 'setup-admin' && (
            <p className="rounded-md border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-xs leading-relaxed text-[#475569]">
              First-run setup: claim the administrator account for managing services and bookings.
              This form locks automatically after one admin is created.
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          {tab !== 'login' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#111827]">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Karthik Raman"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-[#111827]">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          {tab !== 'login' && (
            <div>
              <label htmlFor="auth-phone" className="block text-sm font-medium text-[#111827]">
                Phone number (optional)
              </label>
              <input
                id="auth-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-[#111827]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={tab === 'setup-admin' ? 8 : 6}
              placeholder={tab === 'setup-admin' ? 'Minimum 8 characters' : 'Minimum 6 characters'}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-md bg-[#0F4C3A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A3729] disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : tab === 'login'
              ? 'Sign in'
              : tab === 'register'
              ? 'Create account'
              : 'Create admin account'}
          </button>
        </form>
      </div>
    </div>
  );
}
