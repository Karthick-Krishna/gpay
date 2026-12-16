import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AtSign, ChevronDown, Search, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Contact, PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { PaymentKeypad } from '../components/PaymentKeypad';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

export const PayAnyonePage: React.FC = () => {
  const navigate = useNavigate();
  const { recipientId } = useParams();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialMode = searchParams.get('mode');

  const { contacts, merchants, bankAccounts, upiLite, simulatePayment, showToast } = useApp();

  const preselectedContact = useMemo(() => {
    if (!recipientId) return null;
    const c = contacts.find((item) => item.id === recipientId);
    if (c) return c;
    const m = merchants.find((item) => item.id === recipientId);
    if (m) {
      return {
        id: m.id,
        name: m.name,
        phone: '',
        upiId: m.upiId,
        avatarColor: m.badgeColor,
        initials: m.initials,
      } as Contact;
    }
    return null;
  }, [recipientId, contacts, merchants]);

  const [step, setStep] = useState<'pick' | 'recipient' | 'amount' | 'confirm' | 'result'>(
    preselectedContact ? 'amount' : 'pick'
  );
  const [selectedRecipient, setSelectedRecipient] = useState<Contact | null>(preselectedContact);
  const [query, setQuery] = useState(initialQuery);
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });

  const activeContacts = useMemo(
    () => contacts.filter((c) => !c.isBlocked),
    [contacts]
  );

  const filteredContacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeContacts;
    return activeContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.upiId.toLowerCase().includes(q)
    );
  }, [activeContacts, query]);

  const groupedAlphabetical = useMemo(() => {
    const sorted = [...filteredContacts].sort((a, b) => a.name.localeCompare(b.name));
    const groups: Record<string, Contact[]> = {};
    for (const c of sorted) {
      const letter = c.name[0].toUpperCase();
      groups[letter] = groups[letter] ?? [];
      groups[letter].push(c);
    }
    return Object.entries(groups);
  }, [filteredContacts]);

  const isCustomPayable = useMemo(() => {
    const q = query.trim();
    const isPhone = /^(\+91)?\s?[6-9]\d{9}$/.test(q.replace(/\s+/g, ''));
    const isUpi = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(q);
    return { valid: isPhone || isUpi, isPhone, isUpi, raw: q };
  }, [query]);

  const startCustomPayment = () => {
    const raw = query.trim();
    if (!isCustomPayable.valid) {
      showToast('Enter a valid 10-digit Indian mobile number or UPI ID', 'error');
      return;
    }
    const label = isCustomPayable.isPhone ? `Mobile ${raw}` : raw.split('@')[0];
    const custom: Contact = {
      id: `custom-${Date.now()}`,
      name: label,
      phone: isCustomPayable.isPhone ? raw : '',
      upiId: isCustomPayable.isUpi ? raw : `${raw.replace(/\D/g, '')}@setupay`,
      avatarColor: '#0B57D0',
      initials: label.slice(0, 2).toUpperCase(),
    };
    setSelectedRecipient(custom);
    setStep('recipient');
  };

  const parsedAmount = Number(amountStr || '0');
  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;
  const sourceLabel =
    source.type === 'upi_lite'
      ? `UPI Lite (Bal ₹${upiLite.balance})`
      : `${activeBank.bankName} ${activeBank.maskedAccount}`;

  const handleConfirmPay = () => {
    if (!selectedRecipient || parsedAmount <= 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyId: selectedRecipient.id,
        counterpartyName: selectedRecipient.name,
        counterpartyUpiId: selectedRecipient.upiId,
        counterpartyPhone: selectedRecipient.phone,
        counterpartyInitials: selectedRecipient.initials,
        counterpartyColor: selectedRecipient.avatarColor,
        amount: parsedAmount,
        sourceType: source.type,
        bankAccountId: source.bankId,
        category: 'p2p',
        note,
        outcome,
      });
      setIsProcessing(false);
      setResultTx(tx);
      setStep('result');
    }, 800);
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

  if (step === 'confirm' && selectedRecipient) {
    return (
      <div>
        <SubPageHeader title="Confirm payment" />
        <ConfirmationScreen
          recipientName={selectedRecipient.name}
          recipientUpiId={selectedRecipient.upiId}
          recipientInitials={selectedRecipient.initials}
          recipientColor={selectedRecipient.avatarColor}
          amount={parsedAmount}
          note={note}
          sourceLabel={sourceLabel}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirmPay}
          onBack={() => setStep('amount')}
          isProcessing={isProcessing}
        />
      </div>
    );
  }

  if (step === 'amount' && selectedRecipient) {
    return (
      <div className="min-h-dvh flex flex-col justify-between">
        <div>
          <SubPageHeader title="Enter amount" />
          <div className="p-5 flex flex-col items-center text-center">
            <ContactAvatar
              initials={selectedRecipient.initials}
              color={selectedRecipient.avatarColor}
              size="lg"
            />
            <h2 className="mt-3 text-lg font-bold text-[var(--sp-text)]">
              Paying {selectedRecipient.name}
            </h2>
            <p className="text-xs text-[var(--sp-text-muted)]">{selectedRecipient.upiId}</p>
            {selectedRecipient.phone && (
              <p className="text-[11px] text-[var(--sp-text-subtle)] mt-0.5">
                {selectedRecipient.phone}
              </p>
            )}

            <div className="mt-6 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-bold text-[var(--sp-text-muted)]">₹</span>
              <span className="text-5xl font-bold tracking-tight text-[var(--sp-text)] tabular-nums">
                {amountStr || '0'}
              </span>
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (e.g. Dinner split)"
              className="mt-4 w-56 text-center rounded-full bg-[var(--sp-surface-2)] px-4 py-2 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sp-primary)]"
            />
          </div>
        </div>

        <div className="px-4 pb-5 space-y-4">
          <PaymentKeypad value={amountStr} onChange={setAmountStr} />
          <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setAccountSheetOpen(true)}
              className="flex items-center gap-2 text-left min-w-0"
            >
              <span className="text-xs font-medium text-[var(--sp-text)] truncate">
                {sourceLabel}
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
            <button
              type="button"
              disabled={parsedAmount <= 0}
              onClick={() => setStep('confirm')}
              className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] px-6 py-2.5 text-sm font-semibold disabled:opacity-40 sp-press shrink-0"
            >
              Continue
            </button>
          </div>
        </div>

        <PaymentAccountSheet
          open={accountSheetOpen}
          onClose={() => setAccountSheetOpen(false)}
          amount={parsedAmount}
          selectedSource={source}
          onSelect={setSource}
        />
      </div>
    );
  }

  if (step === 'recipient' && selectedRecipient) {
    return (
      <div>
        <SubPageHeader title="Recipient Details" />
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <ContactAvatar
            initials={selectedRecipient.initials}
            color={selectedRecipient.avatarColor}
            size="xl"
          />
          <div>
            <h2 className="text-xl font-bold text-[var(--sp-text)]">{selectedRecipient.name}</h2>
            <p className="text-sm text-[var(--sp-text-muted)] mt-0.5">
              {selectedRecipient.upiId}
            </p>
            {selectedRecipient.phone && (
              <p className="text-xs text-[var(--sp-text-subtle)] mt-0.5">
                {selectedRecipient.phone}
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] px-3 py-1 text-xs font-medium">
            <ShieldCheck className="h-4 w-4" />
            Verified UPI Recipient
          </span>

          <div className="w-full pt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => setStep('amount')}
              className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 font-semibold text-sm sp-press"
            >
              Pay {selectedRecipient.name.split(' ')[0]}
            </button>
            <button
              type="button"
              onClick={() => setStep('pick')}
              className="w-full rounded-full border border-[var(--sp-border)] py-3 font-medium text-sm text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
            >
              Choose someone else
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubPageHeader
        title={initialMode === 'upi' ? 'Pay UPI ID or Phone' : 'Pay anyone'}
        subtitle="Search name, phone number or UPI ID"
      />

      <div className="p-4 space-y-5">
        <div className="relative">
          <Search className="h-4.5 w-4.5 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            autoFocus={initialMode === 'upi'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter name, 10-digit mobile, or UPI ID"
            className="w-full h-12 rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-9 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sp-text-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCustomPayable.valid && (
          <button
            type="button"
            onClick={startCustomPayment}
            className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] text-left sp-press"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] flex items-center justify-center">
                {isCustomPayable.isUpi ? <AtSign className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-semibold">Pay “{isCustomPayable.raw}”</p>
                <p className="text-xs opacity-80">Pay via UPI</p>
              </div>
            </div>
            <span className="text-xs font-semibold">Pay →</span>
          </button>
        )}

        {/* Recent Contacts */}
        {!query && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)] mb-3">
              Recents
            </h2>
            <div className="grid grid-cols-4 gap-3">
              {activeContacts
                .filter((c) => c.isRecent)
                .slice(0, 4)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedRecipient(c);
                      setStep('recipient');
                    }}
                    className="flex flex-col items-center text-center sp-press"
                  >
                    <ContactAvatar initials={c.initials} color={c.avatarColor} size="md" />
                    <span className="mt-1.5 text-xs font-medium text-[var(--sp-text)] line-clamp-1">
                      {c.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* Alphabetical Contact List */}
        <div className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)]">
            All contacts ({filteredContacts.length})
          </h2>
          {groupedAlphabetical.length === 0 ? (
            <p className="text-sm text-[var(--sp-text-muted)] text-center py-8">
              No matching contacts. Type a 10-digit number or UPI ID above to simulate a new payment.
            </p>
          ) : (
            groupedAlphabetical.map(([letter, items]) => (
              <div key={letter} className="space-y-1">
                <p className="text-xs font-bold text-[var(--sp-primary)] px-2">{letter}</p>
                {items.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedRecipient(c);
                      setStep('recipient');
                    }}
                    className="w-full flex items-center justify-between gap-3 px-2 py-2.5 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ContactAvatar initials={c.initials} color={c.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--sp-text)] truncate">{c.name}</p>
                        <p className="text-xs text-[var(--sp-text-muted)] truncate">
                          {c.phone} • {c.upiId}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
