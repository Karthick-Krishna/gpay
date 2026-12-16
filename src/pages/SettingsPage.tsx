import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronRight,
  HelpCircle,
  Info,
  Landmark,
  Lock,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Shield,
  Sliders,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeMode } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { BottomSheet } from '../components/BottomSheet';
import { formatDateTime } from '../utils/format';

const ToggleRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3.5 px-4">
    <div className="min-w-0">
      <p className="text-sm font-medium text-[var(--sp-text)]">{label}</p>
      {description && (
        <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`h-7 w-12 shrink-0 rounded-full p-1 transition-colors ${
        checked ? 'bg-[var(--sp-primary)]' : 'bg-[var(--sp-surface-3)]'
      }`}
    >
      <div
        className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const SettingsHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, profile, bankAccounts } = useApp();
  const primaryBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];

  const items = [
    {
      label: 'Bank account',
      subtitle: `${primaryBank?.bankName} ${primaryBank?.maskedAccount} • Payment methods`,
      icon: Landmark,
      to: '/banks',
    },
    {
      label: 'Personal info',
      subtitle: `${profile.name} • ${profile.email}`,
      icon: User,
      to: '/settings/personal',
    },
    {
      label: 'Privacy & security',
      subtitle: settings.appLockEnabled ? 'App lock enabled' : 'App lock, biometric & blocked list',
      icon: Shield,
      to: '/settings/privacy',
    },
    {
      label: 'Notifications',
      subtitle: 'Payments, bills, rewards & sound',
      icon: Bell,
      to: '/settings/notifications',
    },
    {
      label: 'Appearance & display',
      subtitle: `Theme: ${settings.theme}`,
      icon: Palette,
      to: '/settings/appearance',
    },
    {
      label: 'General',
      subtitle: 'Default bank, language, cache & reset',
      icon: Sliders,
      to: '/settings/general',
    },
    {
      label: 'Help & feedback',
      subtitle: 'FAQs, report issue & support chat',
      icon: HelpCircle,
      to: '/help',
    },
    {
      label: 'About',
      subtitle: 'Version, privacy policy & terms',
      icon: Info,
      to: '/settings/about',
    },
  ];

  return (
    <div>
      <SubPageHeader title="Settings" />
      <div className="px-4 pb-6 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.to}
              type="button"
              onClick={() => navigate(item.to)}
              className="w-full flex items-center justify-between gap-3 px-2 py-3.5 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-10 w-10 rounded-full bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[var(--sp-text)]">{item.label}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] truncate capitalize">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

const AVATAR_COLORS = ['#1A73E8', '#0F9D58', '#9334E6', '#D93025', '#E37400', '#00796B'];
const LANGUAGES = [
  'English (India)',
  'हिन्दी (Hindi)',
  'தமிழ் (Tamil)',
  'ಕನ್ನಡ (Kannada)',
  'मराठी (Marathi)',
  'తెలుగు (Telugu)',
  'বাংলা (Bengali)',
];

export const PersonalSettingsPage: React.FC = () => {
  const { profile, updateProfile, showToast } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [language, setLanguage] = useState(profile.language);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      language,
      avatarColor,
    });
    showToast('Personal details updated', 'success');
  };

  return (
    <div>
      <SubPageHeader title="Personal details" />
      <form onSubmit={handleSave} className="p-4 space-y-5">
        <div className="flex flex-col items-center gap-3 pt-2">
          <ContactAvatar
            initials={profile.avatarInitials}
            color={avatarColor}
            image={profile.avatarImage}
            size="xl"
          />
          <div className="flex items-center gap-2">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Select avatar color ${c}`}
                onClick={() => {
                  setAvatarColor(c);
                  updateProfile({ avatarColor: c });
                }}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  avatarColor === c ? 'border-[var(--sp-text)] scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="p-name" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Full Name
            </label>
            <input
              id="p-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            />
          </div>

          <div>
            <label htmlFor="p-phone" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Mobile Number
            </label>
            <input
              id="p-phone"
              type="text"
              readOnly
              value={profile.phone}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface-2)] px-3.5 py-2.5 text-sm text-[var(--sp-text-muted)]"
            />
          </div>

          <div>
            <label htmlFor="p-email" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Email Address
            </label>
            <input
              id="p-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            />
          </div>

          <div>
            <label htmlFor="p-lang" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Preferred Language
            </label>
            <select
              id="p-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 text-sm font-semibold sp-press"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
};

export const PrivacySecurityPage: React.FC = () => {
  const { settings, updateSettings, contacts, toggleBlockContact, showToast } = useApp();
  const blocked = contacts.filter((c) => c.isBlocked);

  return (
    <div>
      <SubPageHeader title="Privacy & security" />

      <div className="p-4 space-y-5">
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
          <ToggleRow
            label="Screen Lock"
            description="Require unlock when opening Google Pay"
            checked={settings.appLockEnabled}
            onChange={(v) => {
              updateSettings({ appLockEnabled: v });
              showToast(v ? 'App lock enabled' : 'App lock disabled');
            }}
          />
          <ToggleRow
            label="Biometric Unlock"
            description="Use fingerprint or face unlock"
            checked={settings.biometricEnabled}
            onChange={(v) => updateSettings({ biometricEnabled: v })}
          />
          <ToggleRow
            label="Screen Privacy"
            description="Hide balances in app switcher preview"
            checked={settings.screenPrivacyEnabled}
            onChange={(v) => updateSettings({ screenPrivacyEnabled: v })}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            updateSettings({ appLockEnabled: true });
            window.location.reload();
          }}
          className="w-full rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] py-2.5 text-xs font-semibold text-[var(--sp-text)] flex items-center justify-center gap-2"
        >
          <Lock className="h-3.5 w-3.5 text-[var(--sp-primary)]" />
          Preview Lock Screen Now
        </button>

        {/* Permissions */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)] mb-2 px-1">
            App Permissions
          </h2>
          <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
            <ToggleRow
              label="Camera Access"
              description="Used for QR code scanning"
              checked={settings.permissions.camera}
              onChange={(v) =>
                updateSettings({ permissions: { ...settings.permissions, camera: v } })
              }
            />
            <ToggleRow
              label="Contacts Access"
              description="Find friends on UPI"
              checked={settings.permissions.contacts}
              onChange={(v) =>
                updateSettings({ permissions: { ...settings.permissions, contacts: v } })
              }
            />
            <ToggleRow
              label="Location Access"
              description="Nearby merchants discovery"
              checked={settings.permissions.location}
              onChange={(v) =>
                updateSettings({ permissions: { ...settings.permissions, location: v } })
              }
            />
            <ToggleRow
              label="Notifications Permission"
              description="Transaction & bill alerts"
              checked={settings.permissions.notifications}
              onChange={(v) =>
                updateSettings({ permissions: { ...settings.permissions, notifications: v } })
              }
            />
          </div>
        </section>

        {/* Blocked Contacts */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)] mb-2 px-1">
            Blocked Contacts ({blocked.length})
          </h2>
          {blocked.length === 0 ? (
            <div className="rounded-2xl border border-[var(--sp-border)] p-4 text-xs text-[var(--sp-text-muted)]">
              No blocked contacts. You can block/unblock from any contact’s page.
            </div>
          ) : (
            <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60">
              {blocked.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--sp-text)]">{c.name}</p>
                    <p className="text-xs text-[var(--sp-text-muted)]">{c.upiId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleBlockContact(c.id);
                      showToast(`${c.name} unblocked`);
                    }}
                    className="rounded-full border border-[var(--sp-border)] px-3 py-1 text-xs font-semibold text-[var(--sp-primary)]"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export const NotificationSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useApp();

  return (
    <div>
      <SubPageHeader title="Notification settings" />
      <div className="p-4">
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
          <ToggleRow
            label="Payment Notifications"
            description="Instant alerts for money sent & received"
            checked={settings.notifications.payments}
            onChange={(v) =>
              updateSettings({ notifications: { ...settings.notifications, payments: v } })
            }
          />
          <ToggleRow
            label="Promotional Offers"
            description="Merchant deals & partner discounts"
            checked={settings.notifications.promotional}
            onChange={(v) =>
              updateSettings({ notifications: { ...settings.notifications, promotional: v } })
            }
          />
          <ToggleRow
            label="Recharge Notifications"
            description="Plan expiry & prepaid recharge updates"
            checked={settings.notifications.recharges}
            onChange={(v) =>
              updateSettings({ notifications: { ...settings.notifications, recharges: v } })
            }
          />
          <ToggleRow
            label="Bill Reminders"
            description="Upcoming electricity, broadband & gas dues"
            checked={settings.notifications.billReminders}
            onChange={(v) =>
              updateSettings({ notifications: { ...settings.notifications, billReminders: v } })
            }
          />
          <ToggleRow
            label="Rewards Notifications"
            description="New scratch cards & cashback alerts"
            checked={settings.notifications.rewards}
            onChange={(v) =>
              updateSettings({ notifications: { ...settings.notifications, rewards: v } })
            }
          />
          <ToggleRow
            label="Sound & Vibration"
            description="Payment chime & haptic confirmation"
            checked={settings.notifications.soundAndVibration}
            onChange={(v) =>
              updateSettings({
                notifications: { ...settings.notifications, soundAndVibration: v },
              })
            }
          />
        </div>
      </div>
    </div>
  );
};

export const NotificationsInboxPage: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

  return (
    <div>
      <SubPageHeader
        title="Notifications"
        rightSlot={
          <button
            type="button"
            onClick={() => navigate('/settings/notifications')}
            className="text-xs font-semibold text-[var(--sp-primary)] px-2"
          >
            Preferences
          </button>
        }
      />

      <div className="p-4 space-y-3">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sp-primary)]"
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        </div>

        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                if (n.route) navigate(n.route);
              }}
              className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                n.read
                  ? 'border-[var(--sp-border)] bg-[var(--sp-bg)]'
                  : 'border-[var(--sp-primary)]/40 bg-[var(--sp-primary-container)]/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--sp-text)]">{n.title}</p>
                {!n.read && <span className="h-2 w-2 rounded-full bg-[var(--sp-primary)] mt-1.5 shrink-0" />}
              </div>
              <p className="text-xs text-[var(--sp-text-muted)] mt-1">{n.body}</p>
              <p className="text-[11px] text-[var(--sp-text-subtle)] mt-1.5">
                {formatDateTime(n.timestamp)}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AppearanceSettingsPage: React.FC = () => {
  const { settings, updateSettings, showToast } = useApp();

  const themes: { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Light theme', icon: Sun },
    { id: 'dark', label: 'Dark theme', icon: Moon },
    { id: 'system', label: 'System default', icon: Monitor },
  ];

  return (
    <div>
      <SubPageHeader title="Appearance" subtitle="Theme & Display Preferences" />
      <div className="p-4 space-y-5">
        <div className="grid grid-cols-3 gap-2.5">
          {themes.map((t) => {
            const Icon = t.icon;
            const active = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  updateSettings({ theme: t.id });
                  showToast(`Theme switched to ${t.label}`, 'success');
                }}
                className={`rounded-2xl border p-4 flex flex-col items-center gap-2 text-center transition-colors ${
                  active
                    ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                    : 'border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-semibold">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
          <ToggleRow
            label="Compact List Density"
            description="Fit more transactions on screen"
            checked={settings.compactDensity}
            onChange={(v) => updateSettings({ compactDensity: v })}
          />
          <ToggleRow
            label="Reduce Animations"
            description="Minimize motion transitions"
            checked={settings.reduceMotion}
            onChange={(v) => updateSettings({ reduceMotion: v })}
          />
        </div>
      </div>
    </div>
  );
};

export const GeneralSettingsPage: React.FC = () => {
  const {
    profile,
    updateProfile,
    bankAccounts,
    settings,
    updateSettings,
    setDefaultBank,
    clearDemoCache,
    resetDemoApp,
    showToast,
  } = useApp();

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  return (
    <div>
      <SubPageHeader title="General settings" />
      <div className="p-4 space-y-5">
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 space-y-4">
          <div>
            <label htmlFor="g-lang" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              App Language
            </label>
            <select
              id="g-lang"
              value={profile.language}
              onChange={(e) => {
                updateProfile({ language: e.target.value });
                showToast(`Language set to ${e.target.value}`);
              }}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="g-bank" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Default Payment Account
            </label>
            <select
              id="g-bank"
              value={settings.defaultBankAccountId}
              onChange={(e) => setDefaultBank(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            >
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bankName} {b.maskedAccount}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="g-note" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Default Payment Note (Optional)
            </label>
            <input
              id="g-note"
              type="text"
              value={settings.defaultPaymentNote}
              onChange={(e) => updateSettings({ defaultPaymentNote: e.target.value })}
              placeholder="e.g. Sent via Google Pay"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={clearDemoCache}
            className="w-full rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] py-3 px-4 text-sm font-medium text-[var(--sp-text)] flex items-center justify-center gap-2 hover:bg-[var(--sp-surface-2)]"
          >
            <Trash2 className="h-4 w-4 text-[var(--sp-text-muted)]" />
            Clear Cache
          </button>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="w-full rounded-full border border-[var(--sp-danger)]/40 bg-[var(--sp-danger-bg)]/30 py-3 px-4 text-sm font-semibold text-[var(--sp-danger)] flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset App Data
          </button>
        </div>
      </div>

      <BottomSheet
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset app data?"
        subtitle="Restores default contacts, balances, and transactions"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--sp-text-muted)] leading-relaxed">
            This will clear all local changes made in this browser and restore the initial sample dataset.
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoApp();
                setResetConfirmOpen(false);
              }}
              className="flex-1 rounded-full bg-[var(--sp-danger)] text-white py-2.5 text-sm font-semibold"
            >
              Reset Everything
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};

export const AboutAppPage: React.FC = () => {
  const [legalSheet, setLegalSheet] = useState<'privacy' | 'terms' | null>(null);

  return (
    <div>
      <SubPageHeader title="About" />
      <div className="p-5 space-y-5">
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-6 flex flex-col items-center text-center space-y-3">
          <div className="h-14 w-14 rounded-2xl bg-[#0B57D0] text-white flex items-center justify-center text-2xl font-bold">
            G
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--sp-text)]">Google Pay</h2>
            <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
              Version 245.1.4 • Web
            </p>
          </div>
          <p className="text-xs text-[var(--sp-text-muted)] leading-relaxed max-w-sm">
            Fast, simple, and secure UPI payments, bill payments, mobile recharges, and rewards.
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setLegalSheet('privacy')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <span>Privacy Policy</span>
            <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
          </button>
          <button
            type="button"
            onClick={() => setLegalSheet('terms')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <span>Terms & Conditions</span>
            <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
          </button>
        </div>
      </div>

      <BottomSheet
        open={Boolean(legalSheet)}
        onClose={() => setLegalSheet(null)}
        title={legalSheet === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      >
        <div className="space-y-3 text-xs text-[var(--sp-text-muted)] leading-relaxed">
          <p>
            {legalSheet === 'privacy'
              ? 'Your profile, preferences, and transaction data are stored locally in your browser storage.'
              : 'This web application runs locally for interactive UPI payment workflows without real bank connectivity.'}
          </p>
        </div>
      </BottomSheet>
    </div>
  );
};
