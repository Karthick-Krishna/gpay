import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  MoreVertical,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { BankCatalogEntry, INDIAN_BANKS_CATALOG } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { BottomSheet } from '../components/BottomSheet';

const BankLogoMark: React.FC<{ bank: BankCatalogEntry; size?: 'sm' | 'md' }> = ({
  bank,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  if (bank.shortName === 'HSBC') {
    return (
      <div className={`${dim} rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 p-1.5`}>
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            fill="#DB0011"
            d="m24 12.007-5.996 5.997V5.996L24 12.007zm-5.996-6.01H6.01l5.996 6.01 5.997-6.01zM0 12.006l6.01 5.997V5.996L0 12.007zm6.01 5.997h11.994l-5.997-5.997-5.996 5.997z"
          />
        </svg>
      </div>
    );
  }
  if (bank.shortName === 'IOB') {
    return (
      <div className={`${dim} rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 p-1.5`}>
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none" aria-hidden="true">
          <path d="M11 8L16 13L11 18L6 13L11 8Z" stroke="#0089D0" strokeWidth="2.2" />
          <path d="M21 8L26 13L21 18L16 13L21 8Z" stroke="#0089D0" strokeWidth="2.2" />
          <path d="M11 16L16 21L11 26L6 21L11 16Z" stroke="#0089D0" strokeWidth="2.2" />
          <path d="M21 16L26 21L21 26L16 21L21 16Z" stroke="#0089D0" strokeWidth="2.2" />
        </svg>
      </div>
    );
  }
  if (bank.shortName === 'SBI') {
    return (
      <div className={`${dim} rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 p-1.5`}>
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#00A9E0" />
          <circle cx="12" cy="10.5" r="2.6" fill="#FFFFFF" />
          <rect x="11" y="12" width="2" height="7.5" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }
  if (bank.shortName === 'HDFC') {
    return (
      <div className={`${dim} rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 p-2`}>
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" fill="#ED1C24" />
          <rect x="6" y="6" width="12" height="12" fill="#FFFFFF" />
          <rect x="9" y="9" width="6" height="6" fill="#004C8F" />
          <rect x="10.8" y="2" width="2.4" height="4" fill="#FFFFFF" />
          <rect x="10.8" y="18" width="2.4" height="4" fill="#FFFFFF" />
          <rect x="2" y="10.8" width="4" height="2.4" fill="#FFFFFF" />
          <rect x="18" y="10.8" width="4" height="2.4" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }
  if (bank.shortName === 'Axis') {
    return (
      <div className={`${dim} rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 p-2`}>
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path d="M12 3L3 20h5.2L12 12.2 15.8 20H21L12 3Z" fill="#97144D" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`${dim} rounded-full text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs`}
      style={{ backgroundColor: bank.color }}
    >
      {bank.shortName.slice(0, 4)}
    </div>
  );
};

export const AddBankAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, bankAccounts, addDemoBankAccount } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCatalogBank, setSelectedCatalogBank] = useState<BankCatalogEntry | null>(null);
  const [step, setStep] = useState<'list' | 'finding' | 'found'>('list');
  const [discoveredLast4, setDiscoveredLast4] = useState('4821');
  const [menuOpen, setMenuOpen] = useState(false);

  const popularBanks = useMemo(
    () => INDIAN_BANKS_CATALOG.filter((b) => b.popular),
    []
  );

  const filteredBanks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...INDIAN_BANKS_CATALOG].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return list;
    return list.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelectBank = (bank: BankCatalogEntry) => {
    setSelectedCatalogBank(bank);
    setDiscoveredLast4(String(Math.floor(1000 + Math.random() * 8999)));
    setStep('finding');
    setTimeout(() => {
      setStep('found');
    }, 1150);
  };

  const handleConfirmLink = () => {
    if (!selectedCatalogBank) return;
    addDemoBankAccount({
      bankName: selectedCatalogBank.name,
      shortName: selectedCatalogBank.shortName,
      ifscPrefix: selectedCatalogBank.ifscPrefix,
      accentColor: selectedCatalogBank.color,
      branch: 'Race Course Road, Coimbatore',
      last4: discoveredLast4,
    });
    navigate('/banks');
  };

  if (step === 'finding' && selectedCatalogBank) {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col">
        <header className="px-2 pt-3 pb-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep('list')}
            aria-label="Back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)]"
          >
            <ArrowLeft className="h-5.5 w-5.5" />
          </button>
          <h1 className="text-[20px] font-normal text-[var(--sp-text)]">
            {selectedCatalogBank.name}
          </h1>
        </header>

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
            Finding bank account...
          </p>
          <p className="mt-1.5 text-[13px] text-[var(--sp-text-muted)]">
            Verifying {profile.phone} with {selectedCatalogBank.name}
          </p>
        </div>
      </div>
    );
  }

  if (step === 'found' && selectedCatalogBank) {
    const alreadyLinked = bankAccounts.some(
      (b) => b.bankName.toLowerCase() === selectedCatalogBank.name.toLowerCase()
    );
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
        <div>
          <header className="px-2 pt-3 pb-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep('list')}
              aria-label="Back"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)]"
            >
              <ArrowLeft className="h-5.5 w-5.5" />
            </button>
            <h1 className="text-[20px] font-normal text-[var(--sp-text)]">
              Account found
            </h1>
          </header>

          <div className="px-5 pt-4 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#137333] dark:text-[#81C995]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Linked to {profile.phone}</span>
            </div>

            <div className="rounded-2xl border border-[#0B57D0]/30 bg-[#F0F4F9] dark:bg-[var(--sp-surface)] p-4 flex items-center gap-4">
              <BankLogoMark bank={selectedCatalogBank} />
              <div className="min-w-0">
                <p className="text-[16px] font-medium text-[var(--sp-text)]">
                  {selectedCatalogBank.name} ••••{discoveredLast4}
                </p>
                <p className="text-[13px] text-[var(--sp-text-muted)] mt-0.5">
                  Savings account • Race Course Road, Coimbatore
                </p>
                {alreadyLinked && (
                  <p className="text-[11.5px] text-[#0B57D0] mt-1 font-medium">
                    Another account from this bank is already linked
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-2.5 border-t border-[var(--sp-border)]/70">
          <button
            type="button"
            onClick={handleConfirmLink}
            className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-[14px] font-medium sp-press"
          >
            Continue &amp; link account
          </button>
          <button
            type="button"
            onClick={() => setStep('list')}
            className="w-full h-10 rounded-full text-[13.5px] font-medium text-[#0B57D0]"
          >
            Choose a different bank
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] pb-6">
      {/* Top Bar matching Google Pay "Select your bank" */}
      <header className="sticky top-0 z-30 bg-[var(--sp-bg)] px-2 pt-3 pb-2 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5"
            >
              <ArrowLeft className="h-5.5 w-5.5" />
            </button>
            <h1 className="text-[21px] font-normal text-[var(--sp-text)]">
              Select your bank
            </h1>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => navigate('/help')}
              aria-label="Help"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More options"
              className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Outlined Pill Search Banks */}
        <div className="px-2">
          <div className="relative">
            <Search className="h-4.5 w-4.5 text-[var(--sp-text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search banks"
              aria-label="Search banks"
              className="w-full h-11.5 rounded-full border border-[#747775]/55 dark:border-[var(--sp-border)] bg-[var(--sp-bg)] pl-11 pr-9 text-[15px] text-[var(--sp-text)] placeholder:text-[#5F6368] focus:outline-none focus:border-[#0B57D0]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--sp-text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="px-4 pt-3 space-y-6">
        {/* Popular Banks 2x3 Grid matching Google Pay */}
        {!query.trim() && (
          <section aria-labelledby="popular-banks-heading">
            <h2
              id="popular-banks-heading"
              className="text-[15px] font-medium text-[var(--sp-text)] mb-3"
            >
              Popular banks
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {popularBanks.map((bank) => (
                <button
                  key={bank.name}
                  type="button"
                  onClick={() => handleSelectBank(bank)}
                  className="rounded-2xl border border-[#E0E2E0] dark:border-[var(--sp-border)] bg-[#F8FAFD] dark:bg-[var(--sp-surface)] p-3 flex flex-col items-center text-center gap-2 hover:bg-[#EFF4FB] sp-press"
                >
                  <BankLogoMark bank={bank} />
                  <span className="text-[12.5px] font-medium text-[var(--sp-text)] leading-tight line-clamp-2">
                    {bank.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* All Banks Alphabetical List matching Google Pay */}
        <section aria-labelledby="all-banks-heading">
          <h2
            id="all-banks-heading"
            className="text-[15px] font-medium text-[var(--sp-text)] mb-2"
          >
            All banks
          </h2>
          {filteredBanks.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--sp-text-muted)]">
              No banks found matching “{query}”
            </p>
          ) : (
            <div className="divide-y divide-[var(--sp-border)]/45">
              {filteredBanks.map((bank) => (
                <button
                  key={bank.name}
                  type="button"
                  onClick={() => handleSelectBank(bank)}
                  className="w-full py-3.5 px-1 flex items-center gap-3.5 text-left hover:bg-[var(--sp-surface)] rounded-xl transition-colors"
                >
                  <BankLogoMark bank={bank} size="sm" />
                  <span className="text-[15.5px] font-normal text-[var(--sp-text)]">
                    {bank.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Bank options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Bank linking FAQs
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
