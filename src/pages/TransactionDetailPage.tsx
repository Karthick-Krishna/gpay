import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  HelpCircle,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import {
  downloadDemoReceipt,
  formatDateTime,
  formatINR,
  shareDemoReceipt,
} from '../utils/format';

export const TransactionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { transactions, profile, showToast } = useApp();

  const tx = transactions.find((t) => t.id === id);

  if (!tx) {
    return (
      <div>
        <SubPageHeader title="Transaction" />
        <div className="p-8 text-center space-y-3">
          <p className="text-sm text-[var(--sp-text-muted)]">Transaction not found.</p>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] px-5 py-2.5 text-sm font-semibold"
          >
            Back to history
          </button>
        </div>
      </div>
    );
  }

  const statusConfig = {
    success: {
      label: 'Completed',
      icon: CheckCircle2,
      color: 'text-[var(--sp-success)]',
    },
    pending: {
      label: 'Pending',
      icon: Clock,
      color: 'text-[var(--sp-warning)]',
    },
    failed: {
      label: 'Failed',
      icon: AlertCircle,
      color: 'text-[var(--sp-danger)]',
    },
  }[tx.status];

  const StatusIcon = statusConfig.icon;
  const isReceived = tx.direction === 'received';

  return (
    <div>
      <SubPageHeader title="" />

      <div className="px-5 pb-6 space-y-5">
        {/* Authentic GPay Top Summary */}
        <div className="flex flex-col items-center text-center space-y-2 pt-1">
          <ContactAvatar
            initials={tx.counterpartyInitials}
            color={tx.counterpartyColor}
            size="lg"
          />
          <p className="text-base font-medium text-[var(--sp-text)]">
            {isReceived ? `From ${tx.counterpartyName}` : `To ${tx.counterpartyName}`}
          </p>
          {tx.counterpartyPhone && (
            <p className="text-xs text-[var(--sp-text-muted)]">{tx.counterpartyPhone}</p>
          )}
          <p className="text-5xl font-normal text-[var(--sp-text)] pt-2 tabular-nums">
            {isReceived ? '+' : ''}
            {formatINR(tx.amount, !Number.isInteger(tx.amount))}
          </p>
          {tx.counterpartyId && (
            <button
              type="button"
              onClick={() => navigate(`/pay/${tx.counterpartyId}`)}
              className="mt-1 rounded-full bg-[#D3E3FD] text-[#041E49] px-5 py-1.5 text-xs font-semibold"
            >
              Pay again
            </button>
          )}
          <div className={`flex items-center gap-1.5 pt-2 text-sm font-medium ${statusConfig.color}`}>
            <StatusIcon className="h-4 w-4" />
            <span>{statusConfig.label}</span>
          </div>
          <p className="text-xs text-[var(--sp-text-muted)]">{formatDateTime(tx.timestamp)}</p>
        </div>

        {/* Bank / UPI Info Card */}
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 space-y-3.5 text-sm">
          <div className="pb-2 border-b border-[var(--sp-border)]">
            <p className="text-xs text-[var(--sp-text-muted)]">
              {isReceived ? 'Credited to' : 'Paid with'}
            </p>
            <p className="text-sm font-medium text-[var(--sp-text)] mt-0.5">{tx.sourceLabel}</p>
          </div>

          <div>
            <p className="text-xs text-[var(--sp-text-muted)]">UPI transaction ID</p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(tx.referenceId);
                showToast('UPI transaction ID copied');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--sp-text)] mt-0.5"
            >
              {tx.referenceId}
              <Copy className="h-3.5 w-3.5 text-[var(--sp-text-muted)]" />
            </button>
          </div>

          <div>
            <p className="text-xs text-[var(--sp-text-muted)]">
              {isReceived ? 'From' : `To: ${tx.counterpartyName}`}
            </p>
            <p className="text-sm text-[var(--sp-text)] mt-0.5">{tx.counterpartyUpiId}</p>
          </div>

          <div>
            <p className="text-xs text-[var(--sp-text-muted)]">
              {isReceived ? `To: ${profile.name}` : `From: ${profile.name}`}
            </p>
            <p className="text-sm text-[var(--sp-text)] mt-0.5">{profile.primaryUpiId}</p>
          </div>

          {tx.note && (
            <div>
              <p className="text-xs text-[var(--sp-text-muted)]">Note</p>
              <p className="text-sm text-[var(--sp-text)] mt-0.5">{tx.note}</p>
            </div>
          )}

          {tx.failureReason && (
            <div className="rounded-xl bg-[var(--sp-danger-bg)] text-[var(--sp-danger)] p-3 text-xs">
              {tx.failureReason}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/help?tx=${tx.id}`)}
            className="flex items-center gap-2 rounded-full border border-[var(--sp-border)] px-4 py-2.5 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <HelpCircle className="h-4 w-4 text-[var(--sp-primary)]" />
            Having issues?
          </button>
          <button
            type="button"
            onClick={async () => {
              const res = await shareDemoReceipt({
                recipientName: tx.counterpartyName,
                amount: tx.amount,
                referenceId: tx.referenceId,
                status: tx.status,
              });
              showToast(res === 'shared' ? 'Shared' : 'Copied receipt', 'success');
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--sp-border)] px-4 py-2.5 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <Share2 className="h-4 w-4 text-[var(--sp-primary)]" />
            Share
          </button>
          <button
            type="button"
            onClick={() => {
              downloadDemoReceipt({
                referenceId: tx.referenceId,
                recipientName: tx.counterpartyName,
                recipientUpiId: tx.counterpartyUpiId,
                amount: tx.amount,
                status: tx.status,
                sourceLabel: tx.sourceLabel,
                timestamp: tx.timestamp,
                note: tx.note,
              });
              showToast('Receipt saved', 'success');
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--sp-border)] px-4 py-2.5 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <Download className="h-4 w-4 text-[var(--sp-primary)]" />
            Receipt
          </button>
        </div>

        {tx.status === 'failed' && tx.counterpartyId && (
          <button
            type="button"
            onClick={() => navigate(`/pay/${tx.counterpartyId}`)}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 text-sm font-semibold"
          >
            <RotateCcw className="h-4 w-4" />
            Retry payment
          </button>
        )}
      </div>
    </div>
  );
};
