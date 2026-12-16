import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Delete,
  Info,
  Loader2,
  MoreVertical,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TransactionItem } from '../components/TransactionItem';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'submit'] as const;

const UpiOfficialMark: React.FC = () => (
  <div className="inline-flex flex-col leading-none select-none">
    <div className="flex items-center gap-0.5">
      <span className="text-[19px] font-extrabold italic tracking-tight text-[#5F6368] dark:text-[#C4C7C5]">
        UPI
      </span>
      <svg viewBox="0 0 16 18" className="w-3.5 h-4 -ml-0.5" fill="none" aria-hidden="true">
        <path d="M2 2L9 9L2 16L4.5 9L2 2Z" fill="#F27B1A" />
        <path d="M6.5 2L13.5 9L6.5 16L9 9L6.5 2Z" fill="#097A3E" />
      </svg>
    </div>
    <span className="text-[6.5px] font-semibold tracking-wider text-[#5F6368] dark:text-[#9AA0A6] uppercase mt-0.5">
      UNIFIED PAYMENTS INTERFACE
    </span>
  </div>
);

const CheckingBalanceBadgeIcon: React.FC = () => (
  <div className="h-11 w-11 rounded-full bg-white/45 dark:bg-white/10 flex items-center justify-center shrink-0">
    <svg viewBox="0 0 36 32" className="w-7 h-6" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="24" height="18" rx="3.5" stroke="#1C2E6B" strokeWidth="2" />
      <path d="M11 9.5h6M11 12.5h6M13.5 9.5c1.5 0 2.3.7 2.3 1.6s-.9 1.6-2.3 1.6h-1.8l3.6 3.5" stroke="#1C2E6B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="28" cy="22" r="6" fill="#E1E4F0" stroke="#1C2E6B" strokeWidth="1.8" />
      <text x="28" y="25.2" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1C2E6B">?</text>
    </svg>
  </div>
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
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSubmit = () => {
    if (pin.length !== 6) return;
    setPin('');
    setStep('loading');
    setTimeout(() => {
      setStep('result');
    }, 750);
  };

  const handleKey = (key: (typeof KEYS)[number]) => {
    if (key === 'del') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (key === 'submit') {
      handleSubmit();
      return;
    }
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
    const bankTransactions = transactions.filter(
      (t) => !t.bankAccountId || t.bankAccountId === bank.id
    );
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
            <h1 className="text-[26px] font-normal text-[var(--sp-text)] px-1">
              Bank balance
            </h1>

            {/* Very Light Shade Grey Balance Card matching uploaded screenshot */}
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[var(--sp-surface)] p-5">
              <p className="flex items-baseline gap-0.5 text-[var(--sp-text)] tabular-nums leading-tight whitespace-nowrap">
                <span className="text-[24px] font-normal text-[#444746] dark:text-[#C4C7C5]">
                  ₹
                </span>
                <span className="text-[clamp(26px,7.6vw,38px)] font-normal tracking-tight">
                  {formattedAmount}
                </span>
              </p>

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
                <h2 className="text-[21px] font-normal text-[var(--sp-text)]">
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

              <div className="-mx-3">
                {bankTransactions.slice(0, 3).map((tx) => (
                  <TransactionItem key={tx.id} transaction={tx} />
                ))}
              </div>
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
            <span className="text-[7px] font-semibold tracking-wider text-[var(--sp-text-muted)] uppercase">
              POWERED BY
            </span>
            <div className="flex items-center gap-0.5 mt-0.5">
              <span className="text-[14px] font-extrabold italic tracking-tight text-[#5F6368] dark:text-[#C4C7C5]">
                UPI
              </span>
              <svg viewBox="0 0 16 18" className="w-3 h-3.5 -ml-0.5" fill="none" aria-hidden="true">
                <path d="M2 2L9 9L2 16L4.5 9L2 2Z" fill="#F27B1A" />
                <path d="M6.5 2L13.5 9L6.5 16L9 9L6.5 2Z" fill="#097A3E" />
              </svg>
            </div>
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

  /* Exact UI of Image 1: Pure White UPI PIN Entry Screen */
  return (
    <div className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] flex flex-col justify-between select-none">
      <div>
        {/* Top Row: UPI Logo + Bank Name on left, X button on right */}
        <header className="px-5 pt-4 pb-3 flex items-start justify-between border-b border-[#E3E5EE] dark:border-[var(--sp-border)]">
          <div>
            <UpiOfficialMark />
            <p className="mt-2 text-[15px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)]">
              {bank.bankName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Close"
            className="h-9 w-9 -mr-1 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
          >
            <X className="h-5 w-5 stroke-[1.75]" />
          </button>
        </header>

        {/* Soft Periwinkle Card Banner matching Image 1 */}
        <div className="mx-4 mt-3 rounded-xl bg-[#E1E4F0] dark:bg-[#232635] px-4 py-3.5 flex items-center justify-between gap-3">
          <p className="text-[14px] font-semibold text-[#1F1F1F] dark:text-[#E3E3E3] leading-snug">
            You are checking your
            <br />
            account balance
          </p>
          <CheckingBalanceBadgeIcon />
        </div>

        {/* Center PIN Prompt & 6 Circular Dots */}
        <div className="px-6 pt-16 pb-6 flex flex-col items-center text-center">
          <p className="text-[13px] font-semibold tracking-wide text-[#1F1F1F] dark:text-[var(--sp-text)] uppercase">
            ENTER 6-DIGIT UPI PIN
          </p>

          <div className="mt-5 flex items-center justify-center gap-4">
            {Array.from({ length: 6 }).map((_, idx) => {
              const filled = idx < pin.length;
              return (
                <span
                  key={idx}
                  className={`h-4.5 w-4.5 rounded-full border transition-all ${
                    filled
                      ? 'bg-[#1F1F1F] dark:bg-white border-[#1F1F1F] dark:border-white scale-105'
                      : 'bg-transparent border-[#3C4043] dark:border-[#8E918F]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Warning Line + Pill Keypad matching Image 1 */}
      <div>
        <div className="flex items-center justify-center gap-2 pb-3 px-4">
          <Info className="h-4 w-4 text-[#C68B2C] shrink-0" />
          <p className="text-[12px] text-[#3C4043] dark:text-[#9AA0A6]">
            Never enter your UPI PIN to receive money
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[var(--sp-surface)] px-3 pt-3 pb-4 pb-safe">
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
                    className={`h-13 rounded-full flex items-center justify-center text-[13px] font-semibold tracking-wide transition-opacity ${
                      ready
                        ? 'bg-[#1C2E6B] text-white opacity-100'
                        : 'bg-[#1C2E6B] text-white opacity-70'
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
                    className="h-13 rounded-full bg-[#DCE1EF] dark:bg-[var(--sp-surface-2)] flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] active:brightness-95"
                  >
                    <Delete className="h-5 w-5 fill-current stroke-[1.5]" />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className="h-13 rounded-full bg-[#F5F7FB] dark:bg-[var(--sp-surface-2)] flex items-center justify-center text-[22px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] active:bg-[#E4E7F0] dark:active:bg-[var(--sp-surface-3)] transition-colors"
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
