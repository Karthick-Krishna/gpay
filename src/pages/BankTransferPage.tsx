import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Landmark } from 'lucide-react';
import { INDIAN_BANKS_CATALOG } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BankLogo } from '../components/BankLogo';
import { BottomSheet } from '../components/BottomSheet';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export const BankTransferPage: React.FC = () => {
  const navigate = useNavigate();
  const { bankAccounts, simulatePayment, showToast } = useApp();

  const [step, setStep] = useState<'form' | 'confirm' | 'result'>('form');
  const [selectedBank, setSelectedBank] = useState(INDIAN_BANKS_CATALOG[0]);
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');

  const sortedCatalog = useMemo(
    () =>
      [...INDIAN_BANKS_CATALOG]
        .filter((b) => {
          const q = bankSearch.trim().toLowerCase();
          if (!q) return true;
          return b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q);
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    [bankSearch]
  );

  const [holderName, setHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState(`${INDIAN_BANKS_CATALOG[0].ifscPrefix}001234`);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const parsedAmount = Number(amount || '0');
  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName.trim()) {
      showToast('Enter account holder name', 'error');
      return;
    }
    if (accountNumber.length < 9 || accountNumber.length > 18) {
      showToast('Account number must be 9 to 18 digits', 'error');
      return;
    }
    if (accountNumber !== confirmAccountNumber) {
      showToast('Account numbers do not match', 'error');
      return;
    }
    const cleanIfsc = ifsc.trim().toUpperCase();
    if (!IFSC_REGEX.test(cleanIfsc)) {
      showToast('Invalid IFSC format (e.g. SBIN0001234)', 'error');
      return;
    }
    if (parsedAmount <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }
    setIfsc(cleanIfsc);
    setStep('confirm');
  };

  const handleConfirmPay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const masked = `•••• ${accountNumber.slice(-4)}`;
      const tx = simulatePayment({
        counterpartyName: `${holderName.trim()} (${selectedBank.shortName})`,
        counterpartyUpiId: `${accountNumber.slice(-4)}.${ifsc}@ifsc.demo`,
        counterpartyInitials: holderName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase(),
        counterpartyColor: selectedBank.color,
        amount: parsedAmount,
        sourceType: 'bank',
        bankAccountId: source.bankId,
        category: 'bank_transfer',
        note: note || `Bank transfer to ${selectedBank.name} ${masked} (${ifsc})`,
        outcome,
      });
      setIsProcessing(false);
      setResultTx(tx);
      setStep('result');
    }, 850);
  };

  if (step === 'result' && resultTx) {
    return (
      <PaymentResultScreen
        transaction={resultTx}
        onDone={() => navigate('/')}
        onRetry={() => setStep('confirm')}
      />
    );
  }

  if (step === 'confirm') {
    return (
      <div>
        <SubPageHeader title="Confirm Bank Transfer" />
        <ConfirmationScreen
          recipientName={`${holderName.trim()} • ${selectedBank.shortName}`}
          recipientUpiId={`A/c •••• ${accountNumber.slice(-4)} • IFSC ${ifsc}`}
          recipientInitials={holderName.trim().slice(0, 2).toUpperCase()}
          recipientColor={selectedBank.color}
          amount={parsedAmount}
          note={note}
          sourceLabel={`${activeBank.bankName} ${activeBank.maskedAccount}`}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirmPay}
          onBack={() => setStep('form')}
          isProcessing={isProcessing}
          actionLabel="Pay"
        />
      </div>
    );
  }

  return (
    <div>
      <SubPageHeader title="Bank transfer" subtitle="Transfer to any bank account" />

      <form onSubmit={handleContinue} className="p-4 space-y-4">

        {/* Select Bank */}
        <div>
          <label className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
            Recipient Bank
          </label>
          <button
            type="button"
            onClick={() => setBankPickerOpen(true)}
            className="w-full flex items-center justify-between rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <BankLogo bank={selectedBank} size={32} />
              <span className="text-sm font-medium text-[var(--sp-text)]">{selectedBank.name}</span>
            </div>
            <ChevronDown className="h-4 w-4 text-[var(--sp-text-muted)]" />
          </button>
        </div>

        <div>
          <label htmlFor="bt-holder" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
            Account Holder Name
          </label>
          <input
            id="bt-holder"
            type="text"
            required
            value={holderName}
            onChange={(e) => setHolderName(e.target.value)}
            placeholder="e.g. Vikram Kulkarni"
            className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bt-acc" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
            Account Number
          </label>
          <input
            id="bt-acc"
            type="password"
            inputMode="numeric"
            required
            pattern="[0-9]{9,18}"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter account number"
            className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bt-cacc" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
            Re-enter Account Number
          </label>
          <input
            id="bt-cacc"
            type="text"
            inputMode="numeric"
            required
            pattern="[0-9]{9,18}"
            value={confirmAccountNumber}
            onChange={(e) => setConfirmAccountNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="Confirm account number"
            className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
          {confirmAccountNumber && confirmAccountNumber !== accountNumber && (
            <p className="text-xs text-[var(--sp-danger)] mt-1">Account numbers do not match.</p>
          )}
        </div>

        <div>
          <label htmlFor="bt-ifsc" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
            IFSC Code (11 characters, e.g. {selectedBank.ifscPrefix}001234)
          </label>
          <input
            id="bt-ifsc"
            type="text"
            required
            maxLength={11}
            pattern="^[A-Za-z]{4}0[A-Za-z0-9]{6}$"
            value={ifsc}
            onChange={(e) => setIfsc(e.target.value.toUpperCase())}
            placeholder="SBIN0001234"
            className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm font-mono uppercase text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="bt-amount" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Amount (₹)
            </label>
            <input
              id="bt-amount"
              type="number"
              required
              min={1}
              max={100000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 2500"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="bt-note" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
              Note (Optional)
            </label>
            <input
              id="bt-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Rent / Gift"
              className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAccountSheetOpen(true)}
          className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5 flex items-center justify-between text-xs"
        >
          <span className="flex items-center gap-2 text-[var(--sp-text-muted)]">
            <Landmark className="h-4 w-4" /> Pay from:
            <strong className="text-[var(--sp-text)]">
              {activeBank.bankName} {activeBank.maskedAccount}
            </strong>
          </span>
          <span className="text-[var(--sp-primary)] font-semibold">Change</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setHolderName('Vikram Kulkarni');
            setAccountNumber('309182736451');
            setConfirmAccountNumber('309182736451');
            setIfsc(`${selectedBank.ifscPrefix}004192`);
            setAmount('1500');
            setNote('Demo bank transfer');
          }}
          className="w-full rounded-full border border-[var(--sp-border)] py-2 text-xs font-medium text-[var(--sp-primary)] hover:bg-[var(--sp-surface)]"
        >
          Auto-fill Sample Demo Details
        </button>

        <button
          type="submit"
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 font-semibold text-sm sp-press"
        >
          Continue to Confirm
        </button>
      </form>

        <BottomSheet
        open={bankPickerOpen}
        onClose={() => {
          setBankPickerOpen(false);
          setBankSearch('');
        }}
        title="Select bank"
      >
        <div className="space-y-3">
          <input
            type="search"
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            placeholder="Search bank name"
            aria-label="Search bank name"
            className="w-full h-10 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-4 text-sm text-[var(--sp-text)] focus:outline-none focus:border-[var(--sp-primary)]"
          />
          <div className="space-y-2 max-h-[55dvh] overflow-y-auto">
          {sortedCatalog.map((bank) => (
            <button
              key={bank.name}
              type="button"
              onClick={() => {
                setSelectedBank(bank);
                setIfsc(`${bank.ifscPrefix}001234`);
                setBankPickerOpen(false);
                setBankSearch('');
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface-2)] text-left"
            >
              <BankLogo bank={bank} size={36} />
              <div>
                <p className="text-sm font-semibold text-[var(--sp-text)]">{bank.name}</p>
                <p className="text-xs text-[var(--sp-text-muted)]">IFSC Prefix: {bank.ifscPrefix}</p>
              </div>
            </button>
          ))}
          </div>
        </div>
      </BottomSheet>

      <PaymentAccountSheet
        open={accountSheetOpen}
        onClose={() => setAccountSheetOpen(false)}
        amount={parsedAmount}
        selectedSource={source}
        onSelect={setSource}
      />
    </div>
  );
};
