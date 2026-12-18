import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, Landmark, MoreVertical, Search } from 'lucide-react';
import { INDIAN_BANKS_CATALOG } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BankLogo } from '../components/BankLogo';
import { BottomSheet } from '../components/BottomSheet';
import { IconBankTemple } from '../components/GpayArtwork';
import { UpiOfficialLogo } from '../components/UpiOfficialLogo';
import {
  ConfirmationScreen,
  PaymentAccountSheet,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';

const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

const SelfTransferIllustration: React.FC = () => (
  <svg
    viewBox="0 0 260 180"
    className="w-[210px] h-auto mx-auto select-none"
    fill="none"
    aria-hidden="true"
  >
    {/* Left classical bank silhouette */}
    <path d="M22 104L55 86L88 104H22Z" fill="#E8ECF2" />
    <rect x="26" y="104" width="58" height="4" fill="#DFE4EC" />
    <rect x="30" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="44" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="59" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="73" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="22" y="136" width="66" height="5" rx="1.5" fill="#DFE4EC" />

    {/* Right classical bank silhouette */}
    <path d="M172 104L205 86L238 104H172Z" fill="#E8ECF2" />
    <rect x="176" y="104" width="58" height="4" fill="#DFE4EC" />
    <rect x="180" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="194" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="209" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="223" y="108" width="7" height="28" fill="#E8ECF2" />
    <rect x="172" y="136" width="66" height="5" rx="1.5" fill="#DFE4EC" />

    {/* Ground shadow */}
    <ellipse cx="130" cy="160" rx="54" ry="5" fill="#EEF1F6" />

    {/* Floating Left Money Bag Badge */}
    <circle cx="58" cy="60" r="17" fill="#E6F4EA" />
    <path
      d="M54 53h8l-1.5 3h-5L54 53Zm-1.5 4.5c-2.5 2-3.5 4.5-3 7.5.4 2.3 2.5 3.5 5 3.5h7c2.5 0 4.6-1.2 5-3.5.5-3-.5-5.5-3-7.5h-11Z"
      fill="#2E8B57"
    />
    <text x="58" y="66.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
      ₹
    </text>

    {/* Floating Center Shopfront Badge */}
    <circle cx="129" cy="28" r="17" fill="#FCE8E6" />
    <rect x="120" y="25" width="18" height="12" rx="1.5" fill="#E53935" />
    <path d="M118 25l2.5-5h17l2.5 5h-22Z" fill="#EF5350" />
    <rect x="125.5" y="30" width="7" height="7" rx="0.8" fill="#FFCDD2" />

    {/* Floating Right Smartphone Badge */}
    <circle cx="201" cy="60" r="17" fill="#E8F0FE" />
    <rect x="193" y="49" width="16" height="22" rx="2.5" fill="#4285F4" />
    <rect x="195.5" y="52.5" width="11" height="14" rx="1" fill="#8AB4F8" />
    <circle cx="201" cy="58.5" r="2.2" fill="#FFFFFF" />

    {/* Central Person */}
    {/* Hair & Head */}
    <circle cx="130" cy="64" r="7.5" fill="#B5754A" />
    <path
      d="M122.5 63.5c0-4.8 3.4-8.2 7.5-8.2s7.5 3.4 7.5 8.2c-1-2.5-3.5-3.7-7.5-3.7s-6.5 1.2-7.5 3.7Z"
      fill="#3E2723"
    />
    <path d="M125 67.5c1.5 3.2 8.5 3.2 10 0-.8 4-9.2 4-10 0Z" fill="#3E2723" />
    {/* Arms */}
    <path d="M119 82L98 99l4 4 17-12" fill="#D4956A" />
    <path d="M141 82l21 17-4 4-17-12" fill="#D4956A" />
    {/* Yellow Shirt */}
    <path
      d="M117 79c2-4 7-5.5 13-5.5s11 1.5 13 5.5l4 13-8 2-1 18h-16l-1-18-8-2 4-13Z"
      fill="#FBC02D"
    />
    {/* Blue Pants */}
    <path d="M122 112h16l7 43h-7.5l-6.5-26-7.5 26H116l6-43Z" fill="#5C85DE" />
    {/* Shoes */}
    <path d="M116 155h8v3.5c0 1-1 1.5-2.5 1.5h-6.5c-1 0-1.5-.8-1.2-1.8l2.2-3.2Z" fill="#78909C" />
    <path d="M138 155h8l3.5 3.2c.5.9 0 1.8-1 1.8H139c-1 0-1.5-.7-1.5-1.5V155Z" fill="#78909C" />
  </svg>
);

export const BankTransferPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'self' ? 'self' : 'others';

  const { bankAccounts, transactions, simulatePayment, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'others' | 'self'>(initialTab);
  const [step, setStep] = useState<'hub' | 'details' | 'confirm' | 'result'>('hub');
  const [menuOpen, setMenuOpen] = useState(false);

  // To others inputs
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [holderName, setHolderName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  // Search for IFSC sheet
  const [ifscSheetOpen, setIfscSheetOpen] = useState(false);
  const [ifscBankSearch, setIfscBankSearch] = useState('');
  const [ifscBranchCode, setIfscBranchCode] = useState('001234');

  // Self transfer sheet
  const [selfSheetOpen, setSelfSheetOpen] = useState(false);
  const [selfFromId, setSelfFromId] = useState<string>(() => bankAccounts[0]?.id ?? '');
  const [selfToId, setSelfToId] = useState<string>(() => bankAccounts[1]?.id ?? bankAccounts[0]?.id ?? '');
  const [selfAmount, setSelfAmount] = useState('');

  // Payment confirmation
  const defaultBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];
  const [source, setSource] = useState<{ type: PaymentSourceType; bankId?: string }>({
    type: 'bank',
    bankId: defaultBank?.id,
  });
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<TransactionStatus>('success');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultTx, setResultTx] = useState<Transaction | null>(null);

  const cleanAccount = accountNumber.replace(/\D/g, '');
  const cleanIfsc = ifsc.trim().toUpperCase();
  const isFormReady = cleanAccount.length >= 9 && IFSC_REGEX.test(cleanIfsc);

  const matchedBank = useMemo(() => {
    const prefix = cleanIfsc.slice(0, 5);
    return (
      INDIAN_BANKS_CATALOG.find((b) => b.ifscPrefix === prefix) ??
      INDIAN_BANKS_CATALOG.find((b) => cleanIfsc.startsWith(b.ifscPrefix.slice(0, 4))) ??
      INDIAN_BANKS_CATALOG[0]
    );
  }, [cleanIfsc]);

  const filteredIfscBanks = useMemo(() => {
    const q = ifscBankSearch.trim().toLowerCase();
    return [...INDIAN_BANKS_CATALOG]
      .filter((b) => !q || b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q) || b.ifscPrefix.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [ifscBankSearch]);

  const recentBankTransfers = useMemo(
    () => transactions.filter((t) => t.category === 'bank_transfer').slice(0, 5),
    [transactions]
  );

  const parsedAmount = Number(amount || '0');
  const activeBank = bankAccounts.find((b) => b.id === source.bankId) ?? defaultBank;

  const switchTab = (next: 'others' | 'self') => {
    setActiveTab(next);
    setSearchParams(next === 'self' ? { tab: 'self' } : {});
  };

  const handleHubContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanAccount.length < 9 || cleanAccount.length > 18) {
      showToast('Enter a valid 9 to 18 digit bank account number', 'error');
      return;
    }
    if (!IFSC_REGEX.test(cleanIfsc)) {
      showToast('Enter a valid 11-character IFSC code (e.g. HDFC0001234)', 'error');
      return;
    }
    setIfsc(cleanIfsc);
    setStep('details');
  };

  const handleDetailsContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName.trim()) {
      showToast('Enter recipient name', 'error');
      return;
    }
    if (parsedAmount <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmPay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const masked = `••••${cleanAccount.slice(-4)}`;
      const tx = simulatePayment({
        counterpartyName: `${holderName.trim()} (${matchedBank.shortName})`,
        counterpartyUpiId: `${cleanAccount.slice(-4)}.${cleanIfsc}@ifsc.upi`,
        counterpartyInitials: holderName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase(),
        counterpartyColor: matchedBank.color,
        amount: parsedAmount,
        sourceType: 'bank',
        bankAccountId: source.bankId,
        category: 'bank_transfer',
        note: note || `Bank transfer to ${matchedBank.name} ${masked} (${cleanIfsc})`,
        outcome,
      });
      setIsProcessing(false);
      setResultTx(tx);
      setStep('result');
    }, 850);
  };

  const handleSelfTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(selfAmount || '0');
    if (amt <= 0) {
      showToast('Enter a valid transfer amount', 'error');
      return;
    }
    const toBank = bankAccounts.find((b) => b.id === selfToId);
    if (!toBank || selfFromId === selfToId) {
      showToast('Choose two different linked bank accounts', 'error');
      return;
    }
    setSelfSheetOpen(false);
    setIsProcessing(true);
    setTimeout(() => {
      const tx = simulatePayment({
        counterpartyName: `${toBank.bankName} (Self)`,
        counterpartyUpiId: `self.${toBank.shortName.toLowerCase()}@upi`,
        counterpartyInitials: toBank.shortName.slice(0, 2).toUpperCase(),
        counterpartyColor: toBank.accentColor,
        amount: amt,
        sourceType: 'bank',
        bankAccountId: selfFromId,
        category: 'bank_transfer',
        note: `Self transfer to ${toBank.bankName} ${toBank.maskedAccount}`,
        outcome: 'success',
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
        onRetry={() => setStep('hub')}
      />
    );
  }

  if (step === 'confirm') {
    return (
      <div>
        <SubPageHeader title="Confirm Bank Transfer" backTo="/bank-transfer" />
        <ConfirmationScreen
          recipientName={`${holderName.trim()} • ${matchedBank.shortName}`}
          recipientUpiId={`A/c ••••${cleanAccount.slice(-4)} • IFSC ${cleanIfsc}`}
          recipientInitials={holderName.trim().slice(0, 2).toUpperCase()}
          recipientColor={matchedBank.color}
          amount={parsedAmount}
          note={note}
          sourceLabel={`${activeBank.bankName} ${activeBank.maskedAccount}`}
          outcome={outcome}
          onOutcomeChange={setOutcome}
          onConfirm={handleConfirmPay}
          onBack={() => setStep('details')}
          isProcessing={isProcessing}
          actionLabel="Pay"
        />
      </div>
    );
  }

  if (step === 'details') {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)]">
        <header className="px-2 pt-3 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep('hub')}
            aria-label="Back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)]"
          >
            <ChevronLeft className="h-6 w-6 stroke-[1.7]" />
          </button>
          <h1 className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
            Transfer details
          </h1>
          <div className="w-10" />
        </header>

        <form onSubmit={handleDetailsContinue} className="p-5 space-y-4">
          <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-3.5 flex items-center gap-3">
            <BankLogo bank={matchedBank} size={38} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--sp-text)] truncate">{matchedBank.name}</p>
              <p className="text-xs text-[var(--sp-text-muted)] font-mono">
                A/c ••••{cleanAccount.slice(-4)} • {cleanIfsc}
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="bt-holder" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1.5">
              Account holder name
            </label>
            <input
              id="bt-holder"
              type="text"
              required
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              placeholder="Recipient full name"
              className="w-full h-12 rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-transparent px-4 text-[15px] text-[var(--sp-text)] focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bt-amt" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1.5">
                Amount (₹)
              </label>
              <input
                id="bt-amt"
                type="tel"
                inputMode="numeric"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                placeholder="e.g. 1500"
                className="w-full h-12 rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-transparent px-4 text-[15px] text-[var(--sp-text)] focus:border-[#0B57D0] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bt-note" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1.5">
                Note (Optional)
              </label>
              <input
                id="bt-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Rent / Transfer"
                className="w-full h-12 rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-transparent px-4 text-[15px] text-[var(--sp-text)] focus:border-[#0B57D0] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAccountSheetOpen(true)}
            className="w-full rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 py-3 flex items-center justify-between text-xs"
          >
            <span className="flex items-center gap-2 text-[var(--sp-text-muted)]">
              <Landmark className="h-4 w-4" /> Pay from:
              <strong className="text-[var(--sp-text)]">
                {activeBank.bankName} {activeBank.maskedAccount}
              </strong>
            </span>
            <span className="text-[#0B57D0] font-semibold inline-flex items-center gap-0.5">
              Change <ChevronDown className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#0B57D0] text-white text-[15px] font-medium sp-press"
          >
            Continue to pay
          </button>
        </form>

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

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
      <div>
        {/* Top Bar matching uploaded Images 1 & 2: < Bank transfer ⋮ */}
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
            Bank transfer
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

        {/* 2-Tab Bar matching Images 1 & 2: To others | To self */}
        <div
          role="tablist"
          aria-label="Bank transfer type"
          className="grid grid-cols-2 border-b border-[#E0E2E0] dark:border-[var(--sp-border)]"
        >
          <button
            type="button"
            role="tab"
            id="tab-to-others"
            aria-selected={activeTab === 'others'}
            onClick={() => switchTab('others')}
            className={`relative py-3 text-[14.5px] font-medium text-center transition-colors ${
              activeTab === 'others'
                ? 'text-[#303F9F] dark:text-[#A8C7FA]'
                : 'text-[#444746] dark:text-[#C4C7C5]'
            }`}
          >
            To others
            {activeTab === 'others' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] rounded-t-full bg-[#303F9F] dark:bg-[#A8C7FA]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            id="tab-to-self"
            aria-selected={activeTab === 'self'}
            onClick={() => switchTab('self')}
            className={`relative py-3 text-[14.5px] font-medium text-center transition-colors ${
              activeTab === 'self'
                ? 'text-[#303F9F] dark:text-[#A8C7FA]'
                : 'text-[#444746] dark:text-[#C4C7C5]'
            }`}
          >
            To self
            {activeTab === 'self' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-[3px] rounded-t-full bg-[#303F9F] dark:bg-[#A8C7FA]" />
            )}
          </button>
        </div>

        {/* Tab 1: To others (exact Image 2 layout) */}
        {activeTab === 'others' ? (
          <div role="tabpanel" aria-labelledby="tab-to-others" className="px-5 pt-6 pb-4 space-y-6">
            <form onSubmit={handleHubContinue} className="space-y-4">
              <h2 className="text-[21px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
                Receiver&apos;s bank details
              </h2>

              <input
                type="tel"
                inputMode="numeric"
                aria-label="Bank account number"
                maxLength={18}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="Bank account number"
                className="w-full h-[54px] rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-[var(--sp-bg)] px-4 text-[15.5px] text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] focus:border-[#0B57D0] focus:border-2 focus:outline-none"
              />

              <div className="w-full h-[54px] rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-[var(--sp-bg)] px-4 flex items-center justify-between gap-2 focus-within:border-[#0B57D0] focus-within:border-2">
                <input
                  type="text"
                  aria-label="IFSC code"
                  maxLength={11}
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="IFSC code"
                  className="flex-1 min-w-0 h-full bg-transparent text-[15.5px] uppercase text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] placeholder:normal-case focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIfscSheetOpen(true)}
                  className="text-[14.5px] font-medium text-[#303F9F] dark:text-[#A8C7FA] shrink-0 whitespace-nowrap hover:underline"
                >
                  Search for IFSC
                </button>
              </div>

              <button
                type="submit"
                aria-disabled={!isFormReady}
                className={`w-full h-[46px] rounded-full text-[15px] font-medium transition-colors ${
                  isFormReady
                    ? 'bg-[#0B57D0] text-white sp-press'
                    : 'bg-[#E3E5E8] text-[#8E918F] dark:bg-[var(--sp-surface-2)] dark:text-[#747775]'
                }`}
              >
                Continue
              </button>

              <p className="text-[12.5px] text-[#444746] dark:text-[var(--sp-text-muted)] text-center leading-[1.45] px-2 pt-0.5">
                This information will be securely saved as per Google Pay Terms of Service and Privacy Policy
              </p>
            </form>

            <section aria-labelledby="recent-transfers-heading" className="pt-2">
              <h2
                id="recent-transfers-heading"
                className="text-[21px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] mb-4"
              >
                Recent transfers
              </h2>

              {recentBankTransfers.length === 0 ? (
                <div className="flex items-center gap-4">
                  <div className="h-13 w-13 rounded-full border border-dashed border-[#BDC1C6] bg-[#F1F5FE] dark:bg-[var(--sp-surface)] flex items-center justify-center shrink-0">
                    <IconBankTemple className="h-5.5 w-5.5 text-[#9AB4E8]" />
                  </div>
                  <p className="text-[14.5px] text-[#1F1F1F] dark:text-[var(--sp-text)] leading-[1.4]">
                    Recent bank transfers will show up here for you to easily repeat them
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBankTransfers.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => navigate(`/transactions/${tx.id}`)}
                      className="w-full flex items-center justify-between gap-3 py-2 text-left rounded-xl hover:bg-[var(--sp-surface)] px-1"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="h-10 w-10 rounded-full text-white flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ backgroundColor: tx.counterpartyColor }}
                        >
                          {tx.counterpartyInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-medium text-[var(--sp-text)] truncate">
                            {tx.counterpartyName}
                          </p>
                          <p className="text-xs text-[var(--sp-text-muted)] truncate">
                            {tx.note || tx.counterpartyUpiId}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-[var(--sp-text)] tabular-nums">
                        ₹{tx.amount}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* Tab 2: To self (exact Image 1 layout) */
          <div role="tabpanel" aria-labelledby="tab-to-self" className="px-5 pt-6 pb-4">
            <h2 className="text-[21px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
              Self transfer
            </h2>
            <p className="mt-2.5 text-[14.5px] text-[#444746] dark:text-[var(--sp-text-muted)] leading-[1.42]">
              Manage your money better by adding another account to make self transfers
            </p>

            {/* Linked Bank Accounts */}
            <div className="mt-6 space-y-5">
              {bankAccounts.map((bank) => {
                const last4 = bank.maskedAccount.replace(/[^0-9]/g, '').slice(-4) || '9001';
                return (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => {
                      if (bankAccounts.length < 2) {
                        showToast('Add another bank account to make self transfers', 'default');
                      } else {
                        setSelfFromId(bank.id);
                        const other = bankAccounts.find((b) => b.id !== bank.id);
                        if (other) setSelfToId(other.id);
                        setSelfSheetOpen(true);
                      }
                    }}
                    className="w-full flex items-center gap-4 text-left sp-press"
                  >
                    <BankLogo
                      bank={bank}
                      variant="card-chip"
                      className="w-[74px] h-[48px] !rounded-md"
                    />
                    <div className="min-w-0">
                      <p className="text-[16px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                        {bank.bankName}
                        <br />
                        ••••{last4}
                      </p>
                      <p className="text-[13.5px] text-[#444746] dark:text-[var(--sp-text-muted)] mt-0.5">
                        {bank.accountType} account
                      </p>
                    </div>
                  </button>
                );
              })}

              {/* Add bank account row */}
              <button
                type="button"
                onClick={() => navigate('/banks/add')}
                className="w-full flex items-center gap-4 text-left sp-press pt-1"
              >
                <div className="w-[74px] h-[48px] rounded-md border-[1.25px] border-dashed border-[#4A4485]/65 bg-white dark:bg-[var(--sp-surface)] flex items-center justify-center shrink-0 text-[#3B387A] dark:text-[#A8C7FA]">
                  <IconBankTemple className="h-5 w-5" />
                </div>
                <span className="text-[15.5px] font-medium text-[#303F9F] dark:text-[#A8C7FA]">
                  Add bank account
                </span>
              </button>
            </div>

            <div className="mt-10 pt-2">
              <SelfTransferIllustration />
            </div>
          </div>
        )}
      </div>

      {/* Bottom POWERED BY UPI Footer (shown on To others matching Image 2) */}
      {activeTab === 'others' && (
        <footer className="py-5 pb-safe flex flex-col items-center justify-center leading-none">
          <span className="text-[7.5px] font-semibold tracking-wider text-[var(--sp-text-muted)] uppercase mb-0.5">
            POWERED BY
          </span>
          <UpiOfficialLogo className="w-[56px] h-auto" />
        </footer>
      )}

      {/* Search for IFSC Sheet */}
      <BottomSheet
        open={ifscSheetOpen}
        onClose={() => {
          setIfscSheetOpen(false);
          setIfscBankSearch('');
        }}
        title="Search for IFSC"
        subtitle="Select bank to fill its IFSC prefix"
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={ifscBankSearch}
              onChange={(e) => setIfscBankSearch(e.target.value)}
              placeholder="Search bank name or IFSC prefix"
              aria-label="Search bank name or IFSC prefix"
              className="w-full h-10 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] pl-10 pr-4 text-sm text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs px-1">
            <span className="text-[var(--sp-text-muted)]">Branch code (last 6 chars):</span>
            <input
              type="text"
              maxLength={6}
              value={ifscBranchCode}
              onChange={(e) => setIfscBranchCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              aria-label="Branch code"
              className="w-24 h-8 rounded-lg border border-[var(--sp-border)] bg-[var(--sp-surface)] px-2 text-center font-mono text-xs text-[var(--sp-text)]"
            />
          </div>

          <div className="space-y-1.5 max-h-[50dvh] overflow-y-auto">
            {filteredIfscBanks.map((bank) => {
              const code = `${bank.ifscPrefix}${(ifscBranchCode || '001234').padStart(6, '0')}`;
              return (
                <button
                  key={bank.name}
                  type="button"
                  onClick={() => {
                    setIfsc(code);
                    setIfscSheetOpen(false);
                    setIfscBankSearch('');
                  }}
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[var(--sp-surface-2)] text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BankLogo bank={bank} size={34} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--sp-text)] truncate">{bank.name}</p>
                      <p className="text-xs font-mono text-[var(--sp-text-muted)]">{code}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#0B57D0] shrink-0">Use</span>
                </button>
              );
            })}
          </div>
        </div>
      </BottomSheet>

      {/* Self Transfer Modal Sheet (when 2+ accounts exist) */}
      <BottomSheet
        open={selfSheetOpen}
        onClose={() => setSelfSheetOpen(false)}
        title="Self transfer"
        subtitle="Move money between your linked bank accounts"
      >
        <form onSubmit={handleSelfTransferSubmit} className="space-y-4">
          <div className="space-y-2.5">
            <div>
              <label htmlFor="self-from" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                From account
              </label>
              <select
                id="self-from"
                value={selfFromId}
                onChange={(e) => setSelfFromId(e.target.value)}
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 text-sm text-[var(--sp-text)]"
              >
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} {b.maskedAccount}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="self-to" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                To account
              </label>
              <select
                id="self-to"
                value={selfToId}
                onChange={(e) => setSelfToId(e.target.value)}
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 text-sm text-[var(--sp-text)]"
              >
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} {b.maskedAccount}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="self-amt" className="block text-xs font-medium text-[var(--sp-text-muted)] mb-1">
                Amount (₹)
              </label>
              <input
                id="self-amt"
                type="tel"
                inputMode="numeric"
                required
                value={selfAmount}
                onChange={(e) => setSelfAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                placeholder="e.g. 5000"
                className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-base font-medium text-[var(--sp-text)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-sm font-medium sp-press"
          >
            {isProcessing ? 'Transferring...' : 'Transfer now'}
          </button>
        </form>
      </BottomSheet>

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Bank transfer options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/banks');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Manage bank accounts
          </button>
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
    </div>
  );
};
