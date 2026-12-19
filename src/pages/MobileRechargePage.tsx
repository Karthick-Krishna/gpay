import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Search,
  ShieldCheck,
  Smartphone,
  User,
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
import {
  ContactsPermissionState,
  getStoredContactsPermission,
  isNativeContactPickerSupported,
  pickNativeDeviceContact,
  setStoredContactsPermission,
} from '../utils/deviceContacts';

const IndianFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 20" className="w-7 h-5 rounded-[3px] shrink-0 shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]" aria-hidden="true">
    <rect width="28" height="6.67" fill="#FF9933" />
    <rect y="6.67" width="28" height="6.67" fill="#FFFFFF" />
    <rect y="13.33" width="28" height="6.67" fill="#138808" />
    <circle cx="14" cy="10" r="2.3" fill="none" stroke="#000080" strokeWidth="0.6" />
    <circle cx="14" cy="10" r="0.5" fill="#000080" />
  </svg>
);

const MiniOperatorBadge: React.FC<{ brand: RechargePlan['operator'] }> = ({ brand }) => {
  if (brand === 'Jio') {
    return (
      <span className="h-[19px] w-[19px] rounded-full bg-[#0F4C9C] text-white text-[7.5px] font-extrabold flex items-center justify-center ring-2 ring-[var(--sp-bg)]">
        Jio
      </span>
    );
  }
  if (brand === 'Airtel') {
    return (
      <span className="h-[19px] w-[19px] rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center ring-2 ring-[var(--sp-bg)]">
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
          <path
            fill="#E40000"
            d="M12 3c-4.5 0-8.5 3.2-9.2 6.8-.4 2.1.9 3.6 2.7 3.6 2.5 0 5.4-2.8 7.5-4.3 1.4-1 3.1-1.6 4.2-.8 1.2.9.6 3.5-1.5 5.8-1.9 2.1-4.8 3.6-6.8 3.9 1.6 1.2 4.5.9 7.1-.8 3.5-2.2 5.9-6.3 5-9.8C20.2 4.3 16.4 3 12 3Z"
          />
        </svg>
      </span>
    );
  }
  if (brand === 'Vi') {
    return (
      <span className="h-[19px] w-[19px] rounded-full bg-[#E60000] text-white text-[8px] font-extrabold flex items-center justify-center ring-2 ring-[var(--sp-bg)] relative">
        Vi
        <span className="absolute top-[3px] right-[3px] h-[3px] w-[3px] rounded-full bg-[#FFD500]" />
      </span>
    );
  }
  return (
    <span className="h-[19px] w-[19px] rounded-full bg-[#005BAA] text-white text-[6.5px] font-bold flex items-center justify-center ring-2 ring-[var(--sp-bg)]">
      BSNL
    </span>
  );
};

interface SavedRechargeItem {
  id: string;
  name: string;
  displayPhone: string;
  digits: string;
  initials: string;
  color: string;
  operator: RechargePlan['operator'];
  suggested?: boolean;
  validTill?: string;
  quickPlanId?: string;
  quickPlanLabel?: string;
}

const MY_RECHARGES_LIST: SavedRechargeItem[] = [
  {
    id: 'mr-1',
    name: 'K KK',
    displayPhone: '+91 63797 91151',
    digits: '6379791151',
    initials: 'K',
    color: '#7B1FA2',
    operator: 'Jio',
    suggested: true,
    quickPlanId: 'jio-69',
    quickPlanLabel: '6 GB for ₹69',
  },
  {
    id: 'mr-2',
    name: 's',
    displayPhone: '+91 93602 74906',
    digits: '9360274906',
    initials: 'S',
    color: '#2E7D32',
    operator: 'Airtel',
    validTill: 'Plan valid till 12 Jan 2027',
  },
  {
    id: 'mr-3',
    name: 'Suganthi',
    displayPhone: '+91 82485 55745',
    digits: '8248555745',
    initials: 'S',
    color: '#5D4037',
    operator: 'Jio',
    validTill: 'Plan valid till 6 Feb 2027',
  },
  {
    id: 'mr-4',
    name: 'My Phone',
    displayPhone: '+91 85249 79485',
    digits: '8524979485',
    initials: 'M',
    color: '#8E24AA',
    operator: 'Vi',
  },
];

const OPERATORS: RechargePlan['operator'][] = ['Jio', 'Airtel', 'Vi', 'BSNL'];
type PlanTabId = 'Unlimited 4G+5G' | 'Add on data' | 'Entertainment' | 'Annual' | 'Top-up';
const PLAN_TABS: PlanTabId[] = [
  'Unlimited 4G+5G',
  'Add on data',
  'Entertainment',
  'Annual',
  'Top-up',
];

const PERK_COLORS = ['#1A73E8', '#00ACC1', '#8E24AA', '#E53935'];

const DEFAULT_NUMBER_BY_OPERATOR: Record<RechargePlan['operator'], string> = {
  Jio: '6379791151',
  Vi: '9842155102',
  Airtel: '9443088210',
  BSNL: '9444123456',
};

function detectSimCarrier(digits: string): {
  operator: RechargePlan['operator'];
  circle: string;
  networkType: '5G Ready' | '4G LTE';
} {
  const clean = digits.replace(/\D/g, '').slice(-10);

  let circle = 'Tamil Nadu';
  if (/^(9840|9841|9444|9940|9789|9790|9176)/.test(clean)) circle = 'Chennai';
  else if (/^(9845|9880|9900|9980|9448|9449)/.test(clean)) circle = 'Karnataka';
  else if (/^(9820|9821|9867|9869|9892|9920)/.test(clean)) circle = 'Mumbai';
  else if (/^(9810|9811|9818|9871|9873|9910|9958)/.test(clean)) circle = 'Delhi NCR';
  else if (/^(9848|9849|9866|9949|9989)/.test(clean)) circle = 'Andhra Pradesh & Telangana';
  else if (/^(9824|9825|9879|9924|9978)/.test(clean)) circle = 'Gujarat';
  else if (/^(9846|9847|9895|9946|9447)/.test(clean)) circle = 'Kerala';
  else if (/^(9830|9831|9836)/.test(clean)) circle = 'Kolkata';

  // Exact app demo numbers
  if (clean === '6379791151') return { operator: 'Jio', circle: 'Tamil Nadu', networkType: '5G Ready' };
  if (clean === '9360274906') return { operator: 'Airtel', circle: 'Tamil Nadu', networkType: '5G Ready' };
  if (clean === '8248555745') return { operator: 'Jio', circle: 'Tamil Nadu', networkType: '5G Ready' };
  if (clean === '8524979485') return { operator: 'Vi', circle: 'Tamil Nadu', networkType: '4G LTE' };
  if (clean === '9842155102') return { operator: 'Vi', circle: 'Tamil Nadu', networkType: '4G LTE' };
  if (clean === '9443088210') return { operator: 'Airtel', circle: 'Tamil Nadu', networkType: '5G Ready' };
  if (clean === '9444123456') return { operator: 'BSNL', circle: 'Chennai', networkType: '4G LTE' };

  let operator: RechargePlan['operator'] = 'Jio';
  if (/^(94|759)/.test(clean)) {
    operator = 'BSNL';
  } else if (/^(6|70|72|79|88|89|93)/.test(clean)) {
    operator = 'Jio';
  } else if (/^(98|99|96|81|87|77)/.test(clean)) {
    operator = 'Airtel';
  } else if (/^(97|95|90|84|78|80)/.test(clean)) {
    operator = 'Vi';
  } else {
    const idx = Number(clean.slice(0, 2) || '0') % OPERATORS.length;
    operator = OPERATORS[idx];
  }

  return {
    operator,
    circle,
    networkType: operator === 'Jio' || operator === 'Airtel' ? '5G Ready' : '4G LTE',
  };
}

export const MobileRechargePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paramOp = searchParams.get('operator') as RechargePlan['operator'] | null;
  const hasExplicitParamOp = Boolean(paramOp && OPERATORS.includes(paramOp));
  const initialOp: RechargePlan['operator'] = hasExplicitParamOp ? paramOp! : 'Jio';
  const { contacts, bankAccounts, transactions, upiLite, simulatePayment, showToast } = useApp();

  const [step, setStep] = useState<'number' | 'verifying' | 'plans' | 'confirm' | 'result'>(
    hasExplicitParamOp ? 'verifying' : 'number'
  );
  const [mobileNumber, setMobileNumber] = useState(
    hasExplicitParamOp ? DEFAULT_NUMBER_BY_OPERATOR[initialOp] : ''
  );
  const [operator, setOperator] = useState<RechargePlan['operator']>(initialOp);
  const [circle, setCircle] = useState(
    hasExplicitParamOp ? detectSimCarrier(DEFAULT_NUMBER_BY_OPERATOR[initialOp]).circle : TELECOM_CIRCLES[0]
  );
  const [simVerified, setSimVerified] = useState(false);
  const [simNetworkType, setSimNetworkType] = useState<'5G Ready' | '4G LTE'>('5G Ready');
  const [activeTab, setActiveTab] = useState<PlanTabId>('Unlimited 4G+5G');
  const [planQuery, setPlanQuery] = useState('');
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);
  const [detailPlan, setDetailPlan] = useState<RechargePlan | null>(null);

  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [permPromptOpen, setPermPromptOpen] = useState(false);
  const [contactsPerm, setContactsPerm] = useState<ContactsPermissionState>(() =>
    getStoredContactsPermission()
  );
  const [circleModalOpen, setCircleModalOpen] = useState(false);
  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [numberModalOpen, setNumberModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllRecharges, setShowAllRecharges] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const verifySimCarrier = (digits: string, forcedOperator?: RechargePlan['operator']) => {
    const clean = digits.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(clean)) {
      showToast('Enter a valid 10-digit Indian mobile number', 'error');
      return;
    }
    setMobileNumber(clean);
    setNumberModalOpen(false);
    setContactsModalOpen(false);
    setSimVerified(false);
    setStep('verifying');

    const detected = detectSimCarrier(clean);
    const resolvedOperator = forcedOperator ?? detected.operator;

    setTimeout(() => {
      setOperator(resolvedOperator);
      setCircle(detected.circle);
      setSimNetworkType(
        resolvedOperator === 'Jio' || resolvedOperator === 'Airtel' ? '5G Ready' : '4G LTE'
      );
      setActiveTab('Unlimited 4G+5G');
      setPlanQuery('');
      setSheetExpanded(false);
      setSimVerified(true);
      setStep('plans');
      showToast(`SIM verified: ${resolvedOperator} • ${detected.circle}`, 'success');
    }, 750);
  };

  const handleOpenContacts = async () => {
    if (contactsPerm !== 'granted') {
      setPermPromptOpen(true);
      return;
    }
    if (isNativeContactPickerSupported()) {
      try {
        const picked = await pickNativeDeviceContact();
        if (picked) {
          verifySimCarrier(picked.phone);
          return;
        }
      } catch {
        // fallback to synced contacts sheet
      }
    }
    setContactsModalOpen(true);
  };

  const handleGrantContacts = async () => {
    setStoredContactsPermission('granted');
    setContactsPerm('granted');
    setPermPromptOpen(false);
    if (isNativeContactPickerSupported()) {
      try {
        const picked = await pickNativeDeviceContact();
        if (picked) {
          verifySimCarrier(picked.phone);
          return;
        }
      } catch {
        // fallback
      }
    }
    setContactsModalOpen(true);
  };

  useEffect(() => {
    if (!hasExplicitParamOp) return;
    const clean = DEFAULT_NUMBER_BY_OPERATOR[initialOp];
    const detected = detectSimCarrier(clean);
    const t = setTimeout(() => {
      setOperator(initialOp);
      setCircle(detected.circle);
      setSimNetworkType(
        initialOp === 'Jio' || initialOp === 'Airtel' ? '5G Ready' : '4G LTE'
      );
      setSimVerified(true);
      setStep('plans');
    }, 650);
    return () => clearTimeout(t);
  }, [hasExplicitParamOp, initialOp]);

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
      if (activeTab === 'Unlimited 4G+5G') {
        return p.category === 'Unlimited 4G+5G' || p.category === 'Popular';
      }
      if (activeTab === 'Add on data') {
        return p.category === 'Cricket/data';
      }
      if (activeTab === 'Entertainment') {
        const text = `${p.perkSummary ?? ''} ${(p.perks ?? []).join(' ')}`.toLowerCase();
        return /(spotify|hotstar|sonyliv|zee5|prime|ott|xstream|vimovies|fancode|zing)/.test(text);
      }
      return p.category === activeTab;
    });
  }, [operator, activeTab, planQuery]);

  const activeContactInfo = useMemo(() => {
    const saved = MY_RECHARGES_LIST.find((m) => m.digits === mobileNumber);
    if (saved) {
      return {
        name: saved.name,
        initials: saved.initials,
        color: saved.color,
      };
    }
    const contactMatch = contacts.find(
      (c) => c.phone.replace(/\D/g, '').slice(-10) === mobileNumber
    );
    if (contactMatch) {
      return {
        name: contactMatch.name,
        initials: contactMatch.initials,
        color: contactMatch.avatarColor,
      };
    }
    return {
      name: mobileNumber ? `+91 ${mobileNumber.slice(0, 5)} ${mobileNumber.slice(5)}` : `${operator} Prepaid`,
      initials: operator.slice(0, 1).toUpperCase(),
      color: '#7B1FA2',
    };
  }, [mobileNumber, contacts, operator]);

  const rechargeOrders = useMemo(() => {
    const realOrders = transactions
      .filter(
        (t) =>
          t.category === 'recharge' &&
          (t.note?.includes(mobileNumber) || t.counterpartyName.toLowerCase().includes(operator.toLowerCase()))
      )
      .slice(0, 3)
      .map((t) => {
        const d = new Date(t.timestamp);
        return {
          id: t.id,
          amount: t.amount,
          dateTimeLabel: `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()}`,
          paidDateLabel: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          isRealTx: true,
        };
      });

    if (realOrders.length > 0) return realOrders;

    return [
      {
        id: 'seed-order-1',
        amount: 1,
        dateTimeLabel: '28 May, 10:10 pm',
        paidDateLabel: '28 May',
        isRealTx: false,
      },
    ];
  }, [transactions, mobileNumber, operator]);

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

  if (step === 'verifying') {
    const previewDetected = detectSimCarrier(mobileNumber || '6379791151');
    const verifyingOp = hasExplicitParamOp && !simVerified ? initialOp : previewDetected.operator;
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col">
        <SubPageHeader title="Mobile recharge" />
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
              className="h-20 w-20 rounded-full border-[3.5px] border-[#E1E8F5] border-t-[#0B57D0]"
            />
            <Smartphone className="h-7 w-7 text-[#0B57D0] absolute" />
          </motion.div>
          <p className="mt-5 text-[17px] font-medium text-[var(--sp-text)]">
            Verifying SIM carrier...
          </p>
          <p className="mt-1.5 text-[13px] text-[var(--sp-text-muted)]">
            Checking +91 {mobileNumber} • Detecting {verifyingOp} circle &amp; plans
          </p>
        </div>
      </div>
    );
  }

  if (step === 'number') {
    const cleanInput = mobileNumber.replace(/\D/g, '');
    const livePreview = /^[6-9]\d{9}$/.test(cleanInput) ? detectSimCarrier(cleanInput) : null;

    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col">
        {/* Top Bar matching Image 3: < Mobile recharge ⋮ */}
        <header className="px-2 pt-3 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
          >
            <ChevronLeft className="h-6 w-6 stroke-[1.7]" />
          </button>
          <h1 className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Mobile recharge
          </h1>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </header>

        <div className="px-5 pt-3 pb-6 flex-1">
          {/* Enter mobile number */}
          <div>
            <label
              htmlFor="recharge-mobile-input"
              className="block text-[15.5px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] mb-2.5"
            >
              Enter mobile number
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-[54px] rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-[var(--sp-bg)] px-3.5 flex items-center gap-2.5 focus-within:border-[#0B57D0] focus-within:border-2">
                <IndianFlagIcon />
                <span className="text-[19px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] shrink-0">
                  +91
                </span>
                <input
                  id="recharge-mobile-input"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="00000 00..."
                  className="flex-1 min-w-0 bg-transparent text-[19px] font-normal tracking-wide text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleOpenContacts}
                aria-label="Pick from contacts"
                className="h-10 w-10 rounded-full flex items-center justify-center text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-black/5 shrink-0"
              >
                <User className="h-6 w-6 fill-current" />
              </button>
            </div>

            <p className="mt-1.5 text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)]">
              Ensure this is a valid mobile number
            </p>

            {livePreview && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 space-y-2.5"
              >
                <div className="flex items-center justify-between rounded-xl bg-[#F0F4F9] dark:bg-[var(--sp-surface)] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="scale-75 -mx-1.5">
                      <TelecomBadge brand={livePreview.operator} />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-[var(--sp-text)]">
                        Detected: {livePreview.operator} Prepaid
                      </p>
                      <p className="text-[11.5px] text-[var(--sp-text-muted)]">
                        {livePreview.circle} • {livePreview.networkType}
                      </p>
                    </div>
                  </div>
                  <ShieldCheck className="h-4.5 w-4.5 text-[#1E8E3E]" />
                </div>

                <button
                  type="button"
                  onClick={() => verifySimCarrier(cleanInput)}
                  className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-[14.5px] font-medium sp-press"
                >
                  Continue
                </button>
              </motion.div>
            )}
          </div>

          {/* My recharges section matching Image 3 */}
          <section aria-labelledby="my-recharges-heading" className="mt-7">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="my-recharges-heading"
                className="text-[19px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]"
              >
                My recharges
              </h2>
              <button
                type="button"
                onClick={() => setShowAllRecharges((v) => !v)}
                className="text-[14.5px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:underline"
              >
                {showAllRecharges ? 'Show less' : 'See more'}
              </button>
            </div>

            <div className="space-y-5">
              {MY_RECHARGES_LIST.map((item) => {
                const quickPlan = item.quickPlanId
                  ? RECHARGE_PLANS.find((p) => p.id === item.quickPlanId)
                  : undefined;

                return (
                  <div key={item.id} className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => verifySimCarrier(item.digits, item.operator)}
                      className="flex items-start gap-3.5 text-left min-w-0 flex-1 sp-press"
                    >
                      <div className="relative shrink-0 mt-0.5">
                        <ContactAvatar
                          initials={item.initials}
                          color={item.color}
                          size="md"
                          className="!h-11 !w-11"
                          circleClassName="!text-[19px] !font-normal"
                        />
                        <span className="absolute -bottom-0.5 -right-1">
                          <MiniOperatorBadge brand={item.operator} />
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug truncate">
                          {item.name}
                        </p>
                        <p className="text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)] leading-snug">
                          {item.displayPhone}
                        </p>
                        {item.suggested && (
                          <span className="mt-1.5 inline-block rounded-md bg-[#E8F0FE] dark:bg-[#1E3A5F] text-[#1967D2] dark:text-[#A8C7FA] px-2.5 py-0.5 text-[12px] font-medium">
                            Suggested
                          </span>
                        )}
                        {item.validTill && (
                          <p className="mt-0.5 text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                            {item.validTill}
                          </p>
                        )}
                      </div>
                    </button>

                    {quickPlan && item.quickPlanLabel && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileNumber(item.digits);
                          setOperator(item.operator);
                          setCircle('Tamil Nadu');
                          setSelectedPlan(quickPlan);
                          setStep('confirm');
                        }}
                        className="shrink-0 mt-0.5 rounded-full border border-[#747775] dark:border-[var(--sp-border)] px-4 py-1.5 text-[13.5px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-[#F0F4F9] whitespace-nowrap sp-press"
                      >
                        {item.quickPlanLabel}
                      </button>
                    )}
                  </div>
                );
              })}

              {showAllRecharges &&
                contacts.slice(0, 6).map((c) => {
                  const digits = c.phone.replace(/\D/g, '').slice(-10);
                  const carrier = detectSimCarrier(digits);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => verifySimCarrier(digits, carrier.operator)}
                      className="w-full flex items-center gap-3.5 text-left sp-press"
                    >
                      <div className="relative shrink-0">
                        <ContactAvatar
                          initials={c.initials}
                          color={c.avatarColor}
                          size="md"
                          className="!h-11 !w-11"
                          circleClassName="!text-[18px] !font-normal"
                        />
                        <span className="absolute -bottom-0.5 -right-1">
                          <MiniOperatorBadge brand={carrier.operator} />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
                          {c.name}
                        </p>
                        <p className="text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                          {c.phone}
                        </p>
                      </div>
                    </button>
                  );
                })}
            </div>
          </section>
        </div>

        {/* Overflow Menu on Number Step */}
        <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Recharge options">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/help');
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
            >
              Help &amp; feedback
            </button>
          </div>
        </BottomSheet>

        {/* Contacts Picker when on Number Step */}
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
                  onClick={() => verifySimCarrier(digits)}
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

        {/* Device Contacts Permission Prompt */}
        <BottomSheet
          open={permPromptOpen}
          onClose={() => setPermPromptOpen(false)}
          title="Contacts permission"
        >
          <div className="space-y-4 py-1 text-center">
            <div className="h-14 w-14 rounded-full bg-[#D3E3FD] text-[#0B57D0] flex items-center justify-center mx-auto">
              <Users className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[var(--sp-text)]">
                Allow Google Pay to access your contacts?
              </h3>
              <p className="text-xs text-[var(--sp-text-muted)] mt-1.5 leading-relaxed">
                Read phone numbers directly from your device contacts and verify the SIM carrier automatically.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStoredContactsPermission('denied');
                  setContactsPerm('denied');
                  setPermPromptOpen(false);
                }}
                className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
              >
                Don&apos;t allow
              </button>
              <button
                type="button"
                onClick={handleGrantContacts}
                className="flex-1 rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-semibold"
              >
                Allow
              </button>
            </div>
          </div>
        </BottomSheet>
      </div>
    );
  }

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
    <div className="min-h-dvh bg-[#FFFFFF] dark:bg-[var(--sp-bg)] flex flex-col relative overflow-hidden">
      {/* Top Bar matching uploaded GPay screenshot: < [Operator Logo] [Operator] Prepaid  ⋮ */}
      <header className="bg-[#F4F6FA] dark:bg-[var(--sp-surface)] px-2 pt-3 pb-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => (hasExplicitParamOp ? navigate(-1) : setStep('number'))}
            aria-label="Go back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
          >
            <ChevronLeft className="h-6 w-6 stroke-[1.7]" />
          </button>

          <button
            type="button"
            onClick={() => setOperatorModalOpen(true)}
            className="flex items-center gap-2 text-left min-w-0"
          >
            <div className="scale-[0.68] -mx-2 shrink-0">
              <TelecomBadge brand={operator} />
            </div>
            <h1 className="text-[19px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
              {operator} Prepaid
            </h1>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      {/* Contact / Number Switcher Strip matching screenshot */}
      <button
        type="button"
        onClick={() => setNumberModalOpen(true)}
        className="w-full bg-[var(--sp-bg)] border-b border-[#E0E2E0] dark:border-[var(--sp-border)] px-4 py-2.5 flex items-center justify-between gap-3 text-left shrink-0 hover:bg-[var(--sp-surface)]/60"
      >
        <span className="flex items-center gap-3 min-w-0">
          <ContactAvatar
            initials={activeContactInfo.initials}
            color={activeContactInfo.color}
            size="xs"
            className="!h-6.5 !w-6.5 !text-[12px] !font-normal shrink-0"
          />
          <span className="text-[15.5px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
            {activeContactInfo.name}
          </span>
          {simVerified && (
            <span className="text-[11.5px] text-[var(--sp-text-muted)] truncate hidden xs:inline">
              • {circle} ({simNetworkType})
            </span>
          )}
        </span>
        <ChevronDown className="h-4.5 w-4.5 text-[#444746] shrink-0" />
      </button>

      {/* Middle Recharge Order Chat Thread Area */}
      <div
        className="flex-1 relative overflow-y-auto px-4 pt-3 pb-[52dvh] space-y-4 bg-[var(--sp-bg)]"
        onClick={() => {
          if (sheetExpanded) setSheetExpanded(false);
        }}
      >
        {/* Subtle decorative curved background arc matching screenshot */}
        <svg
          viewBox="0 0 300 220"
          className="absolute left-0 top-1/3 w-52 h-40 opacity-[0.06] pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="140" r="110" stroke="#1F1F1F" strokeWidth="1.5" />
          <circle cx="20" cy="140" r="145" stroke="#1F1F1F" strokeWidth="1.2" />
        </svg>

        {rechargeOrders.map((order) => (
          <div key={order.id} className="space-y-3 relative z-10">
            {/* Timestamp Separator */}
            <div className="flex items-center gap-3 px-2">
              <span className="h-px flex-1 bg-[#E0E2E0]/70 dark:bg-[var(--sp-border)]" />
              <span className="text-[12.5px] text-[#444746] dark:text-[var(--sp-text-muted)] whitespace-nowrap">
                {order.dateTimeLabel}
              </span>
              <span className="h-px flex-1 bg-[#E0E2E0]/70 dark:bg-[var(--sp-border)]" />
            </div>

            {/* Right-aligned Recharge order card */}
            <div className="ml-auto w-[248px] rounded-[22px] bg-[#F2F5FA] dark:bg-[var(--sp-surface)] border border-[#E6EAF2] dark:border-[var(--sp-border)] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              <p className="text-[15.5px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
                Recharge order
              </p>
              <p className="mt-1 text-[28px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] tabular-nums leading-tight">
                ₹{order.amount}
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (order.isRealTx) {
                    navigate(`/transactions/${order.id}`);
                  } else {
                    showToast(`Paid ₹${order.amount} on ${order.paidDateLabel}`, 'default');
                  }
                }}
                className="mt-2.5 w-full flex items-center justify-between text-[13px] text-[#444746] dark:text-[var(--sp-text-muted)]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full bg-[#188038] text-white flex items-center justify-center">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <span>Paid • {order.paidDateLabel}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#444746]" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const match =
                    RECHARGE_PLANS.find((p) => p.operator === operator && p.price === order.amount) ??
                    {
                      id: `repeat-${order.amount}`,
                      operator,
                      category: 'Top-up' as const,
                      price: order.amount,
                      data: order.amount <= 10 ? 'NA' : '1.5 GB/day',
                      validity: order.amount <= 10 ? 'Existing' : '28 days',
                      calls: order.amount <= 10 ? 'Standard Talktime' : 'Unlimited',
                    };
                  handleSelectPlan(match);
                }}
                className="mt-3 w-full h-9.5 rounded-full bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF] text-[14px] font-medium hover:brightness-97 sp-press"
              >
                Repeat recharge
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Expandable Bottom Plans Sheet matching GPay screenshot */}
      <div
        className={`fixed bottom-0 inset-x-0 mx-auto w-full max-w-[430px] z-30 rounded-t-[28px] bg-[var(--sp-bg)] shadow-[0_-4px_24px_rgba(0,0,0,0.10)] border-t border-[#E8EAED] dark:border-[var(--sp-border)] flex flex-col transition-[height] duration-300 ease-out ${
          sheetExpanded ? 'h-[88dvh]' : 'h-[48dvh]'
        }`}
      >
        {/* Drag Handle */}
        <div
          role="button"
          tabIndex={0}
          aria-label={sheetExpanded ? 'Collapse plans sheet' : 'Expand plans sheet'}
          onClick={() => setSheetExpanded((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSheetExpanded((v) => !v);
            }
          }}
          onPointerDown={(e) => {
            dragStartYRef.current = e.clientY;
          }}
          onPointerUp={(e) => {
            if (dragStartYRef.current !== null) {
              const delta = e.clientY - dragStartYRef.current;
              if (delta < -24) setSheetExpanded(true);
              else if (delta > 24) setSheetExpanded(false);
            }
            dragStartYRef.current = null;
          }}
          className="pt-2.5 pb-2.5 flex justify-center cursor-grab active:cursor-grabbing touch-none shrink-0"
        >
          <span className="w-8 h-1 rounded-full bg-[#C4C7C5] dark:bg-[#5F6368]" />
        </div>

        {/* Pill Search Input matching screenshot */}
        <div className="px-4 pb-2 shrink-0">
          <div className="relative">
            <Search className="h-4.5 w-4.5 text-[#444746] dark:text-[var(--sp-text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={planQuery}
              onFocus={() => setSheetExpanded(true)}
              onChange={(e) => setPlanQuery(e.target.value)}
              placeholder="Search for a plan or enter a..."
              aria-label="Search for a plan or enter amount"
              className="w-full h-[46px] rounded-full bg-[var(--sp-bg)] border border-[#747775]/65 dark:border-[var(--sp-border)] pl-11 pr-4 text-[15px] text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
        </div>

        {/* Underline Category Tabs matching screenshot */}
        {!planQuery && (
          <div
            role="tablist"
            aria-label="Plan categories"
            className="border-b border-[#E0E2E0] dark:border-[var(--sp-border)] px-2 shrink-0"
          >
            <div className="sp-hscroll gap-1">
              {PLAN_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 px-3.5 py-2.5 text-[14.5px] font-medium relative whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#0B57D0] dark:text-[#A8C7FA]'
                        : 'text-[#444746] dark:text-[var(--sp-text-muted)] hover:text-[var(--sp-text)]'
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

        {/* Scrollable Plan Cards List */}
        <div
          onScroll={(e) => {
            if (e.currentTarget.scrollTop > 18 && !sheetExpanded) {
              setSheetExpanded(true);
            }
          }}
          className="flex-1 overflow-y-auto px-4 pt-3.5 pb-6 space-y-3.5"
        >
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
                <div className="p-4 flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className="flex-1 flex items-start gap-2.5 text-left min-w-0"
                  >
                    <span className="text-[22px] font-normal tracking-tight text-[#1F1F1F] dark:text-[var(--sp-text)] tabular-nums w-[68px] shrink-0 leading-none pt-0.5">
                      ₹{plan.price}
                    </span>

                    <div className="grid grid-cols-[62px_1fr] gap-y-1.5 gap-x-2 text-[13.5px] flex-1 min-w-0">
                      <span className="text-[#444746] dark:text-[var(--sp-text-muted)] whitespace-nowrap">
                        Data
                      </span>
                      <span className="font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                        {plan.data}
                      </span>

                      <span className="text-[#444746] dark:text-[var(--sp-text-muted)] whitespace-nowrap">
                        Validity
                      </span>
                      <span className="font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                        {plan.validity}
                      </span>

                      <span className="text-[#444746] dark:text-[var(--sp-text-muted)] whitespace-nowrap">
                        Calls
                      </span>
                      <span className="font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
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

                {/* Bottom Perks Footer Strip */}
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
                      <span className="text-[12.5px] text-[#444746] dark:text-[var(--sp-text-muted)] truncate">
                        {plan.perkSummary || plan.perks?.join(', ')}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#444746] dark:text-[var(--sp-text-muted)] shrink-0" />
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
            onClick={() => verifySimCarrier(mobileNumber)}
            className="w-full rounded-full bg-[#0B57D0] text-white py-3 text-sm font-semibold"
          >
            Verify SIM &amp; update plans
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
                setActiveTab('Unlimited 4G+5G');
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
                onClick={() => verifySimCarrier(digits)}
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
