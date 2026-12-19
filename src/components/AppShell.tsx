import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, IndianRupee } from 'lucide-react';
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

  const handleBack = () => {
    if (backTo) {
      navigate(backTo, { replace: true });
      return;
    }
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) {
      navigate(-1);
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--sp-bg)] px-2 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] transition-colors shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[19px] font-bold text-[var(--sp-text)] truncate">{title}</h1>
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

  return (
    <div className="min-h-dvh bg-[#EFF2F6] dark:bg-[#0B0C0E] flex flex-col items-center">
      <main
        className={`w-full max-w-[430px] min-h-dvh bg-[var(--sp-bg)] shadow-[0_0_28px_rgba(0,0,0,0.08)] overflow-x-clip flex flex-col ${
          showBottomNav ? 'pb-12' : ''
        }`}
      >
        <div className="flex-1">{children}</div>
      </main>

      {/* Mobile 3-Tab Bottom Bar: Home | Money | You */}
      {showBottomNav && (
        <nav
          aria-label="Bottom navigation"
          className="fixed bottom-0 inset-x-0 mx-auto w-full max-w-[430px] z-40 bg-[var(--sp-bg)] border-t border-[var(--sp-border)]/70"
        >
          <div className="grid grid-cols-3 px-4 pt-1 pb-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center text-[11px] leading-none ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-4 py-0.5 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--sp-primary-container)]' : ''
                    }`}
                  >
                    {isActive ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 text-[#041E49] dark:text-[#C2E7FF]"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7H4Z" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 text-[var(--sp-text-muted)]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4 20.5V9.5L12 3.5l8 6v11h-5.5v-6.5h-5v6.5H4Z" />
                      </svg>
                    )}
                  </div>
                  <span className="mt-0.5">Home</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/money"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center text-[11px] leading-none ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-4 py-0.5 rounded-full transition-colors ${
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
                  <span className="mt-0.5">Money</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/you"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center text-[11px] leading-none ${
                  isActive
                    ? 'text-[var(--sp-text)] font-semibold'
                    : 'text-[var(--sp-text-muted)] font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`px-4 py-0.5 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--sp-primary-container)]' : ''
                    }`}
                  >
                    <ContactAvatar
                      initials={profile.avatarInitials}
                      color={profile.avatarColor}
                      image={profile.avatarImage}
                      size="xs"
                      className="!h-5 !w-5"
                      circleClassName="!text-[11px]"
                    />
                  </div>
                  <span className="mt-0.5">You</span>
                </>
              )}
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
};
