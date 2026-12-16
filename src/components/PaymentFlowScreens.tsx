import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Landmark,
  RotateCcw,
  Share2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { downloadDemoReceipt, formatDateTime, formatINR, shareDemoReceipt } from '../utils/format';
import { BottomSheet } from './BottomSheet';
import { ContactAvatar } from './ContactAvatar';
import { BankEmblem } from './GpayArtwork';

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
