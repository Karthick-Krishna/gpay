import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Clock } from 'lucide-react';
import { Transaction } from '../types';
import { formatGpayDate, formatINR } from '../utils/format';
import { ContactAvatar } from './ContactAvatar';
import { TelecomBadge } from './GpayArtwork';

interface TransactionItemProps {
  transaction: Transaction;
  compact?: boolean;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
  const navigate = useNavigate();
  const isReceived = transaction.direction === 'received';

  const lowerName = transaction.counterpartyName.toLowerCase();
  const isBsnl = lowerName.includes('bsnl');
  const isJio = lowerName.includes('jio');
  const isVi = lowerName.includes('vi ');
  const isAirtel = lowerName.includes('airtel');
  const isMalarVi = lowerName === 'malar vizhi';

  return (
    <button
      type="button"
      onClick={() => navigate(`/transactions/${transaction.id}`)}
      className="w-full flex items-start justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--sp-surface)] active:bg-[var(--sp-surface-2)] transition-colors rounded-2xl"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        {isMalarVi ? (
          <div className="h-10.5 w-10.5 rounded-full bg-white border border-[#E0E2E0] flex flex-col items-center justify-center shrink-0">
            <span className="h-4.5 w-4.5 rounded-[4px] bg-[#E60000] text-white text-[9.5px] font-extrabold flex items-center justify-center leading-none">
              V!
            </span>
            <span className="text-[4.5px] font-semibold text-[#444746] tracking-tight mt-0.5">
              Vodafone Idea
            </span>
          </div>
        ) : isBsnl ? (
          <div className="scale-[0.82] -m-1 shrink-0">
            <TelecomBadge brand="BSNL" />
          </div>
        ) : isJio ? (
          <div className="scale-[0.82] -m-1 shrink-0">
            <TelecomBadge brand="Jio" />
          </div>
        ) : isVi ? (
          <div className="scale-[0.82] -m-1 shrink-0">
            <TelecomBadge brand="Vi" />
          </div>
        ) : isAirtel ? (
          <div className="scale-[0.82] -m-1 shrink-0">
            <TelecomBadge brand="Airtel" />
          </div>
        ) : (
          <ContactAvatar
            initials={transaction.counterpartyInitials}
            color={transaction.counterpartyColor}
            size="md"
            className="!h-10.5 !w-10.5 shrink-0"
            circleClassName="!text-[17px] !font-normal"
          />
        )}

        <div className="min-w-0">
          <p className="text-[16px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
            {transaction.counterpartyName}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-[13.5px] font-normal text-[#444746] dark:text-[var(--sp-text-muted)]">
              {formatGpayDate(transaction.timestamp)}
            </p>
            {transaction.status === 'failed' && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sp-danger)]">
                <AlertCircle className="h-3 w-3" /> Failed
              </span>
            )}
            {transaction.status === 'pending' && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sp-warning)]">
                <Clock className="h-3 w-3" /> Pending
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="text-right shrink-0 pt-0.5">
        <p
          className={`text-[15.5px] font-medium tabular-nums ${
            transaction.status === 'failed'
              ? 'text-[var(--sp-text-subtle)] line-through'
              : isReceived
                ? 'text-[#188038] dark:text-[#81C995]'
                : 'text-[#1F1F1F] dark:text-[var(--sp-text)]'
          }`}
        >
          {isReceived ? '+ ' : ''}
          {formatINR(transaction.amount)}
        </p>
      </div>
    </button>
  );
};
