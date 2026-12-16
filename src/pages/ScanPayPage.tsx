import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  AtSign,
  ChevronDown,
  Flashlight,
  FlashlightOff,
  ImagePlus,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { DEMO_QR_CODES } from '../data/mockData';
import { DemoQrPayload, PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { useApp } from '../context/AppContext';
import { ContactAvatar } from '../components/ContactAvatar';
import { PaymentKeypad } from '../components/PaymentKeypad';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';

export const ScanPayPage: React.FC = () => {
  const navigate = useNavigate();
  const { bankAccounts, upiLite, simulatePayment, showToast } = useApp();

  const [step, setStep] = useState<'scan' | 'amount' | 'confirm' | 'result'>('scan');
  const [torchOn, setTorchOn] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedQr, setSelectedQr] = useState<DemoQrPayload | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualUpi, setManualUpi] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (step === 'scan' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
          setCameraActive(true);
        })
        .catch(() => {
          setCameraActive(false);
        });
    }
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [step]);

  const handleSelectQr = (qr: DemoQrPayload) => {
    setSelectedQr(qr);
    setAmountStr(qr.suggestedAmount ? String(qr.suggestedAmount) : '');
    setNote('');
    const amt = qr.suggestedAmount ?? 0;
    if (upiLite.enabled && amt > 0 && amt <= 500 && upiLite.balance >= amt) {
      setSource({ type: 'upi_lite' });
    } else {
      setSource({ type: 'bank', bankId: defaultBank?.id });
    }
    setStep('amount');
  };

  const handleUploadQrFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sample = DEMO_QR_CODES[Math.floor(Math.random() * DEMO_QR_CODES.length)];
    showToast(`QR detected from "${file.name}"`, 'success');
    handleSelectQr(sample);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualUpi.trim();
    if (!cleaned.includes('@') || cleaned.length < 5) {
      showToast('Enter a valid UPI ID (e.g. name@okaxis)', 'error');
      return;
    }
    const namePart = cleaned.split('@')[0].replace(/[._]/g, ' ');
    const titleName = namePart
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');
    const initials = titleName
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

    setManualModalOpen(false);
    handleSelectQr({
      id: `qr-manual-${Date.now()}`,
      recipientName: titleName || 'UPI Recipient',
      upiId: cleaned,
      category: 'UPI ID',
      verifiedDemo: true,
      initials: initials || 'UP',
      color: '#0B57D0',
    });
  };

  const parsedAmount = Number(amountStr || '0');
  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;
  const sourceLabel =
    source.type === 'upi_lite'
      ? `UPI Lite (Bal ₹${upiLite.balance})`
      : `${activeBank.bankName} ${activeBank.maskedAccount}`;

  const handleConfirmPay = () => {
    if (!selectedQr || parsedAmount <= 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyName: selectedQr.recipientName,
        counterpartyUpiId: selectedQr.upiId,
        counterpartyInitials: selectedQr.initials,
        counterpartyColor: selectedQr.color,
        amount: parsedAmount,
        sourceType: source.type,
        bankAccountId: source.bankId,
        category: 'merchant',
        note: note || `Paid to ${selectedQr.recipientName}`,
        outcome,
      });
      setIsProcessing(false);
      setResultTx(tx);
      setStep('result');
    }, 750);
  };

  if (step === 'result' && resultTx) {
    return (
      <PaymentResultScreen
        transaction={resultTx}
        onDone={() => navigate('/')}
        onRetry={() => setStep('confirm')}
      />
    );
  }

  if (step === 'confirm' && selectedQr) {
    return (
      <div>
        <SubPageHeader title="Confirm payment" backTo="/scan" />
        <ConfirmationScreen
          recipientName={selectedQr.recipientName}
          recipientUpiId={selectedQr.upiId}
          recipientInitials={selectedQr.initials}
          recipientColor={selectedQr.color}
          amount={parsedAmount}
          note={note}
          sourceLabel={sourceLabel}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirmPay}
          onBack={() => setStep('amount')}
          isProcessing={isProcessing}
        />
      </div>
    );
  }

  if (step === 'amount' && selectedQr) {
    return (
      <div className="min-h-dvh flex flex-col justify-between">
        <div>
          <SubPageHeader title={`Pay ${selectedQr.recipientName}`} />

          <div className="p-5 flex flex-col items-center text-center">
            <ContactAvatar
              initials={selectedQr.initials}
              color={selectedQr.color}
              size="lg"
            />
            <h2 className="mt-3 text-lg font-medium text-[var(--sp-text)]">
              {selectedQr.recipientName}
            </h2>
            <p className="text-xs text-[var(--sp-text-muted)]">{selectedQr.upiId}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--sp-success)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified merchant
            </span>

            <div className="mt-6 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-medium text-[var(--sp-text-muted)]">₹</span>
              <span className="text-5xl font-medium tracking-tight text-[var(--sp-text)] tabular-nums">
                {amountStr || '0'}
              </span>
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note"
              className="mt-4 w-48 text-center rounded-full bg-[var(--sp-surface-2)] px-4 py-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sp-primary)]"
            />
          </div>
        </div>

        <div className="px-4 pb-5 space-y-4">
          <PaymentKeypad value={amountStr} onChange={setAmountStr} />

          <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setAccountSheetOpen(true)}
              className="flex items-center gap-2 text-left min-w-0"
            >
              <span className="text-xs font-medium text-[var(--sp-text)] truncate">
                {sourceLabel}
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
            <button
              type="button"
              disabled={parsedAmount <= 0}
              onClick={() => setStep('confirm')}
              className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] px-6 py-2.5 text-sm font-semibold disabled:opacity-40 sp-press shrink-0"
            >
              Pay {parsedAmount > 0 ? `₹${parsedAmount}` : ''}
            </button>
          </div>
        </div>

        <PaymentAccountSheet
          open={accountSheetOpen}
          onClose={() => setAccountSheetOpen(false)}
          amount={parsedAmount}
          selectedSource={source}
          onSelect={setSource}
        />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0F1115] text-white flex flex-col justify-between relative overflow-hidden">
      {cameraActive && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
      )}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          torchOn ? 'bg-amber-200/15' : 'bg-gradient-to-b from-black/65 via-transparent to-black/85'
        }`}
      />

      <header className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="h-10 w-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center hover:bg-white/25"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="text-sm font-medium text-white/90">Scan any QR code</p>
        <button
          type="button"
          onClick={() => setTorchOn((v) => !v)}
          aria-label="Toggle flashlight"
          className={`h-10 w-10 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
            torchOn ? 'bg-amber-400 text-black' : 'bg-white/15 text-white hover:bg-white/25'
          }`}
        >
          {torchOn ? <Flashlight className="h-5 w-5" /> : <FlashlightOff className="h-5 w-5" />}
        </button>
      </header>

      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-4">
        <div className="relative h-60 w-60 rounded-3xl border border-white/20 bg-black/25 backdrop-blur-[2px] flex items-center justify-center overflow-hidden">
          <span className="absolute top-0 left-0 h-8 w-8 border-t-4 border-l-4 border-[#A8C7FA] rounded-tl-3xl" />
          <span className="absolute top-0 right-0 h-8 w-8 border-t-4 border-r-4 border-[#A8C7FA] rounded-tr-3xl" />
          <span className="absolute bottom-0 left-0 h-8 w-8 border-b-4 border-l-4 border-[#A8C7FA] rounded-bl-3xl" />
          <span className="absolute bottom-0 right-0 h-8 w-8 border-b-4 border-r-4 border-[#A8C7FA] rounded-br-3xl" />

          <motion.div
            animate={{ y: [-95, 95, -95] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
            className="w-48 h-0.5 bg-gradient-to-r from-transparent via-[#A8C7FA] to-transparent shadow-[0_0_12px_#A8C7FA]"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadQrFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md px-4 py-2 text-xs font-medium hover:bg-white/25"
          >
            <ImagePlus className="h-4 w-4" />
            Upload from gallery
          </button>
          <button
            type="button"
            onClick={() => setManualModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md px-4 py-2 text-xs font-medium hover:bg-white/25"
          >
            <AtSign className="h-4 w-4" />
            Enter UPI ID
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-qr')}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md px-4 py-2 text-xs font-medium hover:bg-white/25"
          >
            <QrCode className="h-4 w-4" />
            Show my QR
          </button>
        </div>
      </div>

      <div className="relative z-10 rounded-t-3xl bg-[var(--sp-bg)] text-[var(--sp-text)] p-4 pb-safe border-t border-[var(--sp-border)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-[var(--sp-text)]">
            Nearby & recent QR codes
          </h2>
          <QrCode className="h-5 w-5 text-[var(--sp-primary)]" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {DEMO_QR_CODES.map((qr) => (
            <button
              key={qr.id}
              type="button"
              onClick={() => handleSelectQr(qr)}
              className="flex items-center gap-2.5 p-2.5 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] hover:bg-[var(--sp-surface-2)] text-left sp-press"
            >
              <ContactAvatar initials={qr.initials} color={qr.color} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--sp-text)] truncate">
                  {qr.recipientName}
                </p>
                <p className="text-[11px] text-[var(--sp-text-muted)] truncate">
                  {qr.suggestedAmount ? `₹${qr.suggestedAmount}` : qr.category}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <BottomSheet
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        title="Enter UPI ID"
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label htmlFor="manual-upi" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Recipient UPI ID
            </label>
            <input
              id="manual-upi"
              type="text"
              required
              value={manualUpi}
              onChange={(e) => setManualUpi(e.target.value)}
              placeholder="e.g. name@okaxis"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-3 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 font-semibold text-sm"
          >
            Verify & Continue
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
