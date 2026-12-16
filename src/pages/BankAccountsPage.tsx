import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Check,
  CheckCircle2,
  Hash,
  Landmark,
  Plus,
  Trash2,
} from 'lucide-react';
import { INDIAN_BANKS_CATALOG } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { BankAccount } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { BankEmblem } from '../components/GpayArtwork';
import { formatINR } from '../utils/format';

export const BankAccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bankAccounts,
    upiIds,
    setDefaultBank,
    addDemoBankAccount,
    removeDemoBankAccount,
  } = useApp();

  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [addBankOpen, setAddBankOpen] = useState(false);

  const activeSelected = bankAccounts.find((b) => b.id === selectedBank?.id) ?? selectedBank;

  return (
    <div>
      <SubPageHeader
        title="Bank accounts"
        rightSlot={
          <button
            type="button"
            onClick={() => setAddBankOpen(true)}
            className="h-9 px-3 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        }
      />

      <div className="p-4 space-y-4">
        <div className="space-y-3">
          {bankAccounts.map((bank) => {
            const linkedUpi = upiIds.find((u) => u.bankAccountId === bank.id);
            return (
              <div
                key={bank.id}
                className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1"
                  >
                    <BankEmblem bank={bank} size={48} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[var(--sp-text)] truncate">
                          {bank.bankName} {bank.maskedAccount}
                        </p>
                        {bank.isDefault && (
                          <span className="rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] px-2 py-0.5 text-[10px] font-semibold">
                            Primary
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
                        {bank.accountType} • {bank.holderName}
                      </p>
                      {linkedUpi && (
                        <p className="text-[11px] text-[var(--sp-primary)] truncate mt-0.5">
                          {linkedUpi.upiId}
                        </p>
                      )}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--sp-border)]/60">
                  <button
                    type="button"
                    onClick={() => navigate(`/check-balance/${bank.id}`)}
                    className="flex-1 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] py-2 text-xs font-semibold text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
                  >
                    Check balance
                  </button>
                  {!bank.isDefault ? (
                    <button
                      type="button"
                      onClick={() => setDefaultBank(bank.id)}
                      className="flex-1 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] py-2 text-xs font-semibold"
                    >
                      Set as primary
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className="flex-1 rounded-full border border-[var(--sp-border)] py-2 text-xs font-semibold text-[var(--sp-text-muted)]"
                    >
                      Account details
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAddBankOpen(true)}
          className="w-full rounded-3xl border border-dashed border-[var(--sp-primary)]/50 bg-[var(--sp-surface)] p-4 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--sp-primary)] hover:bg-[var(--sp-primary-container)]/20"
        >
          <Landmark className="h-5 w-5" /> Add bank account
        </button>

        <button
          type="button"
          onClick={() => navigate('/upi-ids?tab=numbers')}
          className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-3.5 flex items-center justify-between text-sm font-medium text-[var(--sp-text)]"
        >
          <span className="flex items-center gap-2.5">
            <Hash className="h-4 w-4 text-[var(--sp-primary)]" />
            Manage UPI IDs & UPI Number
          </span>
          <span className="text-xs text-[var(--sp-primary)] font-semibold">Open →</span>
        </button>
      </div>

      {/* Account Detail Sheet */}
      <BottomSheet
        open={Boolean(activeSelected)}
        onClose={() => setSelectedBank(null)}
        title={activeSelected?.bankName}
        subtitle={`${activeSelected?.accountType} Account ${activeSelected?.maskedAccount}`}
      >
        {activeSelected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Account Holder</span>
                <span className="font-medium text-[var(--sp-text)]">{activeSelected.holderName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">IFSC Code</span>
                <span className="font-mono text-xs text-[var(--sp-text)]">{activeSelected.ifsc}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Branch</span>
                <span className="text-[var(--sp-text)] text-right">{activeSelected.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Available Balance</span>
                <span className="font-bold text-[var(--sp-success)]">
                  {formatINR(activeSelected.demoBalance, true)}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              {!activeSelected.isDefault && (
                <button
                  type="button"
                  onClick={() => setDefaultBank(activeSelected.id)}
                  className="flex-1 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 text-xs font-semibold"
                >
                  Set Default
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const ok = removeDemoBankAccount(activeSelected.id);
                  if (ok) setSelectedBank(null);
                }}
                className="flex-1 rounded-full border border-[var(--sp-danger)]/40 text-[var(--sp-danger)] py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Account
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Add Demo Bank Sheet */}
      <BottomSheet
        open={addBankOpen}
        onClose={() => setAddBankOpen(false)}
        title="Add Bank Account"
        subtitle="Select your bank to link"
      >
        <div className="space-y-2">
          {INDIAN_BANKS_CATALOG.map((bank) => (
            <button
              key={bank.name}
              type="button"
              onClick={() => {
                addDemoBankAccount({
                  bankName: bank.name,
                  shortName: bank.shortName,
                  ifscPrefix: bank.ifscPrefix,
                  accentColor: bank.color,
                });
                setAddBankOpen(false);
              }}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-9 w-9 rounded-xl text-white flex items-center justify-center"
                  style={{ backgroundColor: bank.color }}
                >
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--sp-text)]">{bank.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)]">Instant verification</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--sp-primary)]">Link +</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
};

export const UpiIdsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'numbers' ? 'numbers' : 'ids';
  const [tab, setTab] = useState<'ids' | 'numbers'>(initialTab);

  const {
    upiIds,
    upiNumbers,
    bankAccounts,
    setPrimaryUpiId,
    addUpiId,
    toggleUpiNumberStatus,
    showToast,
  } = useApp();

  const [newHandle, setNewHandle] = useState('@okaxis');
  const [selectedBankId, setSelectedBankId] = useState(bankAccounts[0]?.id);

  return (
    <div>
      <SubPageHeader title="UPI IDs & numbers" />

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--sp-surface-2)] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('ids');
              setSearchParams({});
            }}
            className={`rounded-xl py-2 text-xs font-semibold ${
              tab === 'ids'
                ? 'bg-[var(--sp-bg)] text-[var(--sp-primary)] shadow-xs'
                : 'text-[var(--sp-text-muted)]'
            }`}
          >
            UPI IDs ({upiIds.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('numbers');
              setSearchParams({ tab: 'numbers' });
            }}
            className={`rounded-xl py-2 text-xs font-semibold ${
              tab === 'numbers'
                ? 'bg-[var(--sp-bg)] text-[var(--sp-primary)] shadow-xs'
                : 'text-[var(--sp-text-muted)]'
            }`}
          >
            UPI Numbers ({upiNumbers.length})
          </button>
        </div>

        {tab === 'ids' ? (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {upiIds.map((entry) => {
                const bank = bankAccounts.find((b) => b.id === entry.bankAccountId);
                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[var(--sp-text)] truncate">
                          {entry.upiId}
                        </p>
                        {entry.isPrimary && (
                          <span className="rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] px-2 py-0.5 text-[10px] font-semibold">
                            Primary
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
                        {bank?.bankName} {bank?.maskedAccount}
                      </p>
                    </div>
                    {!entry.isPrimary ? (
                      <button
                        type="button"
                        onClick={() => setPrimaryUpiId(entry.id)}
                        className="shrink-0 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-3 py-1.5 text-xs font-semibold"
                      >
                        Make primary
                      </button>
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-[var(--sp-success)] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 space-y-3">
              <h3 className="text-sm font-bold text-[var(--sp-text)]">Add UPI ID</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  aria-label="UPI Handle"
                  value={newHandle}
                  onChange={(e) => setNewHandle(e.target.value)}
                  className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3 py-2 text-xs text-[var(--sp-text)]"
                >
                  <option value="@okhdfcbank">@okhdfcbank</option>
                  <option value="@oksbi">@oksbi</option>
                  <option value="@okicici">@okicici</option>
                  <option value="@okaxis">@okaxis</option>
                </select>
                <select
                  aria-label="Bank Account"
                  value={selectedBankId}
                  onChange={(e) => setSelectedBankId(e.target.value)}
                  className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3 py-2 text-xs text-[var(--sp-text)]"
                >
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.shortName} {b.maskedAccount}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => addUpiId(newHandle, selectedBankId)}
                className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 text-xs font-semibold"
              >
                Add UPI ID
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {upiNumbers.map((num) => {
              const bank = bankAccounts.find((b) => b.id === num.linkedBankId);
              return (
                <div
                  key={num.id}
                  className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-base font-bold text-[var(--sp-text)] font-mono">
                      +91 {num.number}
                    </p>
                    <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
                      Linked to {bank?.bankName} {bank?.maskedAccount}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleUpiNumberStatus(num.id);
                      showToast(
                        num.status === 'active'
                          ? 'UPI number paused'
                          : 'UPI number activated'
                      );
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1 ${
                      num.status === 'active'
                        ? 'bg-[var(--sp-success-bg)] text-[var(--sp-success)]'
                        : 'bg-[var(--sp-surface-2)] text-[var(--sp-text-muted)]'
                    }`}
                  >
                    {num.status === 'active' && <Check className="h-3.5 w-3.5" />}
                    {num.status === 'active' ? 'Active' : 'Inactive'}
                  </button>
                </div>
              );
            })}
            <p className="text-xs text-[var(--sp-text-muted)] px-1">
              A UPI Number lets friends pay your 10-digit mobile number from any UPI app.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
