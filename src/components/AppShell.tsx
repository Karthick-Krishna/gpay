import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, IndianRupee } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactAvatar } from './ContactAvatar';

const MAIN_TABS = new Set(['/', '/money', '/you']);

export const SubPageHeader: React.FC<{
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  backTo?: string;
}> = ({ title, subtitle, rightSlot, backTo }) => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-[var(--sp-bg)]/95 backdrop-blur-md px-2 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          type="button"
          onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          aria-label="Go back"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] transition-colors shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[19px] font-medium text-[var(--sp-text)] truncate">{title}</h1>
          {subtitle && (
            <p className="text-xs text-[var(--sp-text-muted)] truncate">{subtitle}</p>
          )}
        </div>
      </div>
      {rightSlot && <div className="flex items-center gap-1 shrink-0">{rightSlot}</div>}
    </header>
  );
};

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const { profile } = useApp();

  const showBottomNav = MAIN_TABS.has(location.pathname);

  const isWide =
    location.pathname.startsWith('/history') ||
    location.pathname.startsWith('/settings') ||
    location.pathname.startsWith('/bills') ||
    location.pathname.startsWith('/contacts') ||
    location.pathname.startsWith('/banks') ||
    location.pathname.startsWith('/autopay') ||
    location.pathname.startsWith('/rewards') ||
    location.pathname.startsWith('/help');

  return (
    <div className="min-h-dvh bg-[var(--sp-surface)] flex flex-col items-center">
      <main
        className={`w-full min-h-dvh bg-[var(--sp-bg)] lg:my-4 lg:min-h-[calc(100dvh-2rem)] lg:rounded-3xl lg:border lg:border-[var(--sp-border)] lg:shadow-sm overflow-x-hidden flex flex-col ${
          isWide ? 'max-w-[780px]' : 'max-w-[430px]'
        } ${showBottomNav ? 'pb-20' : ''}`}
      >
        <div className="flex-1">{children}</div>
      </main>

      {/* Exact 3-Tab Bottom Bar matching screenshots: Home | Money | You */}
      {showBottomNav && (
        <nav
          aria-label="Bottom navigation"
          className={`fixed bottom-0 lg:bottom-4 inset-x-0 mx-auto w-full z-40 bg-[var(--sp-bg)] border-t border-[var(--sp-border)]/70 lg:border lg:border-[var(--sp-border)] lg:rounded-b-3xl pb-safe ${
            isWide ? 'max-w-[780px]' : 'max-w-[430px]'
          }`}
        >
          <div className="max-w-[430px] mx-auto grid grid-cols-3 px-4 pt-2 pb-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-0.5 text-xs ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-5 py-1 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--sp-primary-container)]' : ''
                    }`}
                  >
                    <Home
                      className={`h-5 w-5 ${
                        isActive ? 'text-[var(--sp-primary)] fill-[var(--sp-primary)]' : ''
                      }`}
                    />
                  </div>
                  <span className="mt-1">Home</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/money"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-0.5 text-xs ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-5 py-1 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--sp-primary-container)]' : ''
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full border-[1.75px] flex items-center justify-center ${
                        isActive
                          ? 'bg-[var(--sp-primary)] border-[var(--sp-primary)] text-white'
                          : 'border-[var(--sp-text-muted)] text-[var(--sp-text-muted)]'
                      }`}
                    >
                      <IndianRupee className="h-3 w-3 stroke-[2.4]" />
                    </div>
                  </div>
                  <span className="mt-1">Money</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/you"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-0.5 text-xs ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-5 py-0.5 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--sp-primary-container)]' : ''
                    }`}
                  >
                    <ContactAvatar
                      initials={profile.avatarInitials}
                      color={profile.avatarColor}
                      image={profile.avatarImage}
                      size="xs"
                      className="!h-6 !w-6"
                    />
                  </div>
                  <span className="mt-1">You</span>
                </>
              )}
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
};
