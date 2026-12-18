import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BankAccount, LinkedCard } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { IconBankTemple } from '../components/GpayArtwork';
import { formatINR } from '../utils/format';

const CardBankLogo: React.FC<{ shortName: string; accentColor: string }> = ({
  shortName,
  accentColor,
}) => (
  <div className="w-[86px] h-[54px] rounded-lg border border-[#E0E2E0] bg-white flex items-center justify-center shrink-0 p-2">
    {shortName === 'HSBC' ? (
      <svg viewBox="0 0 24 24" className="w-8 h-8" aria-hidden="true">
        <path
          fill="#DB0011"
          d="m24 12.007-5.996 5.997V5.996L24 12.007zm-5.996-6.01H6.01l5.996 6.01 5.997-6.01zM0 12.006l6.01 5.997V5.996L0 12.007zm6.01 5.997h11.994l-5.997-5.997-5.996 5.997z"
        />
      </svg>
    ) : shortName === 'IOB' ? (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" aria-hidden="true">
        <path d="M11 8L16 13L11 18L6 13L11 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 8L26 13L21 18L16 13L21 8Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M11 16L16 21L11 26L6 21L11 16Z" stroke="#0089D0" strokeWidth="2.2" />
        <path d="M21 16L26 21L21 26L16 21L21 16Z" stroke="#0089D0" strokeWidth="2.2" />
      </svg>
    ) : (
      <span className="text-xs font-bold" style={{ color: accentColor }}>
        {shortName}
      </span>
    )}
  </div>
);

const UpiLiteCardThumb: React.FC = () => (
  <div className="w-[86px] h-[54px] rounded-lg border border-[#E0E2E0] bg-white flex items-center justify-center shrink-0">
    <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
      <path d="M10 6L20 16L10 26V6Z" stroke="#F2994A" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M15 9L24 16L15 23V9Z" stroke="#52A675" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  </div>
);

const RupayCardThumb: React.FC = () => (
  <div className="w-[86px] h-[54px] rounded-lg border-[1.5px] border-dashed border-[#4A6572]/60 bg-white flex items-center justify-center shrink-0">
    <div className="inline-flex items-center gap-0.5">
      <span className="text-[12px] font-extrabold italic tracking-tight text-[#1C2E6B]">
        RuPay
      </span>
      <svg viewBox="0 0 12 14" className="w-2.5 h-3" fill="none" aria-hidden="true">
        <path d="M1 1L6 7L1 13L3 7L1 1Z" fill="#F27B1A" />
        <path d="M4.5 1L9.5 7L4.5 13L6.5 7L4.5 1Z" fill="#097A3E" />
      </svg>
    </div>
  </div>
);

const CreditLineCardThumb: React.FC = () => (
  <div className="w-[86px] h-[54px] rounded-lg border-[1.5px] border-dashed border-[#4A6572]/60 bg-white flex flex-col items-center justify-center shrink-0 leading-none">
    <div className="inline-flex items-center gap-0.5">
      <span className="text-[11px] font-extrabold italic tracking-tight text-[#1C2E6B]">
        UPI
      </span>
      <svg viewBox="0 0 10 12" className="w-2 h-2.5" fill="none" aria-hidden="true">
        <path d="M1 1L6 6L1 11L3 6L1 1Z" fill="#1C2E6B" />
      </svg>
    </div>
    <span className="text-[7px] font-bold tracking-wider text-[#1C2E6B] mt-0.5">CREDIT</span>
  </div>
);

export const BankAccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bankAccounts,
    linkedCards,
    upiLite,
    setDefaultBank,
    removeDemoBankAccount,
    removeLinkedCard,
    showToast,
  } = useApp();

  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [selectedCard, setSelectedCard] = useState<LinkedCard | null>(null);
  const [creditLineOpen, setCreditLineOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeSelected = bankAccounts.find((b) => b.id === selectedBank?.id) ?? selectedBank;
  const liteBank =
    bankAccounts.find((b) => b.id === upiLite.linkedBankId) ?? bankAccounts[0];
  const liteLast2 = liteBank?.maskedAccount.replace(/[^0-9]/g, '').slice(-4, -2) || '90';

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)]">
      {/* Top Bar matching uploaded Payment methods image */}
      <header className="px-2 pt-3 pb-1 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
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

      <div className="px-5 pt-1 pb-8 space-y-6">
        <h1 className="text-[26px] font-bold text-[var(--sp-text)]">
          Payment methods
        </h1>

        <div className="space-y-6">
          {/* Linked Bank Accounts */}
          {bankAccounts.map((bank) => {
            const last4 = bank.maskedAccount.replace(/[^0-9]/g, '').slice(-4) || '9001';
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => setSelectedBank(bank)}
                className="w-full flex items-start gap-4 text-left sp-press"
              >
                <CardBankLogo shortName={bank.shortName} accentColor={bank.accentColor} />
                <div className="min-w-0 pt-0.5">
                  <p className="text-[17px] font-medium text-[var(--sp-text)] leading-snug">
                    {bank.bankName}
                    <br />
                    {last4}
                  </p>
                  <p className="text-[14px] text-[var(--sp-text-muted)] mt-0.5">
                    {bank.accountType} account
                  </p>
                  {bank.isDefault && (
                    <p className="text-[14px] text-[var(--sp-text-muted)]">Primary</p>
                  )}
                </div>
              </button>
            );
          })}

          {/* UPI Lite Row */}
          <button
            type="button"
            onClick={() => navigate('/upi-lite')}
            className="w-full flex items-start justify-between gap-3 text-left sp-press"
          >
            <div className="flex items-start gap-4 min-w-0">
              <UpiLiteCardThumb />
              <div className="min-w-0 pt-0.5">
                <p className="text-[17px] font-medium text-[var(--sp-text)] leading-snug">
                  UPI Lite - {liteBank?.bankName} {liteLast2}...
                </p>
                {upiLite.enabled ? (
                  <p className="text-[14px] font-medium text-[var(--sp-success)] mt-1">
                    Active • {formatINR(upiLite.balance)}
                  </p>
                ) : (
                  <p className="text-[14px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] mt-1">
                    Reactivate
                  </p>
                )}
              </div>
            </div>
            {!upiLite.enabled && (
              <span
                className="shrink-0 mt-2 text-[#C5221F]"
                aria-label="UPI Lite inactive"
              >
                <AlertTriangle className="h-5 w-5 fill-[#C5221F] text-white" />
              </span>
            )}
          </button>

          {/* Linked Credit / Debit Cards */}
          {linkedCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedCard(card)}
              className="w-full flex items-start gap-4 text-left sp-press"
            >
              <div
                className="w-[86px] h-[54px] rounded-lg text-white flex flex-col justify-between p-2 shrink-0 shadow-xs"
                style={{
                  background: `linear-gradient(135deg, ${card.accentColor} 0%, #1C234A 100%)`,
                }}
              >
                <span className="text-[9px] font-semibold leading-none">{card.shortName}</span>
                <span className="text-[10px] font-mono leading-none">••{card.last4}</span>
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-[17px] font-medium text-[var(--sp-text)] leading-snug">
                  {card.bankName} {card.network}
                </p>
                <p className="text-[14px] text-[var(--sp-text-muted)] mt-0.5">
                  {card.cardType} card ••••{card.last4} • Exp {card.expiry}
                </p>
                {card.upiLinked && (
                  <p className="text-[13px] font-medium text-[#137333] dark:text-[#81C995]">
                    UPI enabled
                  </p>
                )}
              </div>
            </button>
          ))}

          {/* Add bank account */}
          <button
            type="button"
            onClick={() => navigate('/banks/add')}
            className="w-full flex items-center gap-4 text-left sp-press"
          >
            <div className="w-[86px] h-[54px] rounded-lg border-[1.5px] border-dashed border-[#4A6572]/60 bg-white flex items-center justify-center shrink-0 text-[#1C2E6B]">
              <IconBankTemple className="h-5 w-5" />
            </div>
            <p className="text-[17px] font-medium text-[#1C2E6B] dark:text-[#A8C7FA]">
              Add bank account
            </p>
          </button>

          {/* Add RuPay credit card on UPI */}
          <button
            type="button"
            onClick={() => navigate('/cards/add?mode=rupay')}
            className="w-full flex items-center gap-4 text-left sp-press"
          >
            <RupayCardThumb />
            <p className="text-[17px] font-medium text-[#1C2E6B] dark:text-[#A8C7FA] leading-snug">
              Add RuPay credit card
              <br />
              on UPI
            </p>
          </button>

          {/* Add credit line */}
          <button
            type="button"
            onClick={() => setCreditLineOpen(true)}
            className="w-full flex items-start gap-4 text-left sp-press"
          >
            <CreditLineCardThumb />
            <div className="min-w-0">
              <p className="text-[17px] font-medium text-[#1C2E6B] dark:text-[#A8C7FA]">
                Add credit line
              </p>
              <p className="text-[14px] text-[var(--sp-text-muted)] mt-0.5 leading-snug">
                Pay with a pre-sanctioned credit line
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Account Detail Sheet */}
      <BottomSheet
        open={Boolean(activeSelected)}
        onClose={() => setSelectedBank(null)}
        title={activeSelected?.bankName}
        subtitle={`${activeSelected?.accountType} account ${activeSelected?.maskedAccount}`}
      >
        {activeSelected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Account holder</span>
                <span className="font-medium text-[var(--sp-text)]">{activeSelected.holderName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">IFSC</span>
                <span className="font-mono text-xs text-[var(--sp-text)]">{activeSelected.ifsc}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Branch</span>
                <span className="text-[var(--sp-text)] text-right">{activeSelected.branch}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  const id = activeSelected.id;
                  setSelectedBank(null);
                  navigate(`/check-balance/${id}`);
                }}
                className="w-full rounded-full bg-[#0B57D0] text-white py-3 text-sm font-semibold"
              >
                Check balance
              </button>

              <div className="flex gap-2">
                {!activeSelected.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultBank(activeSelected.id)}
                    className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-xs font-semibold text-[var(--sp-text)]"
                  >
                    Set as primary
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBank(null);
                    navigate('/upi-ids');
                  }}
                  className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-xs font-semibold text-[var(--sp-text)]"
                >
                  Manage UPI IDs
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const ok = removeDemoBankAccount(activeSelected.id);
                  if (ok) setSelectedBank(null);
                }}
                className="w-full rounded-full py-2.5 text-xs font-semibold text-[var(--sp-danger)] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove account
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Linked Card Detail Sheet */}
      <BottomSheet
        open={Boolean(selectedCard)}
        onClose={() => setSelectedCard(null)}
        title={selectedCard ? `${selectedCard.bankName} ${selectedCard.network}` : ''}
        subtitle={selectedCard ? `${selectedCard.cardType} card ••••${selectedCard.last4}` : ''}
      >
        {selectedCard && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Cardholder</span>
                <span className="font-medium text-[var(--sp-text)]">{selectedCard.holderName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Expiry</span>
                <span className="font-medium text-[var(--sp-text)]">{selectedCard.expiry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Network</span>
                <span className="font-medium text-[var(--sp-text)]">{selectedCard.network}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                removeLinkedCard(selectedCard.id);
                setSelectedCard(null);
              }}
              className="w-full rounded-full py-2.5 text-xs font-semibold text-[var(--sp-danger)] flex items-center justify-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove card
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Add Credit Line Sheet */}
      <BottomSheet
        open={creditLineOpen}
        onClose={() => setCreditLineOpen(false)}
        title="Add credit line on UPI"
        subtitle="Pay with a pre-sanctioned bank credit line"
      >
        <div className="space-y-2">
          {['HSBC Bank Credit Line', 'HDFC Bank Credit Line', 'ICICI Bank Credit Line', 'Axis Bank Credit Line'].map((line) => (
            <button
              key={line}
              type="button"
              onClick={() => {
                showToast(`Checked eligibility for ${line}`, 'success');
                setCreditLineOpen(false);
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <span className="text-sm font-medium text-[var(--sp-text)]">{line}</span>
              <span className="text-xs font-semibold text-[#0B57D0]">Check</span>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/upi-ids');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Manage UPI IDs & numbers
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
