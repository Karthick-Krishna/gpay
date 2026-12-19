import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  HelpCircle,
  Landmark,
  MoreVertical,
  QrCode,
  ScanFace,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BankLogo } from '../components/BankLogo';
import { BottomSheet } from '../components/BottomSheet';

const UpiNumberSquareIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5.5 h-5.5 text-[#0B57D0] dark:text-[#A8C7FA]" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.9" />
    <path
      d="M9 8.5v4.2a3 3 0 0 0 6 0V8.5"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

const CheckBalanceWalletIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5.5 h-5.5 text-[#0B57D0] dark:text-[#A8C7FA]" fill="none" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M15 10h6v4h-6a2 2 0 0 1 0-4Z" stroke="currentColor" strokeWidth="1.7" />
    <path d="M7.5 10h4M7.5 12h4M9.2 10c1.1 0 1.7.5 1.7 1.15S10.3 12 9.2 12H8l2.5 2.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BankAccountDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { bankId } = useParams<{ bankId: string }>();
  const {
    profile,
    bankAccounts,
    settings,
    setDefaultBank,
    removeDemoBankAccount,
    updateSettings,
    showToast,
  } = useApp();

  const bank =
    bankAccounts.find((b) => b.id === bankId) ??
    bankAccounts.find((b) => b.isDefault) ??
    bankAccounts[0];

  const [menuOpen, setMenuOpen] = useState(false);
  const [intlOpen, setIntlOpen] = useState(false);
  const [intlEnabled, setIntlEnabled] = useState(false);
  const [intlDays, setIntlDays] = useState<7 | 30 | 90>(30);

  const [pinSheetOpen, setPinSheetOpen] = useState(false);
  const [cardLast6, setCardLast6] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinStep, setPinStep] = useState<'card' | 'set' | 'done'>('card');

  const [faceIdOpen, setFaceIdOpen] = useState(false);

  if (!bank) {
    return null;
  }

  const last4 = bank.maskedAccount.replace(/[^0-9]/g, '').slice(-4) || '9001';
  const cleanPhone = profile.phone.replace(/\D/g, '').slice(-10);
  const formattedPhone =
    cleanPhone.length === 10
      ? `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}`
      : profile.phone;
  const displayHolderName =
    bank.holderName.trim().toLowerCase() === 'karthick'
      ? 'KARTHICK KRISHNA M S'
      : bank.holderName.toUpperCase();

  const handleExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    setCardExpiry(digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  };

  const handlePinVerifyCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardLast6.replace(/\D/g, '').length !== 6) {
      showToast('Enter last 6 digits of your debit card', 'error');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
      showToast('Enter valid expiry date (MM/YY)', 'error');
      return;
    }
    setPinStep('set');
  };

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.replace(/\D/g, '').length !== bank.upiPinLength) {
      showToast(`Enter a ${bank.upiPinLength}-digit UPI PIN`, 'error');
      return;
    }
    setPinStep('done');
    showToast(`UPI PIN updated for ${bank.bankName}`, 'success');
  };

  const handleClose = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) {
      navigate(-1);
    } else {
      navigate('/banks', { replace: true });
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] pb-6">
      {/* Top Bar matching uploaded image: X  Payment method ...  ⋮ */}
      <header className="px-2 pt-3 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
          >
            <X className="h-6 w-6 stroke-[1.7]" />
          </button>
          <h1 className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
            Payment method details
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      {/* Bank Summary Header */}
      <div className="px-5 pt-4">
        <div className="flex items-start gap-4">
          <BankLogo
            bank={bank}
            variant="card-chip"
            className="w-[76px] h-[50px] !rounded-md"
          />
          <div className="min-w-0">
            <p className="text-[17px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
              {bank.bankName}
              <br />
              {last4}
            </p>
            <p className="text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)] mt-0.5">
              {bank.accountType} account
            </p>
            {bank.isDefault && (
              <p className="text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                Primary
              </p>
            )}
          </div>
        </div>

        {/* Account Information Section */}
        <div className="mt-7 pb-5 border-b border-[#E0E2E0] dark:border-[var(--sp-border)]">
          <h2 className="text-[17px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Account information
          </h2>
          <p className="mt-1.5 text-[14.5px] text-[#1F1F1F] dark:text-[var(--sp-text)] tracking-wide">
            {displayHolderName}
          </p>
          <p className="mt-0.5 text-[14.5px] text-[#1F1F1F] dark:text-[var(--sp-text)]">
            {formattedPhone}
          </p>
        </div>
      </div>

      {/* Action Menu Rows matching exact screenshot order */}
      <nav aria-label="Account management actions" className="px-2 pt-2 space-y-0.5">
        <button
          type="button"
          onClick={() => navigate(`/upi-ids?bankId=${bank.id}`)}
          className="w-full px-3.5 py-3.5 flex items-center gap-4 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <Landmark className="h-5.5 w-5.5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0 stroke-[1.8]" />
          <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Manage UPI IDs
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate(`/upi-ids?tab=numbers&bankId=${bank.id}`)}
          className="w-full px-3.5 py-3.5 flex items-center gap-4 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <span className="shrink-0">
            <UpiNumberSquareIcon />
          </span>
          <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Manage UPI numbers
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIntlOpen(true)}
          className="w-full px-3.5 py-3.5 flex items-center justify-between gap-3 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <span className="flex items-center gap-4 min-w-0">
            <Globe className="h-5.5 w-5.5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0 stroke-[1.8]" />
            <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
              Manage international payments
            </span>
          </span>
          {intlEnabled && (
            <span className="rounded-full bg-[#E6F4EA] text-[#137333] px-2.5 py-0.5 text-[11px] font-medium shrink-0">
              Active
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/my-qr')}
          className="w-full px-3.5 py-3.5 flex items-center gap-4 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <QrCode className="h-5.5 w-5.5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0 stroke-[1.8]" />
          <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Display QR code
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPinStep('card');
            setCardLast6('');
            setCardExpiry('');
            setNewPin('');
            setPinSheetOpen(true);
          }}
          className="w-full px-3.5 py-3.5 flex items-center gap-4 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <HelpCircle className="h-5.5 w-5.5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0 stroke-[1.8]" />
          <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Forgot UPI PIN
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate(`/check-balance/${bank.id}`)}
          className="w-full px-3.5 py-3.5 flex items-center gap-4 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <span className="shrink-0">
            <CheckBalanceWalletIcon />
          </span>
          <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Check balance
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFaceIdOpen(true)}
          className="w-full px-3.5 py-3.5 flex items-center justify-between gap-3 text-left rounded-2xl hover:bg-[var(--sp-surface)] sp-press"
        >
          <span className="flex items-center gap-4 min-w-0">
            <ScanFace className="h-5.5 w-5.5 text-[#0B57D0] dark:text-[#A8C7FA] shrink-0 stroke-[1.8]" />
            <span className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
              Manage face ID
            </span>
          </span>
          <span className="rounded-full bg-[#0B57D0] text-white px-2.5 py-0.5 text-[11.5px] font-medium shrink-0">
            New
          </span>
        </button>
      </nav>

      {/* International UPI Payments Sheet */}
      <BottomSheet
        open={intlOpen}
        onClose={() => setIntlOpen(false)}
        title="UPI International"
        subtitle={`Pay merchants abroad via ${bank.bankName} ••••${last4}`}
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 text-xs text-[var(--sp-text-muted)] space-y-1.5">
            <p className="text-sm font-medium text-[var(--sp-text)]">
              Supported countries &amp; QR networks
            </p>
            <p>
              Scan and pay UPI Global QR merchants in Singapore, UAE, France, Sri Lanka, Mauritius, Nepal, and Bhutan.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--sp-text-muted)] mb-2">
              Activation validity
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([7, 30, 90] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setIntlDays(days)}
                  className={`py-2 rounded-xl text-xs font-medium border ${
                    intlDays === days
                      ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                      : 'border-[var(--sp-border)] text-[var(--sp-text)]'
                  }`}
                >
                  {days} days
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !intlEnabled;
              setIntlEnabled(next);
              showToast(
                next
                  ? `UPI International activated for ${intlDays} days`
                  : 'UPI International deactivated',
                next ? 'success' : 'default'
              );
              setIntlOpen(false);
            }}
            className={`w-full h-11 rounded-full text-sm font-medium sp-press ${
              intlEnabled
                ? 'border border-[var(--sp-danger)] text-[var(--sp-danger)]'
                : 'bg-[#0B57D0] text-white'
            }`}
          >
            {intlEnabled ? 'Deactivate international payments' : `Activate for ${intlDays} days`}
          </button>
        </div>
      </BottomSheet>

      {/* Forgot / Reset UPI PIN Sheet */}
      <BottomSheet
        open={pinSheetOpen}
        onClose={() => setPinSheetOpen(false)}
        title="Reset UPI PIN"
        subtitle={`${bank.bankName} ••••${last4}`}
      >
        {pinStep === 'card' && (
          <form onSubmit={handlePinVerifyCard} className="space-y-4">
            <p className="text-xs text-[var(--sp-text-muted)]">
              Enter the last 6 digits and expiry date of your {bank.shortName} debit card to reset your {bank.upiPinLength}-digit UPI PIN.
            </p>
            <div>
              <label htmlFor="pin-card-last6" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                Last 6 digits of debit card
              </label>
              <input
                id="pin-card-last6"
                type="tel"
                inputMode="numeric"
                maxLength={6}
                required
                value={cardLast6}
                onChange={(e) => setCardLast6(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-base tracking-widest text-[var(--sp-text)]"
              />
            </div>
            <div>
              <label htmlFor="pin-card-exp" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                Valid thru (MM/YY)
              </label>
              <input
                id="pin-card-exp"
                type="tel"
                inputMode="numeric"
                maxLength={5}
                required
                value={cardExpiry}
                onChange={(e) => handleExpiryInput(e.target.value)}
                placeholder="MM/YY"
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-base text-[var(--sp-text)]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-sm font-medium sp-press"
            >
              Verify debit card
            </button>
          </form>
        )}

        {pinStep === 'set' && (
          <form onSubmit={handlePinSave} className="space-y-4">
            <p className="text-xs text-[var(--sp-text-muted)]">
              Enter your new {bank.upiPinLength}-digit UPI PIN for {bank.bankName}.
            </p>
            <div>
              <label htmlFor="new-upi-pin" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                New {bank.upiPinLength}-digit UPI PIN
              </label>
              <input
                id="new-upi-pin"
                type="password"
                inputMode="numeric"
                maxLength={bank.upiPinLength}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, bank.upiPinLength))}
                placeholder={`Enter ${bank.upiPinLength} digits`}
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-base tracking-widest text-[var(--sp-text)]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-sm font-medium sp-press"
            >
              Set UPI PIN
            </button>
          </form>
        )}

        {pinStep === 'done' && (
          <div className="py-3 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-medium text-[var(--sp-text)]">UPI PIN updated</p>
              <p className="text-xs text-[var(--sp-text-muted)] mt-1">
                Your new UPI PIN for {bank.bankName} ••••{last4} is ready to use.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPinSheetOpen(false)}
              className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-sm font-medium"
            >
              Done
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Manage Face ID Sheet */}
      <BottomSheet
        open={faceIdOpen}
        onClose={() => setFaceIdOpen(false)}
        title="Manage face ID"
        subtitle="Use Face ID / biometrics for UPI payments"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#0B57D0] shrink-0 mt-0.5" />
            <p className="text-xs text-[var(--sp-text-muted)] leading-relaxed">
              Authorize UPI Lite, balance checks, and eligible low-value payments using your device Face ID instead of entering your UPI PIN every time.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !settings.biometricEnabled;
              updateSettings({ biometricEnabled: next });
              showToast(
                next ? 'Face ID enabled for UPI' : 'Face ID disabled',
                next ? 'success' : 'default'
              );
              setFaceIdOpen(false);
            }}
            className={`w-full h-11 rounded-full text-sm font-medium sp-press ${
              settings.biometricEnabled
                ? 'border border-[var(--sp-border)] text-[var(--sp-text)]'
                : 'bg-[#0B57D0] text-white'
            }`}
          >
            {settings.biometricEnabled ? 'Disable Face ID' : 'Enable Face ID'}
          </button>
        </div>
      </BottomSheet>

      {/* Overflow Menu (Set Primary / Remove Account) */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Account options">
        <div className="space-y-1">
          {!bank.isDefault && (
            <button
              type="button"
              onClick={() => {
                setDefaultBank(bank.id);
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
            >
              Set as primary account
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Help &amp; feedback
          </button>
          <button
            type="button"
            onClick={() => {
              const ok = removeDemoBankAccount(bank.id);
              setMenuOpen(false);
              if (ok) navigate('/banks', { replace: true });
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-danger)] flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" /> Remove account
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
