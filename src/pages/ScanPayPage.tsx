import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import jsQR from 'jsqr';
import {
  AtSign,
  ChevronDown,
  Flashlight,
  FlashlightOff,
  Image as ImageIcon,
  MoreVertical,
  QrCode,
  ShieldCheck,
  X,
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

function buildInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'UP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function parseUpiQrString(raw: string): { qr?: DemoQrPayload; note?: string; nonUpiText?: string } {
  const text = raw.trim();
  if (!text) return {};

  if (text.toLowerCase().startsWith('upi://pay')) {
    try {
      const normalized = text.replace(/^upi:\/\/pay/i, 'https://upi.local/pay');
      const url = new URL(normalized);
      const pa = (url.searchParams.get('pa') || '').trim();
      const pnRaw = (url.searchParams.get('pn') || '').trim();
      const amRaw = (url.searchParams.get('am') || '').trim();
      const tnRaw = (url.searchParams.get('tn') || '').trim();

      if (pa) {
        const fallbackName = pa
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        const recipientName = pnRaw || fallbackName || 'UPI Recipient';
        const parsedAmt = amRaw && !Number.isNaN(Number(amRaw)) && Number(amRaw) > 0 ? Number(amRaw) : undefined;
        return {
          qr: {
            id: `qr-scan-${Date.now()}`,
            recipientName,
            upiId: pa,
            category: 'Scanned UPI QR',
            suggestedAmount: parsedAmt,
            verifiedDemo: true,
            initials: buildInitials(recipientName),
            color: '#0B57D0',
          },
          note: tnRaw || undefined,
        };
      }
    } catch {
      // fall through
    }
  }

  // Plain UPI ID inside QR
  if (/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(text)) {
    const recipientName = text
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      qr: {
        id: `qr-scan-${Date.now()}`,
        recipientName: recipientName || 'UPI Recipient',
        upiId: text,
        category: 'UPI QR',
        verifiedDemo: true,
        initials: buildInitials(recipientName),
        color: '#0B57D0',
      },
    };
  }

  return { nonUpiText: text };
}

async function decodeImageElementQr(img: HTMLImageElement): Promise<string | null> {
  // 1. Try native BarcodeDetector first if supported
  const BarcodeDetectorCtor = (
    window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
      };
    }
  ).BarcodeDetector;

  if (BarcodeDetectorCtor) {
    try {
      const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
      const results = await detector.detect(img);
      const val = results.find((r) => r.rawValue)?.rawValue;
      if (val) return val;
    } catch {
      // fallback to jsQR
    }
  }

  // 2. Multi-scale jsQR decoding (full image, downscaled 900px, and centered crop)
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) return null;

  const attempts: Array<{ sx: number; sy: number; sw: number; sh: number; maxDim: number }> = [
    { sx: 0, sy: 0, sw: naturalW, sh: naturalH, maxDim: 1200 },
    { sx: 0, sy: 0, sw: naturalW, sh: naturalH, maxDim: 680 },
    {
      sx: Math.floor(naturalW * 0.15),
      sy: Math.floor(naturalH * 0.15),
      sw: Math.floor(naturalW * 0.7),
      sh: Math.floor(naturalH * 0.7),
      maxDim: 800,
    },
  ];

  for (const a of attempts) {
    const scale = Math.min(1, a.maxDim / Math.max(a.sw, a.sh));
    const w = Math.max(1, Math.round(a.sw * scale));
    const h = Math.max(1, Math.round(a.sh * scale));
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(img, a.sx, a.sy, a.sw, a.sh, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const decoded = jsQR(imgData.data, w, h, { inversionAttempts: 'attemptBoth' });
    if (decoded?.data) {
      return decoded.data;
    }
  }

  return null;
}

export const ScanPayPage: React.FC = () => {
  const navigate = useNavigate();
  const { bankAccounts, contacts, merchants, upiLite, simulatePayment, showToast } = useApp();

  const [step, setStep] = useState<'scan' | 'amount' | 'confirm' | 'result'>('scan');
  const [torchOn, setTorchOn] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [scanBanner, setScanBanner] = useState<string | null>(null);

  const [selectedQr, setSelectedQr] = useState<DemoQrPayload | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [nonUpiSheetText, setNonUpiSheetText] = useState<string | null>(null);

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
  const streamRef = useRef<MediaStream | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanLockedRef = useRef(false);
  const uploadedPreviewRef = useRef<string | null>(null);

  useEffect(() => {
    uploadedPreviewRef.current = uploadedPreviewUrl;
  }, [uploadedPreviewUrl]);

  const handleSelectQr = useCallback(
    (qr: DemoQrPayload, prefilledNote?: string) => {
      // Enrich recipient name/color if UPI ID matches saved contact or merchant
      const knownContact = contacts.find(
        (c) => c.upiId.toLowerCase() === qr.upiId.toLowerCase()
      );
      const knownMerchant = merchants.find(
        (m) => m.upiId.toLowerCase() === qr.upiId.toLowerCase()
      );

      const resolvedQr: DemoQrPayload = knownContact
        ? {
            ...qr,
            recipientName: knownContact.name,
            initials: knownContact.initials,
            color: knownContact.avatarColor,
          }
        : knownMerchant
          ? {
              ...qr,
              recipientName: knownMerchant.name,
              initials: knownMerchant.initials,
              color: knownMerchant.badgeColor,
            }
          : qr;

      setSelectedQr(resolvedQr);
      setAmountStr(resolvedQr.suggestedAmount ? String(resolvedQr.suggestedAmount) : '');
      setNote(prefilledNote || '');
      const amt = resolvedQr.suggestedAmount ?? 0;
      if (upiLite.enabled && amt > 0 && amt <= 500 && upiLite.balance >= amt) {
        setSource({ type: 'upi_lite' });
      } else {
        setSource({ type: 'bank', bankId: defaultBank?.id });
      }
      setStep('amount');
    },
    [contacts, merchants, upiLite.enabled, upiLite.balance, defaultBank?.id]
  );

  const processDecodedText = useCallback(
    (rawText: string, delayMs = 0) => {
      const parsed = parseUpiQrString(rawText);
      navigator.vibrate?.(50);
      if (parsed.qr) {
        showToast(`QR scanned: ${parsed.qr.recipientName}`, 'success');
        if (delayMs > 0) {
          setTimeout(() => {
            setUploadedPreviewUrl(null);
            handleSelectQr(parsed.qr!, parsed.note);
          }, delayMs);
        } else {
          handleSelectQr(parsed.qr, parsed.note);
        }
      } else if (parsed.nonUpiText) {
        setNonUpiSheetText(parsed.nonUpiText);
      }
    },
    [handleSelectQr, showToast]
  );

  // Start rear camera and continuously decode QR frames
  useEffect(() => {
    if (step !== 'scan') {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraActive(false);
      return;
    }

    scanLockedRef.current = false;
    let active = true;
    let scanTimer: number | null = null;

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraActive(false);
        setCameraDenied(true);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
        setCameraDenied(false);

        scanTimer = window.setInterval(() => {
          if (scanLockedRef.current || uploadedPreviewRef.current) return;
          const video = videoRef.current;
          if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;

          if (!scanCanvasRef.current) {
            scanCanvasRef.current = document.createElement('canvas');
          }
          const canvas = scanCanvasRef.current;
          const maxDim = 640;
          const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
          const w = Math.max(1, Math.round(video.videoWidth * scale));
          const h = Math.max(1, Math.round(video.videoHeight * scale));
          canvas.width = w;
          canvas.height = h;

          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(video, 0, 0, w, h);
          const imageData = ctx.getImageData(0, 0, w, h);
          const decoded = jsQR(imageData.data, w, h, { inversionAttempts: 'attemptBoth' });
          if (decoded?.data) {
            scanLockedRef.current = true;
            processDecodedText(decoded.data);
          }
        }, 160);
      } catch {
        if (active) {
          setCameraActive(false);
          setCameraDenied(true);
        }
      }
    };

    startCamera();

    return () => {
      active = false;
      if (scanTimer) window.clearInterval(scanTimer);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [step, processDecodedText]);

  // Cleanup uploaded object URL on unmount/replace
  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const handleToggleTorch = async () => {
    const next = !torchOn;
    setTorchOn(next);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
      } catch {
        // Fallback visual brightness if device/browser lacks hardware torch
      }
    }
  };

  const handleUploadQrFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setUploadedPreviewUrl(previewUrl);
    setScanBanner('Scanning uploaded image...');

    const img = new Image();
    img.onload = async () => {
      const decoded = await decodeImageElementQr(img);
      if (decoded) {
        setScanBanner('QR detected!');
        processDecodedText(decoded, 650);
      } else {
        setScanBanner('No QR code found in this image');
        showToast('No QR code detected in the uploaded image', 'error');
      }
    };
    img.onerror = () => {
      setScanBanner('Could not open image');
      showToast('Failed to load selected image', 'error');
    };
    img.src = previewUrl;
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
    const initials = buildInitials(titleName || 'UPI');

    setManualModalOpen(false);
    handleSelectQr({
      id: `qr-manual-${Date.now()}`,
      recipientName: titleName || 'UPI Recipient',
      upiId: cleaned,
      category: 'UPI ID',
      verifiedDemo: true,
      initials,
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
      <div className="min-h-dvh flex flex-col justify-between bg-[var(--sp-bg)]">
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
              Verified UPI QR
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

  /* Exact Google Pay QR Scanner UI matching uploaded image */
  return (
    <div className="min-h-dvh h-dvh bg-[#1C1D20] text-white flex flex-col justify-between relative overflow-hidden select-none">
      {/* Live Camera Feed Fullscreen */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Uploaded Gallery Image Display while scanning */}
      {uploadedPreviewUrl && (
        <img
          src={uploadedPreviewUrl}
          alt="Uploaded QR code preview"
          className="absolute inset-0 w-full h-full object-contain bg-black z-0"
        />
      )}

      {/* Subtle bright overlay when screen torch fallback toggled */}
      {torchOn && (
        <div className="absolute inset-0 bg-white/15 pointer-events-none z-0" />
      )}

      {/* Top Floating Bar: X on left, Flashlight + QR + 3-dots on right */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Close scanner"
          className="h-10 w-10 -ml-1 rounded-full flex items-center justify-center text-white hover:bg-white/15 transition"
        >
          <X className="h-6 w-6 stroke-[2]" />
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleTorch}
            aria-label="Toggle flashlight"
            className={`h-10 w-10 rounded-full flex items-center justify-center transition ${
              torchOn ? 'bg-amber-400 text-black' : 'text-white hover:bg-white/15'
            }`}
          >
            {torchOn ? <Flashlight className="h-5.5 w-5.5" /> : <FlashlightOff className="h-5.5 w-5.5" />}
          </button>

          <button
            type="button"
            onClick={() => navigate('/my-qr')}
            aria-label="Show my QR code"
            className="h-10 w-10 rounded-full flex items-center justify-center text-white hover:bg-white/15 transition"
          >
            <QrCode className="h-5.5 w-5.5" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="h-10 w-10 -mr-1 rounded-full flex items-center justify-center text-white hover:bg-white/15 transition"
          >
            <MoreVertical className="h-5.5 w-5.5" />
          </button>
        </div>
      </header>

      {/* Center Viewfinder Cutout + 4 Google-Colored Rounded Corners + Upload Pill */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 -mt-6">
        {cameraDenied && !uploadedPreviewUrl && (
          <p className="mb-4 rounded-full bg-black/65 px-3.5 py-1.5 text-[11.5px] text-white/90 text-center backdrop-blur-sm">
            Camera access requires HTTPS or localhost — tap Upload from gallery
          </p>
        )}

        {/* Clear Cutout Square with Dark Outer Scrim */}
        <div className="relative h-[268px] w-[268px] rounded-[26px] shadow-[0_0_0_9999px_rgba(0,0,0,0.48)]">
          {/* Top-Left Red Corner */}
          <span className="pointer-events-none absolute -top-[1px] -left-[1px] h-11 w-11 border-t-[4.5px] border-l-[4.5px] border-[#EA4335] rounded-tl-[26px]" />
          {/* Top-Right Yellow Corner */}
          <span className="pointer-events-none absolute -top-[1px] -right-[1px] h-11 w-11 border-t-[4.5px] border-r-[4.5px] border-[#FBBC04] rounded-tr-[26px]" />
          {/* Bottom-Left Blue Corner */}
          <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] h-11 w-11 border-b-[4.5px] border-l-[4.5px] border-[#4285F4] rounded-bl-[26px]" />
          {/* Bottom-Right Green Corner */}
          <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-11 w-11 border-b-[4.5px] border-r-[4.5px] border-[#34A853] rounded-br-[26px]" />
        </div>

        {/* Status chip when scanning uploaded image */}
        {scanBanner && (
          <div className="mt-3 flex items-center gap-2 rounded-full bg-black/70 px-3.5 py-1 text-xs text-white">
            <span>{scanBanner}</span>
            {uploadedPreviewUrl && (
              <button
                type="button"
                onClick={() => {
                  setUploadedPreviewUrl(null);
                  setScanBanner(null);
                }}
                className="text-[#8AB4F8] font-medium"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* White "Upload from gallery" Pill Button matching screenshot */}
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
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white text-[#1F1F1F] px-5 py-2.5 text-[14px] font-medium shadow-md hover:bg-neutral-100 active:scale-[0.98] transition"
        >
          <ImageIcon className="h-4.5 w-4.5 text-[#3C4043]" />
          <span>Upload from gallery</span>
        </button>
      </div>

      {/* Bottom Translucent Sheet matching screenshot */}
      <button
        type="button"
        onClick={() => setTrayOpen(true)}
        className="relative z-20 w-full rounded-t-[24px] bg-[#202124]/75 backdrop-blur-md text-white pt-2.5 pb-5 px-5 text-center border-t border-white/10"
      >
        <span className="block w-8 h-1 rounded-full bg-white/70 mx-auto mb-3" />
        <p className="text-[15.5px] font-medium text-white leading-snug">
          Scan any QR code to pay
        </p>
        <p className="text-[12.5px] text-white/80 mt-1">
          Google Pay • PhonePe • PayTM • UPI
        </p>
      </button>

      {/* Expandable Bottom Tray Sheet for Quick Pay / Manual UPI / Recent QRs */}
      <BottomSheet open={trayOpen} onClose={() => setTrayOpen(false)} title="Scan any QR code to pay">
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTrayOpen(false);
                setManualModalOpen(true);
              }}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 px-3 text-xs font-medium text-[var(--sp-text)] inline-flex items-center justify-center gap-1.5"
            >
              <AtSign className="h-4 w-4 text-[#0B57D0]" />
              Enter UPI ID
            </button>
            <button
              type="button"
              onClick={() => {
                setTrayOpen(false);
                navigate('/my-qr');
              }}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 px-3 text-xs font-medium text-[var(--sp-text)] inline-flex items-center justify-center gap-1.5"
            >
              <QrCode className="h-4 w-4 text-[#0B57D0]" />
              Show my QR
            </button>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--sp-text-muted)] mb-2">
              Recent &amp; nearby QR codes
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {DEMO_QR_CODES.map((qr) => (
                <button
                  key={qr.id}
                  type="button"
                  onClick={() => {
                    setTrayOpen(false);
                    handleSelectQr(qr);
                  }}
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
        </div>
      </BottomSheet>

      {/* Overflow 3-dot Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Scanner options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setManualModalOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Enter UPI ID manually
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setTrayOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Recent QR codes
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

      {/* Manual UPI ID Sheet */}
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
            Verify &amp; Continue
          </button>
        </form>
      </BottomSheet>

      {/* Non-UPI QR Result Sheet */}
      <BottomSheet
        open={Boolean(nonUpiSheetText)}
        onClose={() => {
          setNonUpiSheetText(null);
          setUploadedPreviewUrl(null);
          setScanBanner(null);
          scanLockedRef.current = false;
        }}
        title="QR code detected"
      >
        <AnimatePresence>
          {nonUpiSheetText && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-3.5 text-sm text-[var(--sp-text)] break-all">
                {nonUpiSheetText}
              </div>
              <p className="text-xs text-[var(--sp-text-muted)]">
                This QR code does not contain a UPI payment address.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNonUpiSheetText(null);
                  setUploadedPreviewUrl(null);
                  setScanBanner(null);
                  scanLockedRef.current = false;
                }}
                className="w-full rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-medium"
              >
                Scan again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </BottomSheet>
    </div>
  );
};
