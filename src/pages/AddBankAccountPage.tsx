import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Smartphone } from 'lucide-react';
import { BankCatalogEntry, INDIAN_BANKS_CATALOG } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { BankDirectoryPicker } from '../components/BankDirectoryPicker';
import { BankLogo } from '../components/BankLogo';

export const AddBankAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, bankAccounts, addDemoBankAccount } = useApp();

  const [selectedCatalogBank, setSelectedCatalogBank] = useState<BankCatalogEntry | null>(null);
  const [step, setStep] = useState<'list' | 'finding' | 'found'>('list');
  const [discoveredLast4, setDiscoveredLast4] = useState('4821');

  const popularBanks = useMemo(
    () =>
      INDIAN_BANKS_CATALOG.filter((b) => typeof b.bankFeaturedOrder === 'number').sort(
        (a, b) => (a.bankFeaturedOrder ?? 99) - (b.bankFeaturedOrder ?? 99)
      ),
    []
  );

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
    navigate('/banks', { replace: true });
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
              <BankLogo bank={selectedCatalogBank} size={44} />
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
    <BankDirectoryPicker
      titleLine1="Select your bank"
      searchPlaceholder="Search banks"
      featuredBanks={popularBanks}
      allBanks={INDIAN_BANKS_CATALOG}
      footerMode="upi"
      menuTitle="Bank options"
      menuFaqLabel="Bank linking FAQs"
      onSelectBank={handleSelectBank}
      onBack={() => navigate(-1)}
      onOpenHelp={() => navigate('/help')}
    />
  );
};
