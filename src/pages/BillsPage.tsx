import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  Car,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Flame,
  Loader2,
  Phone,
  Receipt,
  Search,
  Shield,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import { BILL_CATEGORIES, BILL_PROVIDERS } from '../data/mockData';
import {
  BillCategoryId,
  BillProvider,
  FetchedBill,
  PaymentSourceType,
  Transaction,
  TransactionStatus,
} from '../types';
import { useApp } from '../context/AppContext';
import { SubPageHeader } from '../components/AppShell';
import { formatINR } from '../utils/format';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

const ICON_MAP: Record<BillCategoryId, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  electricity: Zap,
  water: Droplets,
  gas: Flame,
  broadband: Wifi,
  dth: Tv,
  fastag: Car,
  insurance: Shield,
  loan: Building2,
  postpaid: Phone,
  municipal: Receipt,
};

export const BillsHubPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div>
      <SubPageHeader title="Bills & recharges" />
      <div className="p-4 space-y-5">
        <button
          type="button"
          onClick={() => navigate('/recharge')}
          className="w-full rounded-2xl bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] p-4 flex items-center justify-between sp-press"
        >
          <div className="flex items-center gap-3 text-left">
            <div className="h-11 w-11 rounded-xl bg-[var(--sp-primary)] text-[var(--sp-on-primary)] flex items-center justify-center">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold">Prepaid Mobile Recharge</p>
              <p className="text-xs opacity-85">Jio, BSNL, Vi & Airtel plans</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5" />
        </button>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)] mb-3">
            All Bill Categories (10)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BILL_CATEGORIES.map((cat) => {
              const Icon = ICON_MAP[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/bills/${cat.id}`)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] text-left sp-press"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-[var(--sp-surface-2)] flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" style={{ color: cat.accent }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--sp-text)]">{cat.label}</p>
                      <p className="text-xs text-[var(--sp-text-muted)] truncate">{cat.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BillCategoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { category } = useParams<{ category: BillCategoryId }>();
  const { bankAccounts, upiLite, profile, simulatePayment, showToast } = useApp();

  const catMeta = BILL_CATEGORIES.find((c) => c.id === category) ?? BILL_CATEGORIES[0];
  const providers = useMemo(
    () => BILL_PROVIDERS.filter((p) => p.category === catMeta.id),
    [catMeta.id]
  );

  const [step, setStep] = useState<'provider' | 'input' | 'bill' | 'confirm' | 'result'>('provider');
  const [providerQuery, setProviderQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<BillProvider | null>(null);
  const [consumerId, setConsumerId] = useState('');
  const [fetching, setFetching] = useState(false);
  const [fetchedBill, setFetchedBill] = useState<FetchedBill | null>(null);

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const filteredProviders = useMemo(() => {
    const q = providerQuery.trim().toLowerCase();
    if (!q) return providers;
    return providers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.stateOrRegion.toLowerCase().includes(q)
    );
  }, [providers, providerQuery]);

  const handleFetchBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider) return;
    const regex = new RegExp(selectedProvider.fieldPattern);
    if (!regex.test(consumerId.trim())) {
      showToast(`Enter a valid ${selectedProvider.fieldLabel} (e.g. ${selectedProvider.sampleId})`, 'error');
      return;
    }
    setFetching(true);
    setTimeout(() => {
      const seed = consumerId
        .trim()
        .split('')
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const baseAmounts: Record<BillCategoryId, number> = {
        electricity: 1240,
        water: 485,
        gas: 760,
        broadband: 942,
        dth: 360,
        fastag: 500,
        insurance: 4250,
        loan: 6890,
        postpaid: 699,
        municipal: 2150,
      };
      const amount = baseAmounts[catMeta.id] + (seed % 350);
      setFetchedBill({
        providerId: selectedProvider.id,
        providerName: selectedProvider.name,
        category: catMeta.id,
        consumerId: consumerId.trim(),
        consumerName: profile.name,
        billNumber: `DEMO-${catMeta.id.toUpperCase().slice(0, 4)}-${1000 + (seed % 8999)}`,
        billingPeriod: '01 Nov 2026 – 30 Nov 2026',
        dueDate: '24 Dec 2026',
        amount,
        status: 'unpaid',
      });
      setFetching(false);
      setStep('bill');
    }, 700);
  };

  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;
  const sourceLabel =
    source.type === 'upi_lite'
      ? `UPI Lite (Bal ₹${upiLite.balance})`
      : `${activeBank.bankName} ${activeBank.maskedAccount}`;

  const handleConfirmPay = () => {
    if (!fetchedBill || !selectedProvider) return;
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyName: fetchedBill.providerName,
        counterpartyUpiId: `${selectedProvider.id}@bbps.demo`,
        counterpartyInitials: selectedProvider.shortCode,
        counterpartyColor: catMeta.accent,
        amount: fetchedBill.amount,
        sourceType: source.type,
        bankAccountId: source.bankId,
        category: 'bill',
        billCategory: catMeta.id,
        note: `${catMeta.label} Bill • ${fetchedBill.consumerId}`,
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

  if (step === 'confirm' && fetchedBill && selectedProvider) {
    return (
      <div>
        <SubPageHeader title={`Confirm ${catMeta.shortLabel} Payment`} />
        <div className="px-5 pt-4">
          <button
            type="button"
            onClick={() => setAccountSheetOpen(true)}
            className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-4 py-2.5 flex items-center justify-between text-xs"
          >
            <span className="text-[var(--sp-text-muted)]">
              Account: <strong className="text-[var(--sp-text)]">{sourceLabel}</strong>
            </span>
            <span className="text-[var(--sp-primary)] font-semibold">Change</span>
          </button>
        </div>
        <ConfirmationScreen
          recipientName={fetchedBill.providerName}
          recipientUpiId={`${selectedProvider.fieldLabel}: ${fetchedBill.consumerId}`}
          recipientInitials={selectedProvider.shortCode}
          recipientColor={catMeta.accent}
          amount={fetchedBill.amount}
          note={`Bill #${fetchedBill.billNumber} • Due ${fetchedBill.dueDate}`}
          sourceLabel={sourceLabel}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirmPay}
          onBack={() => setStep('bill')}
          isProcessing={isProcessing}
          actionLabel="Pay"
        />
        <PaymentAccountSheet
          open={accountSheetOpen}
          onClose={() => setAccountSheetOpen(false)}
          amount={fetchedBill.amount}
          selectedSource={source}
          onSelect={setSource}
        />
      </div>
    );
  }

  if (step === 'bill' && fetchedBill && selectedProvider) {
    return (
      <div>
        <SubPageHeader title="Bill details" />
        <div className="p-4 space-y-4">
          <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--sp-text-muted)]">{fetchedBill.providerName}</p>
                <p className="text-3xl font-bold text-[var(--sp-text)] mt-1 tabular-nums">
                  {formatINR(fetchedBill.amount)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--sp-bg)] border border-[var(--sp-border)] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Consumer Name</span>
                <span className="font-medium text-[var(--sp-text)]">{fetchedBill.consumerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">{selectedProvider.fieldLabel}</span>
                <span className="font-mono text-xs text-[var(--sp-text)]">{fetchedBill.consumerId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Bill Number</span>
                <span className="font-mono text-xs text-[var(--sp-text)]">{fetchedBill.billNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Billing Period</span>
                <span className="text-[var(--sp-text)]">{fetchedBill.billingPeriod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Due Date</span>
                <span className="font-semibold text-[var(--sp-danger)]">{fetchedBill.dueDate}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--sp-success)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Bill fetched</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('confirm')}
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 font-semibold text-sm sp-press"
          >
            Proceed to Pay {formatINR(fetchedBill.amount)}
          </button>
          <button
            type="button"
            onClick={() => setStep('input')}
            className="w-full rounded-full border border-[var(--sp-border)] py-3 font-medium text-sm text-[var(--sp-text)]"
          >
            Change {selectedProvider.fieldLabel}
          </button>
        </div>
      </div>
    );
  }

  if (step === 'input' && selectedProvider) {
    return (
      <div>
        <SubPageHeader title={selectedProvider.name} subtitle={catMeta.label} />
        <form onSubmit={handleFetchBill} className="p-4 space-y-4">
          <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--sp-text-muted)]">
                {selectedProvider.stateOrRegion}
              </span>
            </div>

            <div>
              <label htmlFor="bill-consumer-id" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                {selectedProvider.fieldLabel}
              </label>
              <input
                id="bill-consumer-id"
                type="text"
                required
                pattern={selectedProvider.fieldPattern}
                value={consumerId}
                onChange={(e) => setConsumerId(e.target.value)}
                placeholder={selectedProvider.fieldPlaceholder}
                className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3.5 py-3 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setConsumerId(selectedProvider.sampleId)}
              className="text-xs font-semibold text-[var(--sp-primary)] hover:underline"
            >
              Use sample ID ({selectedProvider.sampleId})
            </button>
          </div>

          <button
            type="submit"
            disabled={fetching}
            className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-70 sp-press"
          >
            {fetching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Fetching bill...
              </>
            ) : (
              'Fetch Bill'
            )}
          </button>
          <button
            type="button"
            onClick={() => setStep('provider')}
            className="w-full rounded-full border border-[var(--sp-border)] py-3 text-sm font-medium text-[var(--sp-text)]"
          >
            Choose different provider
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <SubPageHeader title={catMeta.label} subtitle={catMeta.description} />
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={providerQuery}
            onChange={(e) => setProviderQuery(e.target.value)}
            placeholder={`Search ${catMeta.shortLabel.toLowerCase()} provider...`}
            className="w-full h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-4 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          {filteredProviders.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedProvider(p);
                setConsumerId('');
                setStep('input');
              }}
              className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] text-left sp-press"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl text-white flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ backgroundColor: catMeta.accent }}
                >
                  {p.shortCode}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--sp-text)] truncate">{p.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)]">{p.stateOrRegion}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
