import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  MoreVertical,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MonthlyTransactionList } from '../components/MonthlyTransactionList';
import { BottomSheet } from '../components/BottomSheet';
import { UpiOfficialLogo } from '../components/UpiOfficialLogo';
import { formatINR } from '../utils/format';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'submit'] as const;

const CheckingBalanceBadgeIcon: React.FC = () => (
  <svg viewBox="0 0 38 34" className="w-9 h-8 shrink-0" fill="none" aria-hidden="true">
    {/* Rounded bankbook / card outline */}
    <rect
      x="3"
      y="4"
      width="25"
      height="21"
      rx="3.5"
      stroke="#1C234A"
      strokeWidth="2.2"
    />
    {/* Rupee symbol inside */}
    <path
      d="M12.5 10h6.2M12.5 13.2h6.2M14.8 10c1.6 0 2.6.75 2.6 1.75s-1 1.75-2.6 1.75h-2l4 4.2"
      stroke="#1C234A"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Cutout mask behind question mark so it cleanly overlaps card corner */}
    <circle cx="28.5" cy="24.5" r="7" fill="#EBEDF6" />
    {/* Bold ? overlapping bottom-right */}
    <path
      d="M25.7 21.5c0-1.6 1.25-2.7 2.95-2.7 1.65 0 2.85 1 2.85 2.45 0 1.05-.65 1.75-1.65 2.35-.75.45-1.1.85-1.1 1.6v.4"
      stroke="#1C234A"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <circle cx="28.75" cy="28.3" r="1.25" fill="#1C234A" />
  </svg>
);

const BankCardLogoChip: React.FC<{ shortName: string; accentColor: string }> = ({
  shortName,
  accentColor,
}) => (
  <div className="rounded-md border border-[#E0E2E0] bg-white px-2.5 py-1.5 flex items-center justify-center shrink-0 w-[72px] h-[42px]">
    {shortName === 'HSBC' ? (
      <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
        <path
          fill="#DB0011"
          d="m24 12.007-5.996 5.997V5.996L24 12.007zm-5.996-6.01H6.01l5.996 6.01 5.997-6.01zM0 12.006l6.01 5.997V5.996L0 12.007zm6.01 5.997h11.994l-5.997-5.997-5.996 5.997z"
        />
      </svg>
    ) : shortName === 'IOB' ? (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
        <path d="M11 8L16 13L11 18L6 13L11 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 8L26 13L21 18L16 13L21 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M11 16L16 21L11 26L6 21L11 16Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 16L26 21L21 26L16 21L21 16Z" stroke="#0089D0" strokeWidth="2.2" />
      </svg>
    ) : (
      <span className="text-[11px] font-bold" style={{ color: accentColor }}>
        {shortName}
      </span>
    )}
  </div>
);

export const CheckBalancePage: React.FC = () => {
  const navigate = useNavigate();
  const { bankId } = useParams<{ bankId?: string }>();
  const { bankAccounts, transactions } = useApp();

  const bank =
    bankAccounts.find((b) => b.id === bankId) ??
    bankAccounts.find((b) => b.isDefault) ??
    bankAccounts[0];

  const [step, setStep] = useState<'pin' | 'loading' | 'result'>('pin');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const balanceBoxRef = useRef<HTMLDivElement>(null);
  const balanceTextRef = useRef<HTMLParagraphElement>(null);
  const [balanceFontSize, setBalanceFontSize] = useState<number>(40);

  useLayoutEffect(() => {
    if (step !== 'result') return;
    const fitBalance = () => {
      const box = balanceBoxRef.current;
      const text = balanceTextRef.current;
      if (!box || !text) return;
      const currentSize = parseFloat(getComputedStyle(text).fontSize) || 40;
      const available = box.clientWidth;
      const textWidth = text.scrollWidth;
      if (available > 0 && textWidth > 0) {
        const fitted = Math.floor((currentSize * (available - 2)) / textWidth);
        setBalanceFontSize(Math.min(54, Math.max(26, fitted)));
      }
    };

    fitBalance();
    const ro = new ResizeObserver(fitBalance);
    if (balanceBoxRef.current) ro.observe(balanceBoxRef.current);
    document.fonts?.ready.then(fitBalance).catch(() => {});
    return () => ro.disconnect();
  }, [step, bank?.demoBalance]);

  const handleSubmit = () => {
    if (pin.length !== 6) return;
    if (pin !== '002831') {
      setPin('');
      setPinError('Incorrect UPI PIN. Please enter the 6-digit UPI PIN.');
      navigator.vibrate?.(60);
      return;
    }
    setPinError('');
    setPin('');
    setStep('loading');
    setTimeout(() => {
      setStep('result');
    }, 750);
  };

  const handleKey = (key: (typeof KEYS)[number]) => {
    if (key === 'del') {
      setPin((prev) => prev.slice(0, -1));
      if (pinError) setPinError('');
      return;
    }
    if (key === 'submit') {
      handleSubmit();
      return;
    }
    if (pinError) setPinError('');
    setPin((prev) => (prev.length < 6 ? prev + key : prev));
  };

  useEffect(() => {
    if (step !== 'pin') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        setPin((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && pin.length === 6) {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (step === 'loading') {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="h-10 w-10 text-[#0B57D0] animate-spin" />
        <p className="mt-4 text-sm font-medium text-[var(--sp-text)]">
          Checking bank balance...
        </p>
      </div>
    );
  }

  /* Exact UI matching uploaded Bank balance image with very light shade grey box */
  if (step === 'result') {
    const accountSpecific = transactions.filter((t) => t.bankAccountId === bank.id);
    const bankTransactions = accountSpecific.length > 0 ? accountSpecific : transactions;
    const formattedAmount = formatINR(bank.demoBalance, true).replace(/^₹/, '');

    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between"
      >
        <div>
          {/* Top Bar: < Chevron + 3-dot Menu */}
          <header className="px-2 pt-3 pb-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/money')}
              aria-label="Back to Money"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More options"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </header>

          <div className="px-4 pt-1 pb-4 space-y-6">
            <h1 className="text-[26px] font-bold text-[var(--sp-text)] px-1">
              Bank balance
            </h1>

            {/* Very Light Shade Grey Balance Card matching uploaded screenshot */}
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[var(--sp-surface)] px-4 py-5">
              <div ref={balanceBoxRef} className="w-full overflow-hidden">
                <p
                  ref={balanceTextRef}
                  style={{ fontSize: `${balanceFontSize}px` }}
                  className="inline-flex items-baseline gap-0.5 text-[var(--sp-text)] tabular-nums leading-none whitespace-nowrap font-normal tracking-[-0.025em]"
                >
                  <span className="text-[0.6em] font-normal text-[#444746] dark:text-[#C4C7C5]">
                    ₹
                  </span>
                  <span>{formattedAmount}</span>
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[15px] text-[var(--sp-text)] font-normal leading-snug">
                    {bank.bankName}
                  </p>
                  <p className="text-[15px] text-[var(--sp-text)] font-normal leading-snug">
                    {bank.maskedAccount}
                  </p>
                  <p className="text-[13px] text-[var(--sp-text-muted)] mt-0.5">
                    {bank.accountType} account
                  </p>
                </div>

                <BankCardLogoChip
                  shortName={bank.shortName}
                  accentColor={bank.accentColor}
                />
              </div>
            </div>

            {/* Transaction history section */}
            <section className="pt-1">
              <div className="flex items-center justify-between px-1 mb-2">
                <h2 className="text-[21px] font-bold text-[var(--sp-text)]">
                  Transaction history
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/history')}
                  className="text-sm font-medium text-[#0B57D0] dark:text-[#A8C7FA] inline-flex items-center gap-0.5"
                >
                  See all <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <MonthlyTransactionList transactions={bankTransactions} />
            </section>
          </div>
        </div>

        {/* Bottom SBI | POWERED BY UPI Footer matching uploaded screenshot */}
        <footer className="py-4 pb-safe flex items-center justify-center gap-3">
          <div className="inline-flex items-center gap-1.5">
            <span className="h-4.5 w-4.5 rounded-full bg-[#00A9E0] flex items-center justify-center relative">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <span className="absolute bottom-0 w-0.5 h-2 bg-white" />
            </span>
            <span className="text-[13px] font-extrabold tracking-tight text-[#1C2E6B] dark:text-[#A8C7FA]">
              SBI
            </span>
          </div>

          <span className="h-5 w-px bg-[var(--sp-border)]" />

          <div className="flex flex-col leading-none">
            <span className="text-[7px] font-semibold tracking-wider text-[var(--sp-text-muted)] uppercase mb-0.5">
              POWERED BY
            </span>
            <UpiOfficialLogo className="w-[54px] h-auto" />
          </div>
        </footer>

        <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Options">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setStep('pin');
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
            >
              Refresh balance
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/banks');
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
            >
              Manage bank accounts
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/help');
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
            >
              Help & feedback
            </button>
          </div>
        </BottomSheet>
      </motion.div>
    );
  }

  /* Exact UI of uploaded UPI PIN Entry Screen */
  return (
    <div className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] flex flex-col justify-between select-none">
      <div>
        {/* Top Row: Official UPI Logo + Bank Name on left, X button on right */}
        <header className="bg-[#FFFFFF] dark:bg-[var(--sp-bg)] px-5 pt-2 pb-2.5 flex items-center justify-between border-b border-[#E0E3ED] dark:border-[var(--sp-border)]">
          <div>
            <div className="pl-1">
              <UpiOfficialLogo className="w-[82px] h-auto" />
            </div>
            <p className="mt-2 font-['Roboto',sans-serif] text-[18px] font-normal tracking-normal text-[#1A1F4B] dark:text-[var(--sp-text)] leading-tight">
              {bank.bankName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Close"
            className="h-9 w-9 -mr-1.5 rounded-full flex items-center justify-center text-[#1A1F4B] dark:text-[var(--sp-text)] hover:bg-black/5"
          >
            <X className="h-6 w-6 stroke-[1.4]" />
          </button>
        </header>

        {/* Soft Periwinkle Card Banner matching uploaded screenshot */}
        <div className="mx-3.5 mt-3 rounded-lg bg-[#EBEDF6] dark:bg-[#232635] px-4 py-3.5 flex items-center justify-between gap-3">
          <p className="text-[16.5px] font-semibold text-[#1C234A] dark:text-[#E3E3E3] leading-[1.28]">
            You are checking your
            <br />
            account balance
          </p>
          <CheckingBalanceBadgeIcon />
        </div>

        {/* Center PIN Prompt & 6 Circular Dots */}
        <div className="px-6 pt-16 pb-6 flex flex-col items-center text-center">
          <p className="text-[13.5px] font-semibold tracking-[0.02em] text-[#2B2D33] dark:text-[var(--sp-text)] uppercase">
            ENTER 6-DIGIT UPI PIN
          </p>

          <motion.div
            key={pinError ? 'err' : 'ok'}
            animate={pinError ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-5 flex items-center justify-center gap-5"
          >
            {Array.from({ length: 6 }).map((_, idx) => {
              const filled = idx < pin.length;
              return (
                <span
                  key={idx}
                  className={`h-4.5 w-4.5 rounded-full border-[1.25px] transition-all ${
                    filled
                      ? 'bg-[#1C234A] dark:bg-white border-[#1C234A] dark:border-white scale-105'
                      : pinError
                        ? 'bg-transparent border-[#C5221F]'
                        : 'bg-transparent border-[#3C4043] dark:border-[#8E918F]'
                  }`}
                />
              );
            })}
          </motion.div>

          {pinError && (
            <p className="mt-4 text-[12.5px] font-medium text-[#C5221F]">
              {pinError}
            </p>
          )}
        </div>
      </div>

      {/* Warning Line + Pill Keypad matching uploaded screenshot */}
      <div>
        <div className="flex items-center justify-center gap-2 pb-3.5 px-4">
          <Info className="h-4 w-4 text-[#C68B2C] shrink-0" />
          <p className="text-[12.5px] text-[#3C4043] dark:text-[#9AA0A6]">
            Never enter your UPI PIN to receive money
          </p>
        </div>

        <div className="bg-[#EAEEF5] dark:bg-[var(--sp-surface)] border-t border-[#E1E5EF] dark:border-[var(--sp-border)] px-3 pt-3 pb-3">
          <div className="grid grid-cols-3 gap-2.5">
            {KEYS.map((key) => {
              if (key === 'submit') {
                const ready = pin.length === 6;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!ready}
                    onClick={() => handleKey('submit')}
                    aria-label="Check balance"
                    className={`h-13 rounded-full flex items-center justify-center text-[13px] font-semibold tracking-wider transition-opacity ${
                      ready
                        ? 'bg-[#1B265B] text-white opacity-100'
                        : 'bg-[#1B265B] text-white opacity-85'
                    }`}
                  >
                    CHECK
                  </button>
                );
              }
              if (key === 'del') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKey('del')}
                    aria-label="Delete"
                    className="h-13 rounded-full bg-[#C3CAD9] dark:bg-[var(--sp-surface-2)] flex items-center justify-center active:brightness-95"
                  >
                    <svg viewBox="0 0 24 18" className="w-6 h-4.5" fill="none" aria-hidden="true">
                      <path
                        d="M7.5 2C6.8 2 6.2 2.35 5.8 2.9L1.6 8.4C1.2 8.75 1.2 9.25 1.6 9.6L5.8 15.1C6.2 15.65 6.8 16 7.5 16H20.5C21.6 16 22.5 15.1 22.5 14V4C22.5 2.9 21.6 2 20.5 2H7.5Z"
                        fill="#1F1F1F"
                      />
                      <path
                        d="M11 6.5L16 11.5M16 6.5L11 11.5"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className="h-13 rounded-full bg-[#F8F9FC] dark:bg-[var(--sp-surface-2)] flex items-center justify-center text-[23px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] active:bg-[#E4E7F0] dark:active:bg-[var(--sp-surface-3)] transition-colors"
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
