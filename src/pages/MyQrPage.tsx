import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Check,
  ChevronLeft,
  Copy,
  Download,
  MoreVertical,
  QrCode,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactAvatar } from '../components/ContactAvatar';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

const CenterQrRibbonBadge: React.FC = () => (
  <div className="h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center border border-[#F0F2F5]">
    <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
      {/* Blue left diagonal ribbon */}
      <rect
        x="11"
        y="9"
        width="7.5"
        height="19"
        rx="3.75"
        transform="rotate(35 14.75 18.5)"
        fill="#4285F4"
      />
      {/* Green upper-middle ribbon */}
      <rect
        x="17.5"
        y="7.5"
        width="7.5"
        height="18"
        rx="3.75"
        transform="rotate(35 21.25 16.5)"
        fill="#34A853"
      />
      {/* Yellow lower-middle ribbon */}
      <rect
        x="15"
        y="14.5"
        width="7.5"
        height="18"
        rx="3.75"
        transform="rotate(35 18.75 23.5)"
        fill="#FBBC04"
      />
      {/* Red right diagonal ribbon */}
      <rect
        x="21.5"
        y="12"
        width="7.5"
        height="19"
        rx="3.75"
        transform="rotate(35 25.25 21.5)"
        fill="#EA4335"
      />
    </svg>
  </div>
);

const SmallBankChip: React.FC<{ shortName: string; accentColor: string }> = ({
  shortName,
  accentColor,
}) => (
  <div className="inline-flex items-center justify-center rounded bg-white border border-[#E0E2E0] px-2 py-1 h-7 min-w-[44px]">
    {shortName === 'HSBC' ? (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <path
          fill="#DB0011"
          d="m24 12.007-5.996 5.997V5.996L24 12.007zm-5.996-6.01H6.01l5.996 6.01 5.997-6.01zM0 12.006l6.01 5.997V5.996L0 12.007zm6.01 5.997h11.994l-5.997-5.997-5.996 5.997z"
        />
      </svg>
    ) : shortName === 'IOB' ? (
      <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M11 8L16 13L11 18L6 13L11 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 8L26 13L21 18L16 13L21 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M11 16L16 21L11 26L6 21L11 16Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 16L26 21L21 26L16 21L21 16Z" stroke="#0089D0" strokeWidth="2.2" />
      </svg>
    ) : (
      <span className="text-[10px] font-bold" style={{ color: accentColor }}>
        {shortName}
      </span>
    )}
  </div>
);

export const MyQrPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, bankAccounts, showToast } = useApp();

  const primaryBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [requestAmount, setRequestAmount] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [amountSheetOpen, setAmountSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const upiUri = (() => {
    const params = new URLSearchParams({
      pa: profile.primaryUpiId,
      pn: profile.name,
      cu: 'INR',
    });
    if (requestAmount && Number(requestAmount) > 0) {
      params.set('am', requestAmount);
    }
    return `upi://pay?${params.toString()}`;
  })();

  useEffect(() => {
    QRCode.toDataURL(upiUri, {
      width: 520,
      margin: 1,
      color: {
        dark: '#1F1F1F',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [upiUri]);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(profile.primaryUpiId);
    setCopied(true);
    showToast('UPI ID copied', 'success');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${profile.name.replace(/\s+/g, '_')}_UPI_QR.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('QR code downloaded', 'success');
  };

  const handleShareQr = async () => {
    const text = `Pay ${profile.name} via UPI: ${profile.primaryUpiId}${
      requestAmount ? ` (${formatINR(Number(requestAmount))})` : ''
    }`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${profile.name} UPI QR`, text });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard?.writeText(text);
    showToast('Payment details copied to share', 'success');
  };

  const last4 = primaryBank?.maskedAccount.replace(/[^0-9]/g, '').slice(-4) || '9001';

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
      <div>
        {/* Minimal Header matching Image 2: < on left, Download + ⋮ on right */}
        <header className="px-2 pt-3 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDownloadQr}
              aria-label="Download QR code"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
            >
              <Download className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More options"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Centered Soft Lavender-Grey QR Card matching Image 2 */}
        <div className="px-5 pt-2">
          <div className="rounded-[24px] bg-[#F0F4FA] dark:bg-[var(--sp-surface)] px-5 py-6 flex flex-col items-center text-center">
            <div className="flex items-center gap-2.5">
              <ContactAvatar
                initials={profile.avatarInitials}
                color={profile.avatarColor}
                image={profile.avatarImage}
                size="xs"
                className="!h-8 !w-8 !text-base !font-normal"
              />
              <span className="text-[22px] font-normal text-[var(--sp-text)]">
                {profile.name}
              </span>
            </div>

            {requestAmount && Number(requestAmount) > 0 && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#D3E3FD] text-[#041E49] px-3 py-0.5 text-xs font-medium">
                Amount: {formatINR(Number(requestAmount))}
                <button
                  type="button"
                  onClick={() => setRequestAmount('')}
                  className="underline"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Scannable QR with Center Ribbon Badge */}
            <div className="mt-5 relative bg-white p-2 rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code for ${profile.name}`}
                  className="w-56 h-56 block"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center">
                  <QrCode className="h-16 w-16 text-[#747775]" />
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <CenterQrRibbonBadge />
              </div>
            </div>

            <p className="mt-4 text-[13px] text-[var(--sp-text-muted)]">
              Scan to pay with any UPI app
            </p>

            {/* Bank Badge & Name matching Image 2 */}
            <div className="mt-5 w-full max-w-[240px] text-left">
              <SmallBankChip
                shortName={primaryBank?.shortName ?? 'HSBC'}
                accentColor={primaryBank?.accentColor ?? '#DB0011'}
              />
              <p className="mt-1.5 text-[15px] text-[var(--sp-text)]">
                {primaryBank?.bankName} {last4}
              </p>
            </div>

            {/* UPI ID + Copy Icon Row matching Image 2 */}
            <div className="mt-5 w-full flex items-center justify-between gap-2">
              <div className="w-6" />
              <div className="text-center text-[14px] text-[var(--sp-text)] leading-snug">
                <p>UPI ID:</p>
                <p className="break-all">{profile.primaryUpiId}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                aria-label="Copy UPI ID"
                className="p-1.5 rounded-lg text-[var(--sp-text-muted)] hover:text-[var(--sp-text)]"
              >
                {copied ? (
                  <Check className="h-4.5 w-4.5 text-[var(--sp-success)]" />
                ) : (
                  <Copy className="h-4.5 w-4.5" />
                )}
              </button>
            </div>
          </div>

          {/* Two Stacked Pill Buttons matching Image 2 */}
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={handleShareQr}
              className="w-full rounded-full bg-[#0B57D0] text-white py-3 px-6 text-[15px] font-medium flex items-center justify-center gap-2 hover:opacity-95 sp-press"
            >
              <Share2 className="h-4 w-4" />
              Share QR code
            </button>

            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="w-full rounded-full border border-[#747775] bg-transparent text-[#0B57D0] dark:text-[#A8C7FA] py-3 px-6 text-[15px] font-medium flex items-center justify-center gap-2 hover:bg-[var(--sp-surface)] sp-press"
            >
              <QrCode className="h-4 w-4" />
              Open scanner
            </button>
          </div>
        </div>
      </div>

      {/* Footer: POWERED BY UPI */}
      <footer className="py-5 pb-safe flex flex-col items-center justify-center">
        <span className="text-[8px] font-semibold tracking-wider text-[var(--sp-text-muted)] uppercase">
          POWERED BY
        </span>
        <div className="flex items-center gap-0.5 mt-0.5">
          <span className="text-[15px] font-extrabold italic tracking-tight text-[#5F6368] dark:text-[#C4C7C5]">
            UPI
          </span>
          <svg viewBox="0 0 16 18" className="w-3 h-3.5 -ml-0.5" fill="none" aria-hidden="true">
            <path d="M2 2L9 9L2 16L4.5 9L2 2Z" fill="#747775" />
            <path d="M6.5 2L13.5 9L6.5 16L9 9L6.5 2Z" fill="#5F6368" />
          </svg>
        </div>
      </footer>

      {/* Set Amount Sheet */}
      <BottomSheet
        open={amountSheetOpen}
        onClose={() => setAmountSheetOpen(false)}
        title="Set amount"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setRequestAmount(amountInput.trim());
            setAmountSheetOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="qr-amt" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Amount (₹)
            </label>
            <input
              id="qr-amt"
              type="number"
              min={1}
              max={100000}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="e.g. 500"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-base font-semibold text-[var(--sp-text)]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setRequestAmount('');
                setAmountInput('');
                setAmountSheetOpen(false);
              }}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              Clear
            </button>
            <button
              type="submit"
              className="flex-1 rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-semibold"
            >
              Save
            </button>
          </div>
        </form>
      </BottomSheet>

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="QR options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setAmountInput(requestAmount);
              setAmountSheetOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Set amount
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              handleDownloadQr();
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Download QR code
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Get help
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
