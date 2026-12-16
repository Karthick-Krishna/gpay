import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';
import { BottomSheet } from './BottomSheet';
import { BankEmblem } from './GpayArtwork';

interface BalanceCheckModalProps {
  open: boolean;
  onClose: () => void;
  initialBankId?: string;
}

export const BalanceCheckModal: React.FC<BalanceCheckModalProps> = ({
  open,
  onClose,
  initialBankId,
}) => {
  const { bankAccounts } = useApp();
  const [selectedId, setSelectedId] = useState<string>(
    initialBankId ?? bankAccounts.find((b) => b.isDefault)?.id ?? bankAccounts[0]?.id
  );
  const [phase, setPhase] = useState<'loading' | 'done'>('loading');

  useEffect(() => {
    if (!open) return;
    if (initialBankId) setSelectedId(initialBankId);
    setPhase('loading');
    const timer = setTimeout(() => setPhase('done'), 700);
    return () => clearTimeout(timer);
  }, [open, initialBankId]);

  const activeBank =
    bankAccounts.find((b) => b.id === selectedId) ?? bankAccounts[0];

  const handleSwitchBank = (id: string) => {
    setSelectedId(id);
    setPhase('loading');
    setTimeout(() => setPhase('done'), 550);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Bank balance"
    >
      <div className="space-y-5 py-2">
        {bankAccounts.length > 1 && (
          <div className="flex gap-2 overflow-x-auto sp-hscroll pb-1">
            {bankAccounts.map((bank) => (
              <button
                key={bank.id}
                type="button"
                onClick={() => handleSwitchBank(bank.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border ${
                  activeBank?.id === bank.id
                    ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                    : 'border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)]'
                }`}
              >
                {bank.shortName} {bank.maskedAccount}
              </button>
            ))}
          </div>
        )}

        {phase === 'loading' ? (
          <div className="py-10 flex flex-col items-center text-center space-y-3">
            <Loader2 className="h-10 w-10 text-[var(--sp-primary)] animate-spin" />
            <p className="text-sm font-medium text-[var(--sp-text)]">
              Checking balance with {activeBank?.bankName}...
            </p>
          </div>
        ) : (
          <div className="py-4 flex flex-col items-center text-center space-y-4">
            <div className="h-14 w-14 rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--sp-text-muted)]">
                Available account balance
              </p>
              <p className="text-4xl font-semibold text-[var(--sp-text)] mt-1 tabular-nums">
                {formatINR(activeBank?.demoBalance ?? 0, true)}
              </p>
            </div>

            <div className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 flex items-center gap-3 text-left">
              <BankEmblem bank={activeBank} size={40} />
              <div>
                <p className="text-sm font-medium text-[var(--sp-text)]">
                  {activeBank?.bankName} {activeBank?.maskedAccount}
                </p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  {activeBank?.accountType} account
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold"
        >
          Done
        </button>
      </div>
    </BottomSheet>
  );
};
