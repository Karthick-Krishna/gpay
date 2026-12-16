import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  IndianRupee,
  MoreVertical,
  QrCode,
  ScanLine,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { BankEmblem } from '../components/GpayArtwork';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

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
      margin: 2,
      color: {
        dark: '#1F1F1F',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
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
    showToast('QR code saved', 'success');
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
        // fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(text);
    showToast('Payment link copied to share', 'success');
  };

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
      <div>
        <SubPageHeader
          title="Your QR code"
          rightSlot={
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More QR options"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          }
        />

        <div className="px-5 pt-3 pb-6 flex flex-col items-center">
          {/* Main Google Pay QR Card */}
          <div className="w-full max-w-[350px] rounded-[28px] bg-[#F8FAFD] dark:bg-[var(--sp-surface)] border border-[var(--sp-border)]/80 p-6 flex flex-col items-center text-center shadow-xs">
            <div className="flex items-center gap-2.5">
              <ContactAvatar
                initials={profile.avatarInitials}
                color={profile.avatarColor}
                image={profile.avatarImage}
                size="sm"
                className="!h-9 !w-9"
              />
              <span className="text-lg font-medium text-[var(--sp-text)]">{profile.name}</span>
            </div>

            {requestAmount && Number(requestAmount) > 0 && (
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#D3E3FD] text-[#041E49] px-3.5 py-1 text-xs font-semibold">
                Requesting {formatINR(Number(requestAmount))}
                <button
                  type="button"
                  onClick={() => setRequestAmount('')}
                  className="underline font-medium"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Scannable QR Container */}
            <div className="mt-5 p-3 rounded-3xl bg-white border border-[#E0E2E0] shadow-xs relative">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code for ${profile.name}`}
                  className="w-56 h-56 block rounded-xl"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center">
                  <QrCode className="h-16 w-16 text-[#747775]" />
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-[var(--sp-text-muted)]">
              Scan to pay with any UPI app
            </p>

            {/* HSBC Bank Badge */}
            <div className="mt-4 w-full pt-4 border-t border-[var(--sp-border)]/70 flex items-center justify-center gap-2.5">
              <BankEmblem bank={primaryBank} size={28} />
              <span className="text-xs font-medium text-[var(--sp-text)]">
                {primaryBank?.bankName} {primaryBank?.maskedAccount}
              </span>
            </div>
          </div>

          {/* Copyable UPI ID Chip */}
          <button
            type="button"
            onClick={handleCopyUpi}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-4 py-2 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
          >
            <span>UPI ID: {profile.primaryUpiId}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--sp-success)]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--sp-text-muted)]" />
            )}
          </button>

          {/* Set Amount pill */}
          <button
            type="button"
            onClick={() => {
              setAmountInput(requestAmount);
              setAmountSheetOpen(true);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:underline"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            {requestAmount ? 'Edit request amount' : 'Set amount'}
          </button>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="px-5 pb-6 pb-safe pt-2 grid grid-cols-3 gap-2.5 max-w-[430px] w-full mx-auto">
        <button
          type="button"
          onClick={() => navigate('/scan')}
          className="rounded-full border border-[var(--sp-border)] py-2.5 px-3 text-xs font-medium text-[var(--sp-text)] flex items-center justify-center gap-1.5 hover:bg-[var(--sp-surface)]"
        >
          <ScanLine className="h-4 w-4 text-[#0B57D0] dark:text-[#A8C7FA]" />
          Open scanner
        </button>
        <button
          type="button"
          onClick={handleDownloadQr}
          className="rounded-full border border-[var(--sp-border)] py-2.5 px-3 text-xs font-medium text-[var(--sp-text)] flex items-center justify-center gap-1.5 hover:bg-[var(--sp-surface)]"
        >
          <Download className="h-4 w-4 text-[#0B57D0] dark:text-[#A8C7FA]" />
          Download
        </button>
        <button
          type="button"
          onClick={handleShareQr}
          className="rounded-full bg-[#0B57D0] text-white py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 sp-press"
        >
          <Share2 className="h-4 w-4" />
          Share QR
        </button>
      </div>

      {/* Set Amount Sheet */}
      <BottomSheet
        open={amountSheetOpen}
        onClose={() => setAmountSheetOpen(false)}
        title="Set amount for QR"
        subtitle="Payers scanning this QR will see the amount pre-filled"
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
              Update QR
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
            Set request amount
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
              handleShareQr();
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Share QR code
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
