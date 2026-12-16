import React from 'react';
import { Fingerprint, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AppLockOverlay: React.FC = () => {
  const { isAppLocked, unlockApp, settings, profile } = useApp();

  if (!isAppLocked) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[var(--sp-bg)] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xs w-full flex flex-col items-center">
        <div className="h-12 w-12 rounded-2xl bg-[#0B57D0] text-white flex items-center justify-center text-2xl font-bold">
          G
        </div>
        <h1 className="mt-4 text-xl font-bold text-[var(--sp-text)]">Google Pay is locked</h1>
        <p className="mt-1 text-sm text-[var(--sp-text-muted)]">
          Unlock to continue as {profile.name}
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 w-full">
          <button
            type="button"
            onClick={unlockApp}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 px-6 font-semibold shadow-sm hover:opacity-95 sp-press"
          >
            {settings.biometricEnabled ? (
              <>
                <Fingerprint className="h-5 w-5" />
                Unlock with Biometric
              </>
            ) : (
              <>
                <Lock className="h-5 w-5" />
                Unlock
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
