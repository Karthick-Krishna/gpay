import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Landmark,
  MoreVertical,
  RotateCcw,
  Share2,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { downloadDemoReceipt, formatDateTime, formatINR, shareDemoReceipt } from '../utils/format';
import { BottomSheet } from './BottomSheet';
import { ContactAvatar } from './ContactAvatar';
import { BankEmblem } from './GpayArtwork';
import { PaymentKeypad } from './PaymentKeypad';

interface PaymentAccountSheetProps {
  open: boolean;
  onClose: () => void;
  amount: number;
  selectedSource: { type: PaymentSourceType; bankId?: string };
  onSelect: (source: { type: PaymentSourceType; bankId?: string }) => void;
}

export const PaymentAccountSheet: React.FC<PaymentAccountSheetProps> = ({
  open,
  onClose,
  amount,
  selectedSource,
  onSelect,
}) => {
  const { bankAccounts, upiLite } = useApp();
  const liteEligible = upiLite.enabled && amount > 0 && amount <= 500 && upiLite.balance >= amount;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Choose account to pay with"
    >
      <div className="space-y-2.5">
        {upiLite.enabled && (
          <button
            type="button"
            disabled={!liteEligible}
            onClick={() => {
              onSelect({ type: 'upi_lite' });
              onClose();
            }}
            className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors ${
              selectedSource.type === 'upi_lite'
                ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)]/40'
                : 'border-[var(--sp-border)] bg-[var(--sp-surface)]'
            } ${!liteEligible ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[var(--sp-surface-2)]'}`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] flex items-center justify-center">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--sp-text)]">UPI Lite</p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  Balance: {formatINR(upiLite.balance, true)}{' '}
                  {amount > 500
                    ? '• Limit ₹500 per payment'
                    : upiLite.balance < amount
                      ? '• Low balance'
                      : '• PIN-less'}
                </p>
              </div>
            </div>
            {selectedSource.type === 'upi_lite' && (
              <Check className="h-5 w-5 text-[var(--sp-primary)] shrink-0" />
            )}
          </button>
        )}

        {bankAccounts.map((bank) => {
          const isSelected = selectedSource.type === 'bank' && selectedSource.bankId === bank.id;
          return (
            <button
              key={bank.id}
              type="button"
              onClick={() => {
                onSelect({ type: 'bank', bankId: bank.id });
                onClose();
              }}
              className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors ${
                isSelected
                  ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)]/40'
                  : 'border-[var(--sp-border)] bg-[var(--sp-surface)] hover:bg-[var(--sp-surface-2)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <BankEmblem bank={bank} size={40} />
                <div>
                  <p className="text-sm font-medium text-[var(--sp-text)]">
                    {bank.bankName} {bank.maskedAccount}
                  </p>
                  <p className="text-xs text-[var(--sp-text-muted)]">
                    {bank.accountType} account
                  </p>
                </div>
              </div>
              {isSelected && <Check className="h-5 w-5 text-[var(--sp-primary)] shrink-0" />}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
};

interface ConfirmationScreenProps {
  recipientName: string;
  recipientUpiId: string;
  recipientInitials: string;
  recipientColor: string;
  amount: number;
  note?: string;
  sourceLabel: string;
  outcome: TransactionStatus;
  onOutcomeChange: (outcome: TransactionStatus) => void;
  onConfirm: () => void;
  onBack: () => void;
  isProcessing?: boolean;
  actionLabel?: string;
}

export const ConfirmationScreen: React.FC<ConfirmationScreenProps> = ({
  recipientName,
  recipientUpiId,
  recipientInitials,
  recipientColor,
  amount,
  note,
  sourceLabel,
  onConfirm,
  onBack,
  isProcessing = false,
  actionLabel = 'Pay',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 space-y-6"
    >
      <div className="pt-4 text-center space-y-3">
        <div className="flex justify-center">
          <ContactAvatar
            initials={recipientInitials}
            color={recipientColor}
            size="lg"
          />
        </div>
        <div>
          <p className="text-xs text-[var(--sp-text-muted)]">Paying {recipientName}</p>
          <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">{recipientUpiId}</p>
        </div>
        <p className="text-5xl font-medium tracking-tight text-[var(--sp-text)] tabular-nums pt-1">
          {formatINR(amount, !Number.isInteger(amount))}
        </p>
        {note && (
          <p className="inline-block rounded-full bg-[var(--sp-surface-2)] px-4 py-1.5 text-xs text-[var(--sp-text)]">
            {note}
          </p>
        )}
      </div>

      <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 flex items-center justify-between text-sm">
        <span className="text-[var(--sp-text-muted)] flex items-center gap-2.5">
          <Landmark className="h-4 w-4 text-[var(--sp-primary)]" />
          Paying with
        </span>
        <span className="font-medium text-[var(--sp-text)]">{sourceLabel}</span>
      </div>

      <div className="flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          disabled={isProcessing}
          onClick={onConfirm}
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 px-6 font-semibold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 sp-press"
        >
          {isProcessing ? 'Paying...' : `${actionLabel} ${formatINR(amount, !Number.isInteger(amount))}`}
        </button>
        <button
          type="button"
          disabled={isProcessing}
          onClick={onBack}
          className="w-full rounded-full py-3 px-6 font-medium text-sm text-[var(--sp-primary)] hover:bg-[var(--sp-surface)]"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
};

interface PaymentResultScreenProps {
  transaction: Transaction;
  onDone: () => void;
  onRetry?: () => void;
}

export const PaymentResultScreen: React.FC<PaymentResultScreenProps> = ({
  transaction,
  onDone,
  onRetry,
}) => {
  const { showToast } = useApp();

  const statusMeta = {
    success: {
      title: `Paid ${formatINR(transaction.amount, !Number.isInteger(transaction.amount))}`,
      subtitle: `to ${transaction.counterpartyName}`,
      bg: 'bg-[#0B57D0]',
      icon: CheckCircle2,
    },
    pending: {
      title: `Payment pending`,
      subtitle: `${formatINR(transaction.amount)} to ${transaction.counterpartyName}`,
      bg: 'bg-[#E37400]',
      icon: Clock,
    },
    failed: {
      title: 'Payment failed',
      subtitle: transaction.failureReason || 'Could not complete payment',
      bg: 'bg-[#B3261E]',
      icon: AlertCircle,
    },
  }[transaction.status];

  const StatusIcon = statusMeta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-[88dvh] flex flex-col justify-between p-5"
    >
      <div className="flex flex-col items-center text-center pt-10">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className={`h-20 w-20 rounded-full ${statusMeta.bg} text-white flex items-center justify-center shadow-lg`}
        >
          <StatusIcon className="h-11 w-11" />
        </motion.div>

        <h2 className="mt-6 text-3xl font-semibold text-[var(--sp-text)] tabular-nums">
          {statusMeta.title}
        </h2>
        <p className="text-base font-medium text-[var(--sp-text)] mt-1">
          {statusMeta.subtitle}
        </p>
        <p className="text-xs text-[var(--sp-text-muted)] mt-1">
          {transaction.counterpartyUpiId}
        </p>

        <div className="w-full mt-8 rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 text-left space-y-2.5 text-xs">
          <div className="flex justify-between gap-3">
            <span className="text-[var(--sp-text-muted)]">Date & time</span>
            <span className="text-[var(--sp-text)] font-medium">
              {formatDateTime(transaction.timestamp)}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[var(--sp-text-muted)]">Paid using</span>
            <span className="text-[var(--sp-text)] font-medium">{transaction.sourceLabel}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[var(--sp-text-muted)]">UPI transaction ID</span>
            <span className="font-mono text-[var(--sp-text)]">{transaction.referenceId}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 pt-6">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={async () => {
              const res = await shareDemoReceipt({
                recipientName: transaction.counterpartyName,
                amount: transaction.amount,
                referenceId: transaction.referenceId,
                status: transaction.status,
              });
              showToast(res === 'shared' ? 'Receipt shared' : 'Receipt copied', 'success');
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--sp-border)] px-5 py-2.5 text-xs font-medium text-[var(--sp-primary)] hover:bg-[var(--sp-surface)]"
          >
            <Share2 className="h-4 w-4" /> Share
          </button>
          <button
            type="button"
            onClick={() => {
              downloadDemoReceipt({
                referenceId: transaction.referenceId,
                recipientName: transaction.counterpartyName,
                recipientUpiId: transaction.counterpartyUpiId,
                amount: transaction.amount,
                status: transaction.status,
                sourceLabel: transaction.sourceLabel,
                timestamp: transaction.timestamp,
                note: transaction.note,
              });
              showToast('Receipt saved', 'success');
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--sp-border)] px-5 py-2.5 text-xs font-medium text-[var(--sp-primary)] hover:bg-[var(--sp-surface)]"
          >
            <Download className="h-4 w-4" /> Receipt
          </button>
        </div>

        {transaction.status === 'failed' && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="w-full flex items-center justify-center gap-2 rounded-full border border-[var(--sp-primary)] text-[var(--sp-primary)] py-3 px-6 font-semibold text-sm"
          >
            <RotateCcw className="h-4 w-4" /> Retry payment
          </button>
        )}

        <button
          type="button"
          onClick={onDone}
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 px-6 font-semibold text-sm sp-press"
        >
          Done
        </button>
      </div>
    </motion.div>
  );
};

interface PaymentAmountScreenProps {
  recipientName: string;
  bankingName?: string;
  recipientPhone?: string;
  recipientUpiId: string;
  recipientInitials: string;
  recipientColor: string;
  subtitle?: string;
  amountStr: string;
  onAmountChange: (next: string) => void;
  note: string;
  onNoteChange: (next: string) => void;
  sourceLabel: string;
  source: { type: PaymentSourceType; bankId?: string };
  onSourceChange: (source: { type: PaymentSourceType; bankId?: string }) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const PaymentAmountScreen: React.FC<PaymentAmountScreenProps> = ({
  recipientName,
  bankingName,
  recipientPhone,
  recipientUpiId,
  recipientInitials,
  recipientColor,
  subtitle,
  amountStr,
  onAmountChange,
  note,
  onNoteChange,
  sourceLabel,
  source,
  onSourceChange,
  onBack,
  onContinue,
}) => {
  const { showToast } = useApp();
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const parsedAmount = Number(amountStr || '0');
  const displayBankingName = bankingName || recipientName;
  const isViCellcom =
    recipientName.toLowerCase().includes('malar') ||
    recipientName.toLowerCase().includes('cellc') ||
    subtitle?.toLowerCase().includes('vi sscellcom');

  const isEmpty = !amountStr || amountStr === '0';
  const amountTextSize =
    amountStr.length >= 9
      ? 'text-[44px]'
      : amountStr.length >= 7
        ? 'text-[52px]'
        : 'text-[64px]';

  const handleNext = () => {
    if (parsedAmount <= 0) {
      showToast('Enter an amount to continue', 'error');
      return;
    }
    onContinue();
  };

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-[var(--sp-bg)]">
      {/* Top Bar: X on left, (!) and ⋮ on right */}
      <header className="h-14 px-4 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Close"
          className="h-10 w-10 -ml-2 rounded-full flex items-center justify-center text-[#3C4043] dark:text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
        >
          <X className="h-6 w-6 stroke-[2]" />
        </button>

        <div className="flex items-center gap-1 -mr-1.5">
          <button
            type="button"
            onClick={() => showToast(`Verified banking name: ${displayBankingName}`, 'default')}
            aria-label="Payment info"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#3C4043] dark:text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <AlertCircle className="h-[22px] w-[22px] stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#3C4043] dark:text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <MoreVertical className="h-[22px] w-[22px] stroke-[2]" />
          </button>
        </div>
      </header>

      {/* Main Centered Recipient + Amount Area */}
      <div className="flex-1 relative flex flex-col items-center pt-5 px-6">
        {isViCellcom ? (
          <div className="h-[68px] w-[68px] rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <svg viewBox="0 0 64 64" className="w-full h-full" aria-label="Vi SSCELLCOM">
              <rect x="17" y="11" width="30" height="28" rx="6" fill="#E60000" />
              <path
                d="M23.5 18.5L28 32h3.4l4.5-13.5h-3.6l-2.6 8.8-2.6-8.8h-3.6Z"
                fill="#FFFFFF"
              />
              <rect x="37.2" y="23.2" width="3.2" height="8.8" rx="0.9" fill="#FFFFFF" />
              <circle cx="38.8" cy="19.2" r="2" fill="#FFD500" />
              <text
                x="32"
                y="49.5"
                textAnchor="middle"
                fill="#1F1F1F"
                fontSize="6.7"
                fontWeight="700"
                letterSpacing="0.02em"
                fontFamily="Google Sans, Roboto, sans-serif"
              >
                VI SSCELLCOM
              </text>
            </svg>
          </div>
        ) : (
          <ContactAvatar
            initials={recipientInitials}
            color={recipientColor}
            size="xl"
            className="!h-[68px] !w-[68px]"
            circleClassName={`${
              recipientInitials.length >= 3
                ? '!text-[18px]'
                : recipientInitials.length === 2
                  ? '!text-[24px]'
                  : '!text-[30px]'
            } !font-medium`}
          />
        )}

        <h2 className="mt-4 text-[21px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] tracking-[-0.01em] text-center leading-snug">
          Paying {displayBankingName}
        </h2>

        <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-[15px] font-medium text-[#444746] dark:text-[var(--sp-text-muted)] text-center">
          <svg
            viewBox="0 0 20 20"
            className="h-[18px] w-[18px] shrink-0 text-[#3C4043] dark:text-[#C4C7C5]"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M10 1.8L3.5 4.4v5.1c0 4.1 2.8 7.8 6.5 8.7 3.7-.9 6.5-4.6 6.5-8.7V4.4L10 1.8Z"
            />
            <path
              d="M7.2 10.1l1.9 1.9 3.7-3.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Banking name: {displayBankingName}</span>
        </p>

        <p className="mt-1 text-[15px] font-normal text-[#444746] dark:text-[var(--sp-text-muted)] tabular-nums text-center">
          {recipientPhone || recipientUpiId}
        </p>

        {/* Large Centered Amount with Caret */}
        <div className="mt-5 flex items-center justify-center">
          <span className="text-[30px] font-normal text-[#3C4043] dark:text-[var(--sp-text)] mr-1.5 leading-none select-none">
            ₹
          </span>
          {isEmpty ? (
            <span className="inline-flex items-center">
              <span
                className="inline-block w-[1.5px] h-[64px] bg-[#3C4043] dark:bg-[var(--sp-text)] mr-[3px] animate-pulse"
                aria-hidden="true"
              />
              <span className="text-[64px] font-normal leading-none text-[#3C4043] dark:text-[var(--sp-text)] tracking-[-0.02em] tabular-nums">
                0
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center">
              <span
                className={`${amountTextSize} font-normal leading-none text-[#3C4043] dark:text-[var(--sp-text)] tracking-[-0.02em] tabular-nums`}
              >
                {amountStr}
              </span>
              <span
                className="inline-block w-[1.5px] h-[60px] bg-[#3C4043] dark:bg-[var(--sp-text)] ml-[2px] animate-pulse"
                aria-hidden="true"
              />
            </span>
          )}
        </div>

        {/* Borderless Centered Add note */}
        <input
          type="text"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Add note"
          className="mt-5 w-60 text-center bg-transparent text-[17px] font-normal text-[#3C4043] dark:text-[var(--sp-text)] placeholder:text-[#747775] focus:outline-none"
        />

        {/* Floating Blue Rounded-Square Forward Button */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Continue"
          className="absolute right-4 bottom-4 h-[56px] w-[56px] rounded-[16px] bg-[#0B57D0] hover:bg-[#0842A0] text-white shadow-[0_2px_6px_rgba(11,87,208,0.28)] flex items-center justify-center transition-transform active:scale-95"
        >
          <ArrowRight className="h-6 w-6 stroke-[2.2]" />
        </button>
      </div>

      {/* Bottom Exact iOS / GPay Numeric Keypad */}
      <PaymentKeypad value={amountStr} onChange={onAmountChange} onSubmit={handleNext} />

      {/* Overflow Options Sheet (allows switching bank account without cluttering main UI) */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Payment options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setAccountSheetOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Pay with: {sourceLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              showToast('Help & feedback', 'default');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Get help
          </button>
        </div>
      </BottomSheet>

      <PaymentAccountSheet
        open={accountSheetOpen}
        onClose={() => setAccountSheetOpen(false)}
        amount={parsedAmount}
        selectedSource={source}
        onSelect={onSourceChange}
      />
    </div>
  );
};
