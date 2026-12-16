import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ChevronDown, Search, Smartphone, Users } from 'lucide-react';
import { RECHARGE_PLANS, TELECOM_CIRCLES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, RechargePlan, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { ContactAvatar } from '../components/ContactAvatar';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

const OPERATORS: RechargePlan['operator'][] = ['Jio', 'Airtel', 'Vi', 'BSNL'];
const PLAN_TABS: RechargePlan['category'][] = [
  'Popular',
  'Unlimited 5G',
  'Data',
  'Validity',
  'Top-up',
];

export const MobileRechargePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paramOp = searchParams.get('operator') as RechargePlan['operator'] | null;
  const { contacts, bankAccounts, upiLite, simulatePayment, showToast } = useApp();

  const [step, setStep] = useState<'plans' | 'confirm' | 'result'>('plans');
  const [mobileNumber, setMobileNumber] = useState('6379791151');
  const [operator, setOperator] = useState<RechargePlan['operator']>(
    paramOp && OPERATORS.includes(paramOp) ? paramOp : 'Jio'
  );
  const [circle, setCircle] = useState(TELECOM_CIRCLES[0]);
  const [activeTab, setActiveTab] = useState<RechargePlan['category']>('Popular');
  const [planQuery, setPlanQuery] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);

  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [circleModalOpen, setCircleModalOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const filteredPlans = useMemo(() => {
    const q = planQuery.trim().toLowerCase();
    return RECHARGE_PLANS.filter((p) => {
      if (p.operator !== operator) return false;
      if (q) {
        return (
          String(p.price).includes(q) ||
          p.data.toLowerCase().includes(q) ||
          p.validity.toLowerCase().includes(q) ||
          (p.perks ?? []).some((pk) => pk.toLowerCase().includes(q))
        );
      }
      return p.category === activeTab;
    });
  }, [operator, activeTab, planQuery]);

  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;
  const sourceLabel =
    source.type === 'upi_lite'
      ? `UPI Lite (Bal ₹${upiLite.balance})`
      : `${activeBank.bankName} ${activeBank.maskedAccount}`;

  const handleSelectPlan = (plan: RechargePlan) => {
    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      showToast('Enter a valid 10-digit Indian mobile number', 'error');
      return;
    }
    setSelectedPlan(plan);
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (!selectedPlan) return;
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyName: `${operator} Prepaid (${mobileNumber})`,
        counterpartyUpiId: `${operator.toLowerCase()}.recharge@setupay`,
        counterpartyInitials: operator.slice(0, 2).toUpperCase(),
        counterpartyColor:
          operator === 'Jio'
            ? '#0A2885'
            : operator === 'Airtel'
              ? '#E40000'
              : operator === 'Vi'
                ? '#EE2737'
                : '#0066B2',
        amount: selectedPlan.price,
        sourceType: source.type,
        bankAccountId: source.bankId,
        category: 'recharge',
        note: `${selectedPlan.data} • ${selectedPlan.validity} (${circle})`,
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

  if (step === 'confirm' && selectedPlan) {
    return (
      <div>
        <SubPageHeader title="Confirm recharge" />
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
          recipientName={`${operator} Prepaid • ${mobileNumber}`}
          recipientUpiId={`${circle} • ${selectedPlan.validity} • ${selectedPlan.data}`}
          recipientInitials={operator.slice(0, 2).toUpperCase()}
          recipientColor="#0B57D0"
          amount={selectedPlan.price}
          note={selectedPlan.calls}
          sourceLabel={sourceLabel}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirm}
          onBack={() => setStep('plans')}
          isProcessing={isProcessing}
          actionLabel="Pay"
        />
        <PaymentAccountSheet
          open={accountSheetOpen}
          onClose={() => setAccountSheetOpen(false)}
          amount={selectedPlan.price}
          selectedSource={source}
          onSelect={setSource}
        />
      </div>
    );
  }

  return (
    <div>
      <SubPageHeader title="Mobile recharge" />

      <div className="p-4 space-y-4">
        <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="recharge-phone" className="text-xs font-semibold text-[var(--sp-text-muted)]">
              Enter mobile number
            </label>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-[var(--sp-text-muted)]">+91</span>
            <input
              id="recharge-phone"
              type="tel"
              maxLength={10}
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile number"
              className="flex-1 bg-transparent text-lg font-bold tracking-wide text-[var(--sp-text)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setContactsModalOpen(true)}
              aria-label="Pick from contacts"
              className="h-9 w-9 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] flex items-center justify-center shrink-0"
            >
              <Users className="h-4 w-4" />
            </button>
          </div>

          {/* Operator & Circle selectors */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--sp-border)]">
            <div className="flex items-center gap-1.5">
              {OPERATORS.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperator(op)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    operator === op
                      ? 'bg-[var(--sp-primary)] text-[var(--sp-on-primary)]'
                      : 'bg-[var(--sp-bg)] border border-[var(--sp-border)] text-[var(--sp-text-muted)]'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCircleModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sp-primary)] truncate"
            >
              {circle} <ChevronDown className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Plan Search */}
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={planQuery}
            onChange={(e) => setPlanQuery(e.target.value)}
            placeholder="Search a plan (e.g. 299, 5G, 84 days)"
            className="w-full h-10 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-9 pr-4 text-sm text-[var(--sp-text)] focus:border-[var(--sp-primary)] focus:outline-none"
          />
        </div>

        {/* Category Tabs */}
        {!planQuery && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sp-hscroll">
            {PLAN_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab
                    ? 'bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                    : 'bg-[var(--sp-surface)] text-[var(--sp-text-muted)] hover:bg-[var(--sp-surface-2)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Plans List */}
        <div className="space-y-2.5">
          {filteredPlans.length === 0 ? (
            <div className="rounded-2xl border border-[var(--sp-border)] p-6 text-center">
              <Smartphone className="h-8 w-8 text-[var(--sp-text-subtle)] mx-auto" />
              <p className="text-sm text-[var(--sp-text-muted)] mt-2">
                No {operator} plans found in this tab. Try Popular or Unlimited 5G.
              </p>
            </div>
          ) : (
            filteredPlans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => handleSelectPlan(plan)}
                className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] p-4 text-left transition-colors sp-press"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-[var(--sp-text)] tabular-nums">
                        ₹{plan.price}
                      </span>
                      {plan.badge && (
                        <span className="rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] px-2 py-0.5 text-[10px] font-semibold">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-xs text-[var(--sp-text)]">
                      <span>
                        <strong className="font-semibold">Data:</strong> {plan.data}
                      </span>
                      <span>
                        <strong className="font-semibold">Validity:</strong> {plan.validity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--sp-text-muted)]">
                      Calls: {plan.calls} {plan.sms ? `• ${plan.sms}` : ''}
                    </p>
                    {plan.perks && plan.perks.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {plan.perks.map((perk) => (
                          <span
                            key={perk}
                            className="rounded-md bg-[var(--sp-primary-container)]/60 px-2 py-0.5 text-[10px] font-medium text-[var(--sp-on-primary-container)]"
                          >
                            {perk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-3.5 py-1.5 text-xs font-semibold shrink-0">
                    Select
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Contacts Picker */}
      <BottomSheet
        open={contactsModalOpen}
        onClose={() => setContactsModalOpen(false)}
        title="Select contact"
      >
        <div className="space-y-1.5">
          {contacts.map((c) => {
            const digits = c.phone.replace(/\D/g, '').slice(-10);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setMobileNumber(digits);
                  setContactsModalOpen(false);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
              >
                <ContactAvatar initials={c.initials} color={c.avatarColor} size="sm" />
                <div>
                  <p className="text-sm font-medium text-[var(--sp-text)]">{c.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)]">{c.phone}</p>
                </div>
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Circle Picker */}
      <BottomSheet
        open={circleModalOpen}
        onClose={() => setCircleModalOpen(false)}
        title="Select Telecom Circle"
      >
        <div className="space-y-1">
          {TELECOM_CIRCLES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCircle(c);
                setCircleModalOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[var(--sp-surface)] text-sm text-[var(--sp-text)]"
            >
              <span>{c}</span>
              {circle === c && <Check className="h-4 w-4 text-[var(--sp-primary)]" />}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
};
