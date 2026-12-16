import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Pause,
  Play,
  Plus,
  QrCode,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { TransactionItem } from '../components/TransactionItem';
import { formatINR } from '../utils/format';

export const UpiLitePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    upiLite,
    bankAccounts,
    transactions,
    topUpUpiLite,
    updateUpiLite,
    disableUpiLite,
    enableUpiLite,
    showToast,
  } = useApp();

  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [disableModalOpen, setDisableModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [selectedBankId, setSelectedBankId] = useState(
    upiLite.linkedBankId || bankAccounts[0]?.id
  );

  const liteTransactions = useMemo(
    () =>
      transactions.filter(
        (t) => t.sourceType === 'upi_lite' || t.category === 'upi_lite_topup'
      ),
    [transactions]
  );

  const linkedBank =
    bankAccounts.find((b) => b.id === upiLite.linkedBankId) ?? bankAccounts[0];

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(topUpAmount);
    if (!amt || amt <= 0) {
      showToast('Enter a valid top-up amount', 'error');
      return;
    }
    if (upiLite.balance + amt > upiLite.maxBalance) {
      showToast(
        `Demo UPI Lite cap is ${formatINR(upiLite.maxBalance)}. Max you can add: ${formatINR(
          upiLite.maxBalance - upiLite.balance
        )}`,
        'error'
      );
      return;
    }
    topUpUpiLite(amt, selectedBankId);
    setAddMoneyOpen(false);
    showToast(`Added ${formatINR(amt)} to Demo UPI Lite`, 'success');
  };

  return (
    <div>
      <SubPageHeader title="UPI Lite" subtitle="PIN-less payments up to ₹500" />

      <div className="p-4 space-y-5">
        <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] flex items-center justify-center">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--sp-text)]">UPI Lite</h2>
                <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">
                  {upiLite.enabled ? 'Active • Up to ₹500 per payment' : 'Inactive'}
                </p>
              </div>
            </div>
          </div>

          {upiLite.enabled ? (
            <>
              <div>
                <p className="text-xs text-[var(--sp-text-muted)]">Available Balance</p>
                <p className="text-4xl font-bold text-[var(--sp-text)] mt-1 tabular-nums">
                  {formatINR(upiLite.balance, true)}
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-[var(--sp-surface-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--sp-primary)] transition-all"
                    style={{
                      width: `${Math.min(100, (upiLite.balance / upiLite.maxBalance) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-[var(--sp-text-subtle)] mt-1">
                  Wallet limit: {formatINR(upiLite.maxBalance)} max balance
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAddMoneyOpen(true)}
                  className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 sp-press"
                >
                  <Plus className="h-4 w-4" /> Add Money
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/scan')}
                  className="rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text)] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--sp-surface-2)] sp-press"
                >
                  <QrCode className="h-4 w-4" /> Scan & Pay
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[var(--sp-text-muted)]">
                Activate UPI Lite to make instant PIN-less payments up to ₹500.
              </p>
              <button
                type="button"
                onClick={() => enableUpiLite(linkedBank?.id)}
                className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold sp-press"
              >
                Activate UPI Lite
              </button>
            </div>
          )}
        </div>

        {/* Manage & Auto Top-up Settings */}
        {upiLite.enabled && (
          <section className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-4 space-y-4">
            <h3 className="text-sm font-bold text-[var(--sp-text)]">Manage UPI Lite</h3>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--sp-text)]">Linked Bank Account</p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  {linkedBank?.bankName} {linkedBank?.maskedAccount}
                </p>
              </div>
              <select
                aria-label="Linked bank for UPI Lite"
                value={upiLite.linkedBankId}
                onChange={(e) => {
                  updateUpiLite({ linkedBankId: e.target.value });
                  showToast('Updated UPI Lite linked demo bank');
                }}
                className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-1.5 text-xs text-[var(--sp-text)]"
              >
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName} {b.maskedAccount}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-[var(--sp-border)] pt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--sp-text)]">Auto Top-up</p>
                <p className="text-xs text-[var(--sp-text-muted)]">
                  Auto-add {formatINR(upiLite.autoTopUpAmount)} when balance drops below{' '}
                  {formatINR(upiLite.autoTopUpThreshold)}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={upiLite.autoTopUpEnabled}
                onClick={() => {
                  updateUpiLite({
                    autoTopUpEnabled: !upiLite.autoTopUpEnabled,
                    autoTopUpPaused: false,
                  });
                  showToast(
                    !upiLite.autoTopUpEnabled
                      ? 'Demo Auto Top-up enabled'
                      : 'Demo Auto Top-up turned off'
                  );
                }}
                className={`h-7 w-12 rounded-full p-1 transition-colors ${
                  upiLite.autoTopUpEnabled ? 'bg-[var(--sp-primary)]' : 'bg-[var(--sp-surface-3)]'
                }`}
              >
                <div
                  className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    upiLite.autoTopUpEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {upiLite.autoTopUpEnabled && (
              <div className="rounded-2xl bg-[var(--sp-surface)] p-3 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[var(--sp-text-muted)] mb-1">
                      Below threshold
                    </label>
                    <select
                      value={upiLite.autoTopUpThreshold}
                      onChange={(e) =>
                        updateUpiLite({ autoTopUpThreshold: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-2.5 py-1.5 text-xs text-[var(--sp-text)]"
                    >
                      <option value={100}>₹100</option>
                      <option value={200}>₹200</option>
                      <option value={500}>₹500</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--sp-text-muted)] mb-1">
                      Top-up amount
                    </label>
                    <select
                      value={upiLite.autoTopUpAmount}
                      onChange={(e) =>
                        updateUpiLite({ autoTopUpAmount: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-2.5 py-1.5 text-xs text-[var(--sp-text)]"
                    >
                      <option value={200}>₹200</option>
                      <option value={500}>₹500</option>
                      <option value={1000}>₹1,000</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateUpiLite({ autoTopUpPaused: !upiLite.autoTopUpPaused });
                    showToast(
                      !upiLite.autoTopUpPaused
                        ? 'Demo Auto Top-up paused'
                        : 'Demo Auto Top-up resumed'
                    );
                  }}
                  className="w-full rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg)] py-2 text-xs font-semibold text-[var(--sp-text)] flex items-center justify-center gap-1.5"
                >
                  {upiLite.autoTopUpPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-[var(--sp-success)]" /> Resume Auto Top-up
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-[var(--sp-warning)]" /> Pause Auto Top-up
                    </>
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDisableModalOpen(true)}
              className="w-full rounded-full border border-[var(--sp-danger)]/40 text-[var(--sp-danger)] py-2.5 text-xs font-semibold hover:bg-[var(--sp-danger-bg)]/40"
            >
              Disable UPI Lite
            </button>
          </section>
        )}

        {/* UPI Lite Transaction History */}
        <section>
          <h3 className="text-sm font-bold text-[var(--sp-text)] mb-2 px-1">
            UPI Lite activity ({liteTransactions.length})
          </h3>
          {liteTransactions.length === 0 ? (
            <div className="rounded-2xl border border-[var(--sp-border)] p-6 text-center text-xs text-[var(--sp-text-muted)]">
              No UPI Lite transactions yet.
            </div>
          ) : (
            <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60 overflow-hidden">
              {liteTransactions.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add Money Sheet */}
      <BottomSheet
        open={addMoneyOpen}
        onClose={() => setAddMoneyOpen(false)}
        title="Add Money to UPI Lite"
      >
        <form onSubmit={handleAddMoney} className="space-y-4">
          <div className="flex items-center gap-2">
            {[200, 500, 1000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTopUpAmount(String(amt))}
                className={`flex-1 rounded-full py-2 text-xs font-semibold border ${
                  topUpAmount === String(amt)
                    ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                    : 'border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)]'
                }`}
              >
                +₹{amt}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="lite-amt" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Amount (₹)
            </label>
            <input
              id="lite-amt"
              type="number"
              min={1}
              max={upiLite.maxBalance - upiLite.balance}
              required
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-base font-bold text-[var(--sp-text)]"
            />
          </div>

          <div>
            <label htmlFor="lite-bank" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              From Demo Bank Account
            </label>
            <select
              id="lite-bank"
              value={selectedBankId}
              onChange={(e) => setSelectedBankId(e.target.value)}
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)]"
            >
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bankName} {b.maskedAccount} ({formatINR(b.demoBalance)})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--sp-text-muted)]">
            <ShieldCheck className="h-4 w-4 text-[var(--sp-success)]" />
            <span>Instant UPI transfer</span>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 text-sm font-semibold sp-press"
          >
            Add {topUpAmount ? `₹${topUpAmount}` : ''}
          </button>
        </form>
      </BottomSheet>

      {/* Disable Confirmation */}
      <BottomSheet
        open={disableModalOpen}
        onClose={() => setDisableModalOpen(false)}
        title="Disable UPI Lite?"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--sp-warning-bg)] text-[var(--sp-warning)] p-3.5 flex items-start gap-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Your remaining demo balance ({formatINR(upiLite.balance, true)}) will be returned to{' '}
              {linkedBank?.bankName} {linkedBank?.maskedAccount}.
            </span>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setDisableModalOpen(false)}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              Keep Active
            </button>
            <button
              type="button"
              onClick={() => {
                disableUpiLite();
                setDisableModalOpen(false);
              }}
              className="flex-1 rounded-full bg-[var(--sp-danger)] text-white py-2.5 text-sm font-semibold"
            >
              Disable
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
