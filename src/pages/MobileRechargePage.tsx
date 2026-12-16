import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Search,
  Smartphone,
  Users,
} from 'lucide-react';
import { RECHARGE_PLANS, TELECOM_CIRCLES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, RechargePlan, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { ContactAvatar } from '../components/ContactAvatar';
import { TelecomBadge } from '../components/GpayArtwork';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

const OPERATORS: RechargePlan['operator'][] = ['Jio', 'Airtel', 'Vi', 'BSNL'];
const PLAN_TABS: RechargePlan['category'][] = [
  'Popular',
  'Unlimited 4G+5G',
  'Cricket/data',
  'Annual',
  'Top-up',
];

const PERK_COLORS = ['#1A73E8', '#00ACC1', '#8E24AA', '#E53935'];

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
  const [detailPlan, setDetailPlan] = useState<RechargePlan | null>(null);

  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [circleModalOpen, setCircleModalOpen] = useState(false);
  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [numberModalOpen, setNumberModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
          (p.perks ?? []).some((pk) => pk.toLowerCase().includes(q)) ||
          (p.perkSummary ?? '').toLowerCase().includes(q)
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
      setNumberModalOpen(true);
      return;
    }
    setDetailPlan(null);
    setSelectedPlan(plan);
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (!selectedPlan) return;
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyName: `${operator} Prepaid`,
        counterpartyUpiId: `${operator.toLowerCase()}.recharge@oksbi`,
        counterpartyInitials: operator.slice(0, 2).toUpperCase(),
        counterpartyColor:
          operator === 'Jio'
            ? '#0A4DA2'
            : operator === 'Airtel'
              ? '#E40000'
              : operator === 'Vi'
                ? '#E60000'
                : '#0066B2',
        amount: selectedPlan.price,
        sourceType: source.type,
        bankAccountId: source.bankId,
        category: 'recharge',
        note: `${mobileNumber} • ${selectedPlan.data} • ${selectedPlan.validity}`,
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
          recipientColor={operator === 'Jio' ? '#0A4DA2' : operator === 'BSNL' ? '#0066B2' : '#E40000'}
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
    <div className="min-h-dvh bg-[var(--sp-surface)] flex flex-col">
      {/* Top Bar matching Image 3: ⌄ chevron + Operator Logo + Operator Prepaid + ⋮ */}
      <header className="px-3 pt-3 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Close"
            className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5 shrink-0"
          >
            <ChevronDown className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setOperatorModalOpen(true)}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <div className="scale-75 -mx-1.5 shrink-0">
              <TelecomBadge brand={operator} />
            </div>
            <h1 className="text-[19px] font-normal text-[var(--sp-text)] truncate">
              {operator} Prepaid
            </h1>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5 shrink-0"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      {/* Rounded White Plan Sheet matching Image 3 */}
      <div className="flex-1 rounded-t-[28px] bg-[var(--sp-bg)] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] pt-2.5 pb-6 flex flex-col">
        <div className="w-8 h-1 rounded-full bg-[var(--sp-border)] mx-auto mb-3" />

        {/* Subtle Number + Operator Switch Bar */}
        <div className="px-4 pb-3 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => setNumberModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] px-3 py-1.5 font-medium text-[var(--sp-text)]"
          >
            <span>+91 {mobileNumber}</span>
            <span className="text-[var(--sp-primary)] font-semibold">Edit</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOperatorModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] px-3 py-1.5 font-medium text-[var(--sp-text)]"
            >
              {operator} <ChevronDown className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setCircleModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] px-3 py-1.5 font-medium text-[var(--sp-text-muted)] truncate max-w-[115px]"
            >
              <span className="truncate">{circle}</span>
            </button>
          </div>
        </div>

        {/* Pill Search Input matching Image 3 */}
        <div className="px-4 pb-2">
          <div className="relative">
            <Search className="h-4.5 w-4.5 text-[var(--sp-text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={planQuery}
              onChange={(e) => setPlanQuery(e.target.value)}
              placeholder="Search for a plan or enter amount"
              className="w-full h-11 rounded-full bg-[var(--sp-bg)] border border-[#747775]/55 pl-11 pr-4 text-[14px] text-[var(--sp-text)] placeholder:text-[#747775] focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
        </div>

        {/* Underline Category Tabs matching Image 3 */}
        {!planQuery && (
          <div className="border-b border-[var(--sp-border)] px-2">
            <div className="sp-hscroll gap-1">
              {PLAN_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 px-3.5 py-3 text-[14px] font-medium relative whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#0B57D0] dark:text-[#A8C7FA]'
                        : 'text-[var(--sp-text-muted)] hover:text-[var(--sp-text)]'
                    }`}
                  >
                    {tab}
                    {isActive && (
                      <span className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full bg-[#0B57D0] dark:bg-[#A8C7FA]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Plan Cards List matching Image 3 */}
        <div className="px-4 pt-4 space-y-3.5">
          {filteredPlans.length === 0 ? (
            <div className="rounded-2xl border border-[var(--sp-border)] p-8 text-center">
              <Smartphone className="h-8 w-8 text-[var(--sp-text-subtle)] mx-auto" />
              <p className="text-sm text-[var(--sp-text-muted)] mt-2">
                No {operator} plans found matching your filter.
              </p>
            </div>
          ) : (
            filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl border border-[#E8EAED] dark:border-[var(--sp-border)] bg-[var(--sp-bg)] dark:bg-[var(--sp-surface)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden"
              >
                {/* Top Card Body */}
                <div className="p-4 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className="flex-1 flex items-start gap-3 text-left min-w-0"
                  >
                    <span className="text-[26px] font-normal tracking-tight text-[var(--sp-text)] tabular-nums w-[76px] shrink-0 leading-none pt-0.5">
                      ₹{plan.price}
                    </span>

                    <div className="grid grid-cols-[58px_1fr] gap-y-2 gap-x-2 text-[13px] flex-1 min-w-0">
                      <span className="text-[var(--sp-text-muted)]">Data</span>
                      <span className="font-medium text-[var(--sp-text)] leading-snug">
                        {plan.data}
                      </span>

                      <span className="text-[var(--sp-text-muted)]">Validity</span>
                      <span className="font-medium text-[var(--sp-text)] leading-snug">
                        {plan.validity}
                      </span>

                      <span className="text-[var(--sp-text-muted)]">Calls</span>
                      <span className="font-medium text-[var(--sp-text)] truncate">
                        {plan.calls}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    aria-label={`Select ₹${plan.price} plan`}
                    className="h-7 w-7 rounded-full bg-[#0B57D0] text-white flex items-center justify-center shrink-0 hover:opacity-95 sp-press"
                  >
                    <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </div>

                {/* Bottom Perks Footer Strip matching Image 3 */}
                {(plan.perks?.length || plan.perkSummary) && (
                  <button
                    type="button"
                    onClick={() => setDetailPlan(plan)}
                    className="w-full bg-[#F8FAFD] dark:bg-[var(--sp-surface-2)] px-4 py-2.5 border-t border-[#F0F2F5] dark:border-[var(--sp-border)] flex items-center justify-between gap-2 text-left hover:brightness-97"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {plan.perks && plan.perks.length > 0 && (
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {plan.perks.slice(0, 3).map((perk, idx) => (
                            <span
                              key={perk}
                              style={{ backgroundColor: PERK_COLORS[idx % PERK_COLORS.length] }}
                              className="h-5 w-5 rounded-full text-white text-[8px] font-bold flex items-center justify-center ring-2 ring-[#F8FAFD] dark:ring-[var(--sp-surface-2)]"
                            >
                              {perk.slice(0, 2).toUpperCase()}
                            </span>
                          ))}
                          {plan.perks.length > 3 && (
                            <span className="h-5 w-5 rounded-full bg-[#E0E2E0] text-[#1F1F1F] text-[9px] font-bold flex items-center justify-center ring-2 ring-[#F8FAFD]">
                              +{plan.perks.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                      <span className="text-[12px] text-[var(--sp-text-muted)] truncate">
                        {plan.perkSummary || plan.perks?.join(', ')}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Plan Detail Bottom Sheet */}
      <BottomSheet
        open={Boolean(detailPlan)}
        onClose={() => setDetailPlan(null)}
        title={detailPlan ? `₹${detailPlan.price} • ${operator} Prepaid` : ''}
        subtitle={detailPlan ? `${detailPlan.validity} • ${detailPlan.data}` : ''}
      >
        {detailPlan && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Data</span>
                <span className="font-medium text-[var(--sp-text)]">{detailPlan.data}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Validity</span>
                <span className="font-medium text-[var(--sp-text)]">{detailPlan.validity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--sp-text-muted)]">Voice Calls</span>
                <span className="font-medium text-[var(--sp-text)]">{detailPlan.calls}</span>
              </div>
              {detailPlan.sms && (
                <div className="flex justify-between">
                  <span className="text-[var(--sp-text-muted)]">SMS</span>
                  <span className="font-medium text-[var(--sp-text)]">{detailPlan.sms}</span>
                </div>
              )}
              {detailPlan.perkSummary && (
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--sp-text-muted)]">Benefits</span>
                  <span className="font-medium text-[var(--sp-text)] text-right">
                    {detailPlan.perkSummary}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan(detailPlan)}
              className="w-full rounded-full bg-[#0B57D0] text-white py-3 text-sm font-semibold"
            >
              Continue to pay ₹{detailPlan.price}
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Edit Mobile Number Sheet */}
      <BottomSheet
        open={numberModalOpen}
        onClose={() => setNumberModalOpen(false)}
        title="Mobile number"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-2.5">
            <span className="text-sm font-semibold text-[var(--sp-text-muted)]">+91</span>
            <input
              type="tel"
              maxLength={10}
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile number"
              className="flex-1 bg-transparent text-base font-semibold text-[var(--sp-text)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setNumberModalOpen(false);
                setContactsModalOpen(true);
              }}
              aria-label="Pick from contacts"
              className="h-8 w-8 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] flex items-center justify-center"
            >
              <Users className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setNumberModalOpen(false)}
            className="w-full rounded-full bg-[#0B57D0] text-white py-3 text-sm font-semibold"
          >
            Done
          </button>
        </div>
      </BottomSheet>

      {/* Operator Picker */}
      <BottomSheet
        open={operatorModalOpen}
        onClose={() => setOperatorModalOpen(false)}
        title="Select operator"
      >
        <div className="space-y-2">
          {OPERATORS.map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => {
                setOperator(op);
                setActiveTab('Popular');
                setOperatorModalOpen(false);
              }}
              className="w-full flex items-center justify-between p-3 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3">
                <div className="scale-75 -mx-1">
                  <TelecomBadge brand={op} />
                </div>
                <span className="text-sm font-medium text-[var(--sp-text)]">{op} Prepaid</span>
              </div>
              {operator === op && <Check className="h-4 w-4 text-[var(--sp-primary)]" />}
            </button>
          ))}
        </div>
      </BottomSheet>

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
        title="Select circle"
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

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Recharge options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setNumberModalOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Change mobile number
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setOperatorModalOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Switch telecom operator
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setCircleModalOpen(true);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Change circle ({circle})
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
