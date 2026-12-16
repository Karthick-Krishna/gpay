import React, { useMemo, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  Plus,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AutopayMandate } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

type TabId = 'live' | 'pending' | 'completed';

export const AutopayPage: React.FC = () => {
  const { mandates, bankAccounts, updateMandateStatus, createDemoMandate } = useApp();

  const [tab, setTab] = useState<TabId>('live');
  const [selectedMandate, setSelectedMandate] = useState<AutopayMandate | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newMerchant, setNewMerchant] = useState('');
  const [newCategory, setNewCategory] = useState<AutopayMandate['category']>('Subscription');
  const [newAmount, setNewAmount] = useState('499');
  const [newFrequency, setNewFrequency] = useState<AutopayMandate['frequency']>('Monthly');

  const filtered = useMemo(() => {
    if (tab === 'live') return mandates.filter((m) => m.status === 'live' || m.status === 'paused');
    return mandates.filter((m) => m.status === tab);
  }, [mandates, tab]);

  const counts = useMemo(
    () => ({
      live: mandates.filter((m) => m.status === 'live' || m.status === 'paused').length,
      pending: mandates.filter((m) => m.status === 'pending').length,
      completed: mandates.filter((m) => m.status === 'completed').length,
    }),
    [mandates]
  );

  const activeMandate = mandates.find((m) => m.id === selectedMandate?.id) ?? selectedMandate;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchant.trim()) return;
    const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
    createDemoMandate({
      merchantName: newMerchant.trim(),
      merchantUpiId: `${newMerchant.trim().toLowerCase().replace(/\s+/g, '')}.autopay@setupay`,
      category: newCategory,
      amount: Number(newAmount) || 499,
      frequency: newFrequency,
      startDate: '2026-12-15',
      endDate: '2028-12-15',
      nextDebitDate: '2027-01-15',
      status: 'live',
      bankAccountId: defaultBank.id,
      initials: newMerchant.trim().slice(0, 2).toUpperCase(),
      color: '#0B57D0',
    });
    setNewMerchant('');
    setCreateOpen(false);
    setTab('live');
  };

  return (
    <div>
      <SubPageHeader
        title="Autopay"
        subtitle="UPI Recurring Mandates"
        rightSlot={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-9 px-3 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        }
      />

      <div className="p-4 space-y-4">
        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--sp-surface-2)] p-1">
          {(['live', 'pending', 'completed'] as TabId[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-xl py-2 text-xs font-semibold capitalize transition-colors ${
                tab === t
                  ? 'bg-[var(--sp-bg)] text-[var(--sp-primary)] shadow-xs'
                  : 'text-[var(--sp-text-muted)]'
              }`}
            >
              {t} ({counts[t]})
            </button>
          ))}
        </div>

        {/* Mandates List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-8 text-center space-y-2">
            <Repeat className="h-8 w-8 text-[var(--sp-text-subtle)] mx-auto" />
            <p className="text-sm font-semibold text-[var(--sp-text)]">No {tab} mandates</p>
            <p className="text-xs text-[var(--sp-text-muted)]">
              Create a demo mandate or approve pending ones.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((m) => {
              const bank = bankAccounts.find((b) => b.id === m.bankAccountId);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMandate(m)}
                  className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] p-4 text-left flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ContactAvatar initials={m.initials} color={m.color} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[var(--sp-text)] truncate">
                          {m.merchantName}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            m.status === 'live'
                              ? 'bg-[var(--sp-success-bg)] text-[var(--sp-success)]'
                              : m.status === 'paused' || m.status === 'pending'
                                ? 'bg-[var(--sp-warning-bg)] text-[var(--sp-warning)]'
                                : 'bg-[var(--sp-surface-2)] text-[var(--sp-text-muted)]'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
                        {m.category} • {m.frequency} • {bank?.shortName} {bank?.maskedAccount}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[var(--sp-text)] tabular-nums">
                      {m.isMaxAmount ? 'Up to ' : ''}
                      {formatINR(m.amount)}
                    </p>
                    {m.nextDebitDate && m.status !== 'completed' && (
                      <p className="text-[11px] text-[var(--sp-text-subtle)] mt-0.5">
                        Next: {m.nextDebitDate}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mandate Detail & Actions */}
      <BottomSheet
        open={Boolean(activeMandate)}
        onClose={() => setSelectedMandate(null)}
        title={activeMandate?.merchantName}
        subtitle={activeMandate?.merchantUpiId}
      >
        {activeMandate && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold capitalize text-[var(--sp-primary)]">
                Status: {activeMandate.status}
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Amount</span>
                <span className="font-bold text-[var(--sp-text)]">
                  {activeMandate.isMaxAmount ? 'Up to ' : ''}
                  {formatINR(activeMandate.amount)} / {activeMandate.frequency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Category</span>
                <span className="text-[var(--sp-text)]">{activeMandate.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Validity</span>
                <span className="text-[var(--sp-text)]">
                  {activeMandate.startDate} to {activeMandate.endDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Mandate Ref</span>
                <span className="font-mono text-xs text-[var(--sp-text)]">
                  {activeMandate.mandateRef}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Payment Account</span>
                <span className="text-[var(--sp-text)]">
                  {bankAccounts.find((b) => b.id === activeMandate.bankAccountId)?.bankName}{' '}
                  {bankAccounts.find((b) => b.id === activeMandate.bankAccountId)?.maskedAccount}
                </span>
              </div>
            </div>

            {/* Simulated Controls */}
            {activeMandate.status === 'pending' && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    updateMandateStatus(activeMandate.id, 'completed');
                    setSelectedMandate(null);
                  }}
                  className="rounded-full border border-[var(--sp-danger)]/40 text-[var(--sp-danger)] py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <X className="h-4 w-4" /> Decline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateMandateStatus(activeMandate.id, 'live');
                    setSelectedMandate(null);
                  }}
                  className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Check className="h-4 w-4" /> Approve
                </button>
              </div>
            )}

            {(activeMandate.status === 'live' || activeMandate.status === 'paused') && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    updateMandateStatus(
                      activeMandate.id,
                      activeMandate.status === 'live' ? 'paused' : 'live'
                    );
                  }}
                  className="rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)] py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {activeMandate.status === 'live' ? (
                    <>
                      <Pause className="h-4 w-4" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Resume
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateMandateStatus(activeMandate.id, 'completed');
                    setSelectedMandate(null);
                  }}
                  className="rounded-full border border-[var(--sp-danger)]/40 text-[var(--sp-danger)] py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="h-4 w-4" /> Cancel Mandate
                </button>
              </div>
            )}
          </div>
        )}
      </BottomSheet>

      {/* Create Demo Mandate */}
      <BottomSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Autopay Mandate"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="ap-merch" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Merchant / Service Name
            </label>
            <input
              id="ap-merch"
              type="text"
              required
              value={newMerchant}
              onChange={(e) => setNewMerchant(e.target.value)}
              placeholder="e.g. YouTube Premium"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ap-cat" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                Category
              </label>
              <select
                id="ap-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as AutopayMandate['category'])}
                className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-2.5 text-sm text-[var(--sp-text)]"
              >
                <option value="Subscription">Subscription</option>
                <option value="Electricity">Electricity</option>
                <option value="Mobile">Mobile</option>
                <option value="Insurance">Insurance</option>
                <option value="EMI">EMI</option>
                <option value="Mutual Fund">Mutual Fund</option>
              </select>
            </div>
            <div>
              <label htmlFor="ap-freq" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                Frequency
              </label>
              <select
                id="ap-freq"
                value={newFrequency}
                onChange={(e) => setNewFrequency(e.target.value as AutopayMandate['frequency'])}
                className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-2.5 text-sm text-[var(--sp-text)]"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Weekly">Weekly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ap-amt" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Amount (₹)
            </label>
            <input
              id="ap-amt"
              type="number"
              required
              min={1}
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold"
          >
            Authorize Autopay
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
