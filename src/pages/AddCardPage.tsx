import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BankCatalogEntry, INDIAN_BANKS_CATALOG } from '../data/mockData';
import { LinkedCard } from '../types';
import { BankDirectoryPicker } from '../components/BankDirectoryPicker';
import { BankLogo } from '../components/BankLogo';
import { BottomSheet } from '../components/BottomSheet';

export const AddCardPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRupayMode = searchParams.get('mode') === 'rupay';
  const { profile, addLinkedCard } = useApp();

  const rupayBanks = useMemo(
    () => INDIAN_BANKS_CATALOG.filter((b) => b.rupaySupported),
    []
  );

  const featuredRupayBanks = useMemo(
    () =>
      INDIAN_BANKS_CATALOG.filter((b) => typeof b.rupayFeaturedOrder === 'number').sort(
        (a, b) => (a.rupayFeaturedOrder ?? 99) - (b.rupayFeaturedOrder ?? 99)
      ),
    []
  );

  const [step, setStep] = useState<'select-bank' | 'form' | 'verifying' | 'done'>(
    isRupayMode ? 'select-bank' : 'form'
  );
  const [selectedBank, setSelectedBank] = useState<BankCatalogEntry>(
    () => featuredRupayBanks[0] ?? INDIAN_BANKS_CATALOG[0]
  );
  const [bankSheetOpen, setBankSheetOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');

  const [network, setNetwork] = useState<LinkedCard['network']>('RuPay');
  const [cardType, setCardType] = useState<LinkedCard['cardType']>('Credit');
  const [cardDigits, setCardDigits] = useState('');
  const [expiry, setExpiry] = useState('');
  const [holderName, setHolderName] = useState(profile.name || 'Karthick');
  const [billingPincode, setBillingPincode] = useState('641018');
  const [errorMsg, setErrorMsg] = useState('');

  const cleanDigits = cardDigits.replace(/\D/g, '');

  const formattedCardPreview = useMemo(() => {
    if (!cleanDigits) {
      return network === 'RuPay' ? '•••• •••• ••XX XXXX' : '•••• •••• •••• ••••';
    }
    const last4 = cleanDigits.slice(-4).padStart(4, 'X');
    return `•••• •••• •••• ${last4}`;
  }, [cleanDigits, network]);

  const sheetBanks = useMemo(() => {
    const base = isRupayMode ? rupayBanks : INDIAN_BANKS_CATALOG;
    const q = bankSearch.trim().toLowerCase();
    return [...base]
      .filter((b) => !q || b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [bankSearch, isRupayMode, rupayBanks]);

  const handleCardDigitsChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    setCardDigits(digits);
    if (errorMsg) setErrorMsg('');
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minDigits = network === 'RuPay' ? 6 : 16;
    if (cleanDigits.length < minDigits) {
      setErrorMsg(
        network === 'RuPay'
          ? 'Enter at least the last 6 digits (or full 16 digits) of your RuPay card.'
          : 'Enter a valid 16-digit card number.'
      );
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setErrorMsg('Enter a valid expiry date in MM/YY format.');
      return;
    }
    if (holderName.trim().length < 2) {
      setErrorMsg('Enter cardholder name.');
      return;
    }
    if (!/^\d{6}$/.test(billingPincode.trim())) {
      setErrorMsg('Enter a valid 6-digit billing pincode.');
      return;
    }

    setErrorMsg('');
    setStep('verifying');
    setTimeout(() => {
      addLinkedCard({
        bankName: selectedBank.name,
        shortName: selectedBank.shortName,
        network,
        cardType,
        last4: cleanDigits.slice(-4),
        expiry,
        holderName: holderName.trim(),
        accentColor: selectedBank.color,
        upiLinked: network === 'RuPay' && cardType === 'Credit',
      });
      setStep('done');
    }, 1050);
  };

  if (step === 'select-bank') {
    return (
      <BankDirectoryPicker
        titleLine1="Select bank to add"
        titleLine2="RuPay card"
        searchPlaceholder="Search credit cards"
        featuredBanks={featuredRupayBanks}
        allBanks={rupayBanks}
        rowSuffix="RuPay credit card"
        footerMode="rupay-upi"
        menuTitle="RuPay card options"
        menuFaqLabel="RuPay credit card on UPI FAQs"
        onSelectBank={(bank) => {
          setSelectedBank(bank);
          setNetwork('RuPay');
          setCardType('Credit');
          setStep('form');
        }}
        onBack={() => navigate(-1)}
        onOpenHelp={() => navigate('/help')}
      />
    );
  }

  if (step === 'verifying') {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col">
        <header className="px-2 pt-3 pb-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep('form')}
            aria-label="Back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)]"
          >
            <ArrowLeft className="h-5.5 w-5.5" />
          </button>
          <h1 className="text-[20px] font-normal text-[var(--sp-text)]">
            Verifying card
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
            <CreditCard className="h-7 w-7 text-[#0B57D0] absolute" />
          </motion.div>
          <p className="mt-5 text-[17px] font-medium text-[var(--sp-text)]">
            Contacting {selectedBank.name}...
          </p>
          <p className="mt-1.5 text-[13px] text-[var(--sp-text-muted)]">
            Linking {network} {cardType} card ••••{cleanDigits.slice(-4)} to UPI
          </p>
        </div>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between p-6 text-center">
        <div />
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="space-y-4"
        >
          <div className="h-16 w-16 rounded-full bg-[#E6F4EA] text-[#1D7A36] flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-[22px] font-medium text-[var(--sp-text)]">
            {network} {cardType} card added
          </h1>
          <p className="text-sm text-[var(--sp-text-muted)]">
            {selectedBank.name} ••••{cleanDigits.slice(-4)} (Exp {expiry}) is now ready for payments.
          </p>
        </motion.div>

        <button
          type="button"
          onClick={() => navigate('/banks', { replace: true })}
          className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-[14px] font-medium"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
      <div>
        <header className="px-2 pt-3 pb-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (isRupayMode ? setStep('select-bank') : navigate(-1))}
            aria-label="Go back"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-black/5"
          >
            <ArrowLeft className="h-5.5 w-5.5" />
          </button>
          <h1 className="text-[21px] font-normal text-[var(--sp-text)]">
            {isRupayMode ? 'Add RuPay credit card' : 'Add credit or debit card'}
          </h1>
        </header>

        <div className="px-4 pt-2 pb-6 space-y-5">
          {/* Google Pay Virtual Card Preview */}
          <div
            className="rounded-2xl p-4 text-white shadow-sm flex flex-col justify-between h-36"
            style={{
              background: `linear-gradient(135deg, ${selectedBank.color} 0%, #1C234A 100%)`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <BankLogo bank={selectedBank} size={28} />
                <span className="text-[14px] font-semibold tracking-wide truncate">
                  {selectedBank.name}
                </span>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                {network} {cardType}
              </span>
            </div>

            <div>
              <p className="font-mono text-[18px] tracking-widest">
                {formattedCardPreview}
              </p>
              <div className="mt-2 flex items-center justify-between text-[12px] text-white/85">
                <span className="uppercase tracking-wide">{holderName || 'CARDHOLDER'}</span>
                <span>{expiry || 'MM/YY'}</span>
              </div>
            </div>
          </div>

          <form id="add-card-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Issuer Bank Picker with original bank logo */}
            <div>
              <span className="block text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5">
                Issuing bank
              </span>
              <button
                type="button"
                onClick={() => setBankSheetOpen(true)}
                className="w-full h-12 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-[var(--sp-bg)] px-3 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <BankLogo bank={selectedBank} size={30} />
                  <span className="text-[15px] text-[var(--sp-text)] truncate">
                    {selectedBank.name}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
              </button>
            </div>

            {/* Network & Type Pills */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5">
                  Network
                </p>
                <div className="flex gap-1.5">
                  {(['RuPay', 'Visa', 'Mastercard'] as const).map((net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setNetwork(net)}
                      className={`flex-1 py-2 rounded-xl text-[12px] font-medium border ${
                        network === net
                          ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                          : 'border-[var(--sp-border)] text-[var(--sp-text)]'
                      }`}
                    >
                      {net}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5">
                  Card type
                </p>
                <div className="flex gap-1.5">
                  {(['Credit', 'Debit'] as const).map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      onClick={() => setCardType(ct)}
                      className={`flex-1 py-2 rounded-xl text-[12px] font-medium border ${
                        cardType === ct
                          ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                          : 'border-[var(--sp-border)] text-[var(--sp-text)]'
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Card Number / Last 6 digits */}
            <div>
              <label
                htmlFor="card-digits"
                className="block text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5"
              >
                {network === 'RuPay' ? 'Last 6 digits (or 16-digit card number)' : 'Card number'}
              </label>
              <input
                id="card-digits"
                type="tel"
                inputMode="numeric"
                required
                maxLength={16}
                value={cardDigits}
                onChange={(e) => handleCardDigitsChange(e.target.value)}
                placeholder={network === 'RuPay' ? 'Enter last 6 or 16 digits' : '16-digit card number'}
                className="w-full h-11.5 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] tracking-wider text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0]"
              />
            </div>

            {/* Expiry + Pincode */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="card-expiry"
                  className="block text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5"
                >
                  Expiry (MM/YY)
                </label>
                <input
                  id="card-expiry"
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={5}
                  value={expiry}
                  onChange={(e) => handleExpiryChange(e.target.value)}
                  placeholder="MM/YY"
                  className="w-full h-11.5 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0]"
                />
              </div>
              <div>
                <label
                  htmlFor="card-pin"
                  className="block text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5"
                >
                  Billing pincode
                </label>
                <input
                  id="card-pin"
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={billingPincode}
                  onChange={(e) => setBillingPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="641018"
                  className="w-full h-11.5 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0]"
                />
              </div>
            </div>

            {/* Cardholder Name */}
            <div>
              <label
                htmlFor="card-holder"
                className="block text-[12.5px] font-medium text-[var(--sp-text-muted)] mb-1.5"
              >
                Cardholder name
              </label>
              <input
                id="card-holder"
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Name printed on card"
                className="w-full h-11.5 rounded-xl border border-[#747775]/55 dark:border-[var(--sp-border)] bg-transparent px-3.5 text-[15px] text-[var(--sp-text)] focus:outline-none focus:border-[#0B57D0]"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-[#FCE8E6] text-[#C5221F] px-3.5 py-2.5 text-[13px] font-medium">
                {errorMsg}
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="px-4 py-4 border-t border-[var(--sp-border)]/70 bg-[var(--sp-bg)] space-y-2.5">
        <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-[var(--sp-text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1D7A36]" />
          <span>Demo card storage — do not enter real CVV or bank passwords</span>
        </div>
        <button
          type="submit"
          form="add-card-form"
          className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-[14px] font-medium sp-press"
        >
          Save &amp; verify card
        </button>
      </div>

      <BottomSheet
        open={bankSheetOpen}
        onClose={() => {
          setBankSheetOpen(false);
          setBankSearch('');
        }}
        title="Select issuing bank"
      >
        <div className="space-y-3">
          <input
            type="search"
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            placeholder="Search banks"
            aria-label="Search banks"
            className="w-full h-10 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-4 text-sm text-[var(--sp-text)] focus:outline-none focus:border-[var(--sp-primary)]"
          />
          <div className="space-y-1.5 max-h-[55dvh] overflow-y-auto">
            {sheetBanks.map((bank) => (
              <button
                key={bank.name}
                type="button"
                onClick={() => {
                  setSelectedBank(bank);
                  setBankSheetOpen(false);
                  setBankSearch('');
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--sp-surface-2)] text-left"
              >
                <BankLogo bank={bank} size={34} />
                <span className="text-sm font-medium text-[var(--sp-text)]">{bank.name}</span>
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
