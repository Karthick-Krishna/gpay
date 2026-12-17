import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Info,
  MoreVertical,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BottomSheet } from '../components/BottomSheet';
import { getMonthlyCibilSummary } from '../utils/cibil';

const MIN_SCORE = 300;
const MAX_SCORE = 900;
const START_ANGLE = 155;
const TOTAL_SWEEP = 230;
const CENTER_X = 120;
const CENTER_Y = 104;
const RADIUS = 74;

const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const describeArc = (cx: number, cy: number, r: number, startAngle: number, endAngle: number) => {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
};

const CibilGauge: React.FC<{
  score: number;
  monthLabel: string;
  rating: string;
  onInfoClick: () => void;
}> = ({ score, monthLabel, rating, onInfoClick }) => {
  const [displayScore, setDisplayScore] = useState(MIN_SCORE);

  useEffect(() => {
    let rafId = 0;
    const duration = 1150;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out for smooth deceleration into final score
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(MIN_SCORE + (score - MIN_SCORE) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const clamped = Math.max(MIN_SCORE, Math.min(MAX_SCORE, displayScore));
  const ratio = (clamped - MIN_SCORE) / (MAX_SCORE - MIN_SCORE);
  const markerAngle = START_ANGLE + ratio * TOTAL_SWEEP;
  const markerPos = polarToCartesian(CENTER_X, CENTER_Y, RADIUS, markerAngle);

  const markerColor =
    markerAngle >= 317
      ? '#1D7A36'
      : markerAngle >= 300
        ? '#F2AD3D'
        : markerAngle >= 277
          ? '#E58E88'
          : '#D95B55';

  const segments = [
    { start: 155, end: 274, color: '#D95B55' },
    { start: 277, end: 297, color: '#E58E88' },
    { start: 300, end: 314, color: '#F2AD3D' },
    { start: 317, end: 385, color: '#1D7A36' },
  ];

  const leftTip = polarToCartesian(CENTER_X, CENTER_Y, RADIUS, START_ANGLE);
  const rightTip = polarToCartesian(CENTER_X, CENTER_Y, RADIUS, START_ANGLE + TOTAL_SWEEP);

  return (
    <div className="relative mx-auto w-[264px] h-[176px] select-none">
      <svg viewBox="0 0 240 164" className="w-full h-full overflow-visible" aria-hidden="true">
        {segments.map((seg, i) => (
          <motion.path
            key={seg.color}
            d={describeArc(CENTER_X, CENTER_Y, RADIUS, seg.start, seg.end)}
            fill="none"
            stroke={seg.color}
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: i * 0.08, ease: 'easeOut' }}
          />
        ))}

        {/* Animated Indicator Ring on Arc */}
        <circle
          cx={markerPos.x}
          cy={markerPos.y}
          r="5.5"
          fill="#FFFFFF"
          stroke={markerColor}
          strokeWidth="3.2"
        />

        {/* 300 and 900 Scale Labels directly below endpoints */}
        <text
          x={leftTip.x - 1}
          y={leftTip.y + 17}
          textAnchor="middle"
          fontSize="11.5"
          fill="#5F6368"
        >
          300
        </text>
        <text
          x={rightTip.x + 1}
          y={rightTip.y + 17}
          textAnchor="middle"
          fontSize="11.5"
          fill="#5F6368"
        >
          900
        </text>
      </svg>

      {/* Center Readout matching screenshot */}
      <div className="absolute inset-x-0 top-[46px] flex flex-col items-center text-center">
        <span className="text-[12px] text-[#5F6368] dark:text-[var(--sp-text-muted)]">
          {monthLabel}
        </span>
        <span className="mt-0.5 text-[42px] font-normal leading-none tracking-tight text-[#1F1F1F] dark:text-white tabular-nums">
          {displayScore}
        </span>
        <button
          type="button"
          onClick={onInfoClick}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#EDF2FA] dark:bg-[var(--sp-surface)] px-3 py-1 text-[13px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] hover:brightness-95 transition"
        >
          <span>{rating}</span>
          <Info className="h-3.5 w-3.5 text-[#444746] dark:text-[#C4C7C5]" />
        </button>
      </div>
    </div>
  );
};

const QuizManIllustration: React.FC = () => (
  <svg viewBox="0 0 96 96" className="w-[82px] h-[82px] shrink-0" fill="none" aria-hidden="true">
    {/* Soft building silhouette */}
    <rect x="46" y="24" width="38" height="62" rx="4" fill="#DCE6F5" />
    <rect x="52" y="34" width="8" height="8" rx="1.5" fill="#F0F4F9" />
    <rect x="64" y="34" width="8" height="8" rx="1.5" fill="#F0F4F9" />
    <rect x="52" y="48" width="8" height="8" rx="1.5" fill="#F0F4F9" />
    <rect x="64" y="48" width="8" height="8" rx="1.5" fill="#F0F4F9" />
    {/* Rupee bubble */}
    <circle cx="67" cy="40" r="8" fill="#C7D7EE" />
    <text x="67" y="43.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5A78A8">
      ₹
    </text>
    {/* Person Suit */}
    <path d="M18 86C18 67 27 59 41 59C55 59 64 67 64 86H18Z" fill="#203864" />
    {/* Shirt V & Tie */}
    <path d="M35 59L41 75L47 59H35Z" fill="#F6D7DF" />
    <path d="M39.5 64L41 75L42.5 64L41 61.5L39.5 64Z" fill="#E39BAE" />
    {/* Neck */}
    <rect x="37" y="49" width="8" height="12" rx="3" fill="#B57B4C" />
    {/* Head */}
    <circle cx="41" cy="39" r="12" fill="#C68958" />
    {/* Hair */}
    <path
      d="M29 38C29 29.5 34.5 24 42.5 24C49.5 24 53.5 28.5 53 35.5C50 32.5 46 31.5 40 32.5C35.5 33.2 32 35.5 29 38Z"
      fill="#2C1B12"
    />
    {/* Eyes & smile */}
    <circle cx="37.5" cy="39" r="1.2" fill="#1F1F1F" />
    <circle cx="45" cy="39" r="1.2" fill="#1F1F1F" />
    <path d="M38.5 44C40 45.2 42.5 45.2 44 43.8" stroke="#1F1F1F" strokeWidth="1.2" strokeLinecap="round" />
    {/* Thinking hand under chin */}
    <path d="M27 78L35 55L40 56L33 80" fill="#29487D" />
    <circle cx="38" cy="52.5" r="3.5" fill="#C68958" />
  </svg>
);

const LoanOfferArtwork: React.FC = () => (
  <div className="w-[126px] shrink-0 bg-[#E6F7EE] dark:bg-[#113525] flex items-end justify-center p-2 relative overflow-hidden">
    <svg viewBox="0 0 110 96" className="w-full h-[86px]" fill="none" aria-hidden="true">
      {/* Sparkles */}
      <path d="M18 32L20 27L22 32L27 34L22 36L20 41L18 36L13 34L18 32Z" fill="#70D6A3" />
      <circle cx="33" cy="23" r="2.2" fill="#52C48A" />
      <circle cx="93" cy="40" r="2.5" fill="#FBC02D" />
      {/* Gold coin stack */}
      <rect x="12" y="79" width="22" height="5" rx="2.5" fill="#F9AB00" />
      <rect x="12" y="72" width="22" height="5" rx="2.5" fill="#FBC02D" />
      <rect x="12" y="65" width="22" height="5" rx="2.5" fill="#FDD663" />
      <rect x="12" y="58" width="22" height="5" rx="2.5" fill="#FBC02D" />
      {/* Emerald Money Bag */}
      <path
        d="M52 28C48 28 46 22 48 18C51 19 54 20 58 20C62 20 65 19 68 18C70 22 68 28 64 28H52Z"
        fill="#1EC973"
      />
      <rect x="50" y="27" width="16" height="4" rx="2" fill="#0F9D58" />
      <path
        d="M49 31H67C78 40 83 56 80 72C78 81 71 86 58 86C45 86 38 81 36 72C33 56 38 40 49 31Z"
        fill="#1EC973"
      />
      <text x="58" y="66" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0B6E3C">
        ₹
      </text>
      {/* Front Gold Coin */}
      <circle cx="80" cy="79" r="9" fill="#FDD663" stroke="#F9AB00" strokeWidth="2" />
    </svg>
  </div>
);

const CibilHeaderBrand: React.FC = () => (
  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4FA] dark:bg-[#132F41] px-2.5 py-1">
    <span className="h-2 w-2 rounded-full bg-[#00A6CA]" />
    <span className="text-[11px] font-bold tracking-tight text-[#00779E] dark:text-[#7DD3FC]">
      TransUnion CIBIL
    </span>
  </div>
);

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export const CibilScorePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, showToast } = useApp();

  const [cibil, setCibil] = useState(() => getMonthlyCibilSummary());
  const [step, setStep] = useState<'form' | 'loading' | 'report'>('form');
  const [fullName, setFullName] = useState(profile.name || 'Karthick');
  const [panNumber, setPanNumber] = useState('');
  const [consent, setConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const syncMonth = () => setCibil(getMonthlyCibilSummary());
    window.addEventListener('focus', syncMonth);
    document.addEventListener('visibilitychange', syncMonth);
    const interval = window.setInterval(syncMonth, 60000);
    return () => {
      window.removeEventListener('focus', syncMonth);
      document.removeEventListener('visibilitychange', syncMonth);
      window.clearInterval(interval);
    };
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bandModalOpen, setBandModalOpen] = useState(false);
  const [factorSheet, setFactorSheet] = useState<'payments' | 'utilization' | 'enquiries' | null>(null);
  const [fullReportOpen, setFullReportOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [loanSheetOpen, setLoanSheetOpen] = useState(false);

  const normalizedPan = useMemo(() => panNumber.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), [panNumber]);
  const maskedPan = useMemo(() => {
    if (normalizedPan.length !== 10) return 'ABCDE••••F';
    return `${normalizedPan.slice(0, 5)}••••${normalizedPan.slice(9)}`;
  }, [normalizedPan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name as shown on your PAN card.');
      return;
    }
    if (!PAN_REGEX.test(normalizedPan)) {
      setErrorMsg('Enter a valid 10-character PAN (e.g. ABCDE1234F).');
      return;
    }
    if (!consent) {
      setErrorMsg('Please accept the CIBIL consent authorisation to continue.');
      return;
    }
    setErrorMsg('');
    setStep('loading');
    setTimeout(() => {
      setStep('report');
    }, 1250);
  };

  const quizQuestions = [
    {
      q: 'Which factor has the biggest impact on your CIBIL score?',
      options: ['On-time EMI & bill payments', 'Checking your own score', 'Number of UPI apps'],
      answer: 0,
    },
    {
      q: 'What credit card utilisation is ideal for a high CIBIL score?',
      options: ['90% or above', 'Under 30% of limit', 'Exactly 100%'],
      answer: 1,
    },
    {
      q: 'Does checking your own CIBIL score on Google Pay lower it?',
      options: ['Yes, by 10 points', 'Only on weekends', 'No, it is a soft check'],
      answer: 2,
    },
  ];

  /* Step 2: Animated CIBIL Score Fetch Transition */
  if (step === 'loading') {
    return (
      <div className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative flex items-center justify-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
            className="h-20 w-20 rounded-full border-[3.5px] border-[#E1E8F5] border-t-[#00A6CA] border-r-[#0B57D0]"
          />
          <ShieldCheck className="h-8 w-8 text-[#0B57D0] absolute" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mt-5 text-[17px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)]"
        >
          Fetching your CIBIL credit report
        </motion.p>
        <p className="mt-1.5 text-[13px] text-[#5F6368] dark:text-[var(--sp-text-muted)]">
          Verifying PAN {maskedPan} with TransUnion CIBIL...
        </p>
      </div>
    );
  }

  /* Step 1: Real CIBIL App UI asking for Full Name & PAN Details */
  if (step === 'form') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] flex flex-col justify-between"
      >
        <div>
          <header className="px-2 pt-3 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
              >
                <ArrowLeft className="h-5.5 w-5.5" />
              </button>
              <h1 className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
                Check your CIBIL score
              </h1>
            </div>
            <CibilHeaderBrand />
          </header>

          {/* Top CIBIL Intro Banner */}
          <div className="mx-4 mt-2 rounded-2xl bg-[#F0F6FC] dark:bg-[#142336] px-4 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[16px] font-medium text-[#1F1F1F] dark:text-white leading-snug">
                Get your latest CIBIL score for free
              </p>
              <p className="text-[12.5px] text-[#444746] dark:text-[#C4C7C5] mt-1">
                100% free • Checking won&apos;t affect your score
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-white dark:bg-[#1C324C] border border-[#D3E3FD] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 28" className="w-8 h-6" fill="none" aria-hidden="true">
                <path d="M5 22A13 13 0 0 1 18 9" stroke="#D95B55" strokeWidth="3" strokeLinecap="round" />
                <path d="M18 9A13 13 0 0 1 25 11" stroke="#F2AD3D" strokeWidth="3" strokeLinecap="round" />
                <path d="M25 11A13 13 0 0 1 31 22" stroke="#1D7A36" strokeWidth="3" strokeLinecap="round" />
                <path d="M18 22L26 14" stroke="#0B57D0" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="18" cy="22" r="2.2" fill="#0B57D0" />
              </svg>
            </div>
          </div>

          {/* Full Name & PAN Form */}
          <form id="cibil-form" onSubmit={handleSubmit} className="px-4 pt-6 space-y-5">
            <div>
              <label
                htmlFor="cibil-full-name"
                className="block text-[13px] font-medium text-[#444746] dark:text-[var(--sp-text-muted)] mb-1.5"
              >
                Full name (as per PAN card)
              </label>
              <input
                id="cibil-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-12 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0] focus:ring-1 focus:ring-[#0B57D0]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="cibil-pan"
                  className="text-[13px] font-medium text-[#444746] dark:text-[var(--sp-text-muted)]"
                >
                  PAN number
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPanNumber('ABCPK7320M');
                    setErrorMsg('');
                  }}
                  className="text-[12px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]"
                >
                  Use sample PAN
                </button>
              </div>
              <input
                id="cibil-pan"
                type="text"
                required
                maxLength={10}
                value={normalizedPan}
                onChange={(e) => {
                  setPanNumber(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="ABCDE1234F"
                className="w-full h-12 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] tracking-wider uppercase text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0] focus:ring-1 focus:ring-[#0B57D0]"
              />
              <p className="mt-1.5 text-[12px] text-[#5F6368] dark:text-[var(--sp-text-muted)]">
                10-character Permanent Account Number (e.g. ABCPK7320M)
              </p>
            </div>

            <label className="flex items-start gap-3 pt-1 cursor-pointer">
              <button
                type="button"
                role="checkbox"
                aria-checked={consent}
                onClick={() => setConsent((v) => !v)}
                className={`mt-0.5 h-5 w-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                  consent
                    ? 'bg-[#0B57D0] border-[#0B57D0] text-white'
                    : 'border-[#747775] bg-transparent'
                }`}
              >
                {consent && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>
              <span className="text-[12.5px] text-[#444746] dark:text-[var(--sp-text-muted)] leading-relaxed">
                I authorise Google Pay and TransUnion CIBIL to access my credit information to generate my monthly credit report.
              </span>
            </label>

            {errorMsg && (
              <p className="rounded-xl bg-[#FCE8E6] text-[#C5221F] px-3.5 py-2.5 text-[13px] font-medium">
                {errorMsg}
              </p>
            )}
          </form>
        </div>

        <div className="px-4 py-4 border-t border-[var(--sp-border)]/70 bg-[#FFFFFF] dark:bg-[var(--sp-bg)]">
          <button
            type="submit"
            form="cibil-form"
            className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-[14px] font-medium hover:brightness-95 active:scale-[0.99] transition"
          >
            Continue
          </button>
          <p className="mt-2.5 text-center text-[11px] text-[#5F6368] dark:text-[var(--sp-text-muted)]">
            Powered by TransUnion CIBIL • Encrypted &amp; secure
          </p>
        </div>
      </motion.div>
    );
  }

  /* Step 3: Exact UI of Uploaded "Your credit report" Image with Animations */
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] pb-8"
    >
      {/* Top Bar: <- Your credit report ... */}
      <header className="px-2 pt-3 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/money')}
            aria-label="Go back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
          >
            <ArrowLeft className="h-5.5 w-5.5" />
          </button>
          <h1 className="text-[21px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Your credit report
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      {/* Gauge + Score + Top percentile */}
      <div className="px-4 pt-2">
        <CibilGauge
          score={cibil.score}
          monthLabel={cibil.monthLabel}
          rating={cibil.rating}
          onInfoClick={() => setBandModalOpen(true)}
        />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-[#1F1F1F] dark:text-[var(--sp-text)] text-center"
        >
          <span className="text-[#FABB05] text-sm leading-none" aria-hidden="true">★</span>
          <p>
            Your score is in the{' '}
            <span className="font-semibold underline decoration-[#FABB05]/70 decoration-2 underline-offset-2">
              {cibil.percentileText}
            </span>{' '}
            in India as per CIBIL
          </p>
          <span className="text-[#FABB05] text-sm leading-none" aria-hidden="true">★</span>
        </motion.div>

        {/* Horizontal Scrollable Factor Cards matching screenshot */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48 }}
          className="mt-5 sp-hscroll gap-3 -mx-4 px-4 pb-1"
        >
          <button
            type="button"
            onClick={() => setFactorSheet('payments')}
            className="w-[260px] shrink-0 rounded-2xl bg-[#F0F4F9] dark:bg-[var(--sp-surface)] px-4 py-3.5 flex items-start justify-between gap-2 text-left sp-press"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#1D7A36] fill-[#1D7A36] stroke-white shrink-0 mt-0.5" />
              <div>
                <p className="text-[15px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  No late payments
                </p>
                <p className="text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)] mt-0.5 leading-snug">
                  112/112 payments on time
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#1F1F1F] dark:text-[var(--sp-text)] shrink-0 mt-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setFactorSheet('utilization')}
            className="w-[240px] shrink-0 rounded-2xl bg-[#F0F4F9] dark:bg-[var(--sp-surface)] px-4 py-3.5 flex items-start justify-between gap-2 text-left sp-press"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#1D7A36] fill-[#1D7A36] stroke-white shrink-0 mt-0.5" />
              <div>
                <p className="text-[15px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  No defaults
                </p>
                <p className="text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)] mt-0.5 leading-snug">
                  Credit cards used wisely
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#1F1F1F] dark:text-[var(--sp-text)] shrink-0 mt-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setFactorSheet('enquiries')}
            className="w-[240px] shrink-0 rounded-2xl bg-[#F0F4F9] dark:bg-[var(--sp-surface)] px-4 py-3.5 flex items-start justify-between gap-2 text-left sp-press"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#1D7A36] fill-[#1D7A36] stroke-white shrink-0 mt-0.5" />
              <div>
                <p className="text-[15px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  Low enquiries
                </p>
                <p className="text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)] mt-0.5 leading-snug">
                  1 hard check in 6 months
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#1F1F1F] dark:text-[var(--sp-text)] shrink-0 mt-0.5" />
          </button>
        </motion.div>

        {/* See full report Outlined Pill + 30 days note */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-5 flex flex-col items-center text-center"
        >
          <button
            type="button"
            onClick={() => setFullReportOpen(true)}
            className="rounded-full border border-[#747775]/55 px-6 py-2.5 text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-[#F0F4F9] dark:hover:bg-[var(--sp-surface)] transition sp-press"
          >
            See full report
          </button>
          <p className="mt-2.5 text-[12px] text-[#5F6368] dark:text-[var(--sp-text-muted)]">
            Next credit report in {cibil.daysUntilNextReport} {cibil.daysUntilNextReport === 1 ? 'day' : 'days'}
          </p>
        </motion.div>

        {/* CIBIL Quiz Card matching screenshot */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72 }}
          onClick={() => {
            setQuizIndex(0);
            setQuizScore(0);
            setQuizOpen(true);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setQuizIndex(0);
              setQuizScore(0);
              setQuizOpen(true);
            }
          }}
          className="mt-6 rounded-2xl bg-[#F0F4F9] dark:bg-[var(--sp-surface)] px-4 py-4 flex items-center justify-between gap-3 cursor-pointer sp-press"
        >
          <div>
            <p className="text-[14px] text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
              Only a few people know what it takes to get a high CIBIL score. Are you one of them?
            </p>
            <span className="mt-3 inline-block text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]">
              Play now
            </span>
          </div>
          <QuizManIllustration />
        </motion.div>

        {/* Exclusively for you! Loan Offer Card matching screenshot */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.84 }}
          className="mt-6"
        >
          <h2 className="text-[18px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] mb-3">
            Exclusively for you!
          </h2>

          <div
            onClick={() => setLoanSheetOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setLoanSheetOpen(true)}
            className="rounded-2xl border border-[#E0E2E0] dark:border-[var(--sp-border)] bg-[#FFFFFF] dark:bg-[var(--sp-surface)] overflow-hidden flex items-stretch justify-between cursor-pointer sp-press"
          >
            <div className="p-4 flex flex-col justify-between">
              <div>
                <p className="text-[16px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  Instant loans up to ₹8 lakh
                </p>
                <p className="text-[13px] text-[#5F6368] dark:text-[var(--sp-text-muted)] mt-1">
                  No paperwork, 100% digital
                </p>
              </div>
              <span className="mt-4 inline-block text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]">
                Apply now
              </span>
            </div>

            <LoanOfferArtwork />
          </div>
        </motion.section>
      </div>

      {/* Overflow Menu Sheet */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Credit report options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setStep('loading');
              setTimeout(() => setStep('report'), 950);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Refresh report
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setStep('form');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Check with another PAN
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Credit score FAQs
          </button>
        </div>
      </BottomSheet>

      {/* Score Band Sheet */}
      <BottomSheet open={bandModalOpen} onClose={() => setBandModalOpen(false)} title="CIBIL score range">
        <div className="space-y-2.5">
          {[
            {
              label: '750 – 900',
              tag: cibil.score >= 750 ? `Excellent (Your score: ${cibil.score})` : 'Excellent',
              color: '#1D7A36',
              current: cibil.score >= 750,
            },
            {
              label: '700 – 749',
              tag:
                cibil.score >= 700 && cibil.score < 750
                  ? `Good (Your score: ${cibil.score})`
                  : 'Good',
              color: '#1D7A36',
              current: cibil.score >= 700 && cibil.score < 750,
            },
            {
              label: '650 – 699',
              tag:
                cibil.score >= 650 && cibil.score < 700
                  ? `Average (Your score: ${cibil.score})`
                  : 'Average',
              color: '#F2AD3D',
              current: cibil.score >= 650 && cibil.score < 700,
            },
            { label: '300 – 649', tag: 'Needs improvement', color: '#D95B55', current: cibil.score < 650 },
          ].map((b) => (
            <div
              key={b.label}
              className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between ${
                b.current
                  ? 'border-[#1D7A36] bg-[#E6F4EA] dark:bg-[#102A1B]'
                  : 'border-[var(--sp-border)] bg-[var(--sp-surface)]'
              }`}
            >
              <span className="text-sm font-medium text-[var(--sp-text)]">{b.label}</span>
              <span className="text-xs font-semibold" style={{ color: b.color }}>
                {b.tag}
              </span>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Credit Factor Detail Sheet */}
      <BottomSheet
        open={Boolean(factorSheet)}
        onClose={() => setFactorSheet(null)}
        title={
          factorSheet === 'payments'
            ? 'Payment history'
            : factorSheet === 'utilization'
              ? 'Credit utilisation'
              : 'Credit enquiries'
        }
      >
        <div className="space-y-3">
          <div className="rounded-2xl bg-[#E6F4EA] dark:bg-[#102A1B] p-4 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-[#1D7A36] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#1F1F1F] dark:text-white">
                {factorSheet === 'payments'
                  ? '100% On-time payments (112/112)'
                  : factorSheet === 'utilization'
                    ? '14% Credit limit utilised'
                    : '1 Enquiry in last 6 months'}
              </p>
              <p className="text-xs text-[#444746] dark:text-[#C4C7C5] mt-0.5">
                High positive impact on your CIBIL score of {cibil.score}.
              </p>
            </div>
          </div>
          <p className="text-sm text-[var(--sp-text-muted)] leading-relaxed">
            {factorSheet === 'payments'
              ? 'Every credit card statement and loan EMI reported over the past 36 months was paid on or before the due date.'
              : factorSheet === 'utilization'
                ? 'Keeping your overall credit usage under 30% demonstrates disciplined borrowing behaviour to lenders.'
                : 'Limiting hard credit applications keeps your profile stable and attractive for instant pre-approved offers.'}
          </p>
        </div>
      </BottomSheet>

      {/* Full Report Sheet */}
      <BottomSheet open={fullReportOpen} onClose={() => setFullReportOpen(false)} title="Full CIBIL report">
        <div className="space-y-3">
          <div className="rounded-2xl bg-[var(--sp-surface)] p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">Name</span>
              <span className="font-medium text-[var(--sp-text)]">{fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">PAN</span>
              <span className="font-medium text-[var(--sp-text)]">{maskedPan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">CIBIL Score</span>
              <span className="font-semibold text-[#1D7A36]">{cibil.score} / 900</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">Active Accounts</span>
              <span className="font-medium text-[var(--sp-text)]">3 (2 Credit Cards, 1 Consumer Loan)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">Total Credit Limit</span>
              <span className="font-medium text-[var(--sp-text)]">₹4,50,000</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--sp-text-muted)]">Report Date</span>
              <span className="font-medium text-[var(--sp-text)]">{cibil.reportDateLabel}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              showToast('CIBIL report summary saved', 'success');
              setFullReportOpen(false);
            }}
            className="w-full rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-medium"
          >
            Done
          </button>
        </div>
      </BottomSheet>

      {/* Interactive CIBIL Quiz Sheet */}
      <BottomSheet open={quizOpen} onClose={() => setQuizOpen(false)} title="CIBIL Score Challenge">
        <AnimatePresence mode="wait">
          {quizIndex < quizQuestions.length ? (
            <motion.div
              key={quizIndex}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-3"
            >
              <p className="text-xs font-medium text-[#0B57D0]">
                Question {quizIndex + 1} of {quizQuestions.length}
              </p>
              <p className="text-[15px] font-medium text-[var(--sp-text)]">
                {quizQuestions[quizIndex].q}
              </p>
              <div className="space-y-2">
                {quizQuestions[quizIndex].options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (idx === quizQuestions[quizIndex].answer) {
                        setQuizScore((s) => s + 1);
                      }
                      setQuizIndex((q) => q + 1);
                    }}
                    className="w-full text-left rounded-xl border border-[var(--sp-border)] px-3.5 py-2.5 text-sm hover:bg-[var(--sp-surface)] text-[var(--sp-text)]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="quiz-done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-3 text-center space-y-3"
            >
              <Sparkles className="h-9 w-9 text-[#FABB05] mx-auto" />
              <p className="text-lg font-semibold text-[var(--sp-text)]">
                You scored {quizScore} / {quizQuestions.length}!
              </p>
              <p className="text-sm text-[var(--sp-text-muted)]">
                Keep paying bills on time and keeping card utilisation below 30% to reach 750+.
              </p>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                className="w-full rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-medium"
              >
                Got it
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </BottomSheet>

      {/* Instant Loan Sheet */}
      <BottomSheet open={loanSheetOpen} onClose={() => setLoanSheetOpen(false)} title="Instant loans up to ₹8 lakh">
        <div className="space-y-4">
          <p className="text-sm text-[var(--sp-text-muted)] leading-relaxed">
            Based on your CIBIL score of <strong className="text-[var(--sp-text)]">{cibil.score}</strong>, you are pre-qualified for instant digital personal loan offers up to ₹8,00,000 with zero physical paperwork.
          </p>
          <button
            type="button"
            onClick={() => {
              showToast('Pre-approved loan eligibility submitted', 'success');
              setLoanSheetOpen(false);
            }}
            className="w-full rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-medium"
          >
            Check personalised offers
          </button>
        </div>
      </BottomSheet>
    </motion.div>
  );
};
