import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  AtSign,
  Building2,
  CheckCircle2,
  ChevronLeft,
  MoreVertical,
  Smartphone,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Contact, PaymentSourceType, Transaction, TransactionStatus } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { BottomSheet } from '../components/BottomSheet';
import {
  ConfirmationScreen,
  PaymentAmountScreen,
  PaymentResultScreen,
} from '../components/PaymentFlowScreens';
import {
  buildContactFromDevice,
  ContactsPermissionState,
  getStoredContactsPermission,
  isNativeContactPickerSupported,
  lookupPhoneUpiStatus,
  parseVcfContacts,
  pickNativeDeviceContacts,
  setStoredContactsPermission,
  UpiLookupResult,
} from '../utils/deviceContacts';

const InlineUpiWordmark: React.FC = () => (
  <span className="inline-flex items-center gap-0.5 align-middle select-none">
    <span className="text-[14.5px] font-extrabold italic tracking-tight text-[#444746] dark:text-[#C4C7C5]">
      UPI
    </span>
    <svg viewBox="0 0 14 14" className="w-3 h-3" fill="none" aria-hidden="true">
      <path d="M1.5 1.5L7.5 7L1.5 12.5L4 7L1.5 1.5Z" fill="#5F6368" />
      <path d="M5.5 1.5L11.5 7L5.5 12.5L8 7L5.5 1.5Z" fill="#3C4043" />
    </svg>
  </span>
);

const RecentContactAvatar: React.FC<{ contact: Contact }> = ({ contact }) => {
  if (contact.subtitle?.toLowerCase().includes('vi')) {
    return (
      <div className="h-11 w-11 rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shrink-0 overflow-hidden">
        <svg viewBox="0 0 44 44" className="w-full h-full" aria-label="Vi SSCELLCOM">
          <rect x="12" y="8" width="20" height="19" rx="3.5" fill="#E60000" />
          <path
            d="M16.2 12.8L19.4 22.2h2.2l3.2-9.4h-2.5l-1.8 6.1-1.8-6.1h-2.5Z"
            fill="#FFFFFF"
          />
          <rect x="25.9" y="16.2" width="2.2" height="6" rx="0.6" fill="#FFFFFF" />
          <circle cx="27" cy="13.5" r="1.4" fill="#FFD500" />
          <text
            x="22"
            y="34.5"
            textAnchor="middle"
            fill="#444746"
            fontSize="5.4"
            fontWeight="600"
            fontFamily="Google Sans, Roboto, sans-serif"
          >
            SSCELLCOM
          </text>
        </svg>
      </div>
    );
  }
  return (
    <ContactAvatar
      initials={contact.initials}
      color={contact.avatarColor}
      size="md"
      className="!h-11 !w-11"
      circleClassName="!text-[18px] !font-normal"
    />
  );
};

export const PayAnyonePage: React.FC = () => {
  const navigate = useNavigate();
  const { recipientId } = useParams();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialMode = searchParams.get('mode');

  const { profile, contacts, merchants, bankAccounts, upiIds, upiNumbers, upiLite, simulatePayment, importContacts, showToast } = useApp();
  const vcfInputRef = useRef<HTMLInputElement>(null);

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

  const [contactsPerm, setContactsPerm] = useState<ContactsPermissionState>(() =>
    getStoredContactsPermission()
  );
  const [permPromptOpen, setPermPromptOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [numericMode, setNumericMode] = useState(false);
  const [splitSheetOpen, setSplitSheetOpen] = useState(false);
  const [splitTitle, setSplitTitle] = useState('');
  const [splitAmount, setSplitAmount] = useState('');
  const [splitMembers, setSplitMembers] = useState<string[]>([]);

  const [step, setStep] = useState<
    'pick' | 'verifying' | 'not_linked' | 'recipient' | 'amount' | 'confirm' | 'result'
  >(preselectedContact ? 'amount' : 'pick');

  const [verifyingTarget, setVerifyingTarget] = useState<string>('');
  const [lookupResult, setLookupResult] = useState<UpiLookupResult | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<Contact | null>(preselectedContact);
  const [query, setQuery] = useState(initialQuery);
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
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
    const qDigits = q.replace(/\D/g, '');
    return activeContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (qDigits.length >= 3 && c.phone.replace(/\D/g, '').includes(qDigits)) ||
        c.upiId.toLowerCase().includes(q)
    );
  }, [activeContacts, query]);

  const recentContacts = useMemo(
    () => activeContacts.filter((c) => c.isRecent).slice(0, 1),
    [activeContacts]
  );

  const listContacts = useMemo(() => {
    const recentIds = new Set(query.trim() ? [] : recentContacts.map((r) => r.id));
    return filteredContacts.filter((c) => !recentIds.has(c.id));
  }, [filteredContacts, query, recentContacts]);

  const isCustomPayable = useMemo(() => {
    const q = query.trim();
    const digitsOnly = q.replace(/\D/g, '').slice(-10);
    const isPhone = /^(\+91)?[\s-]?[6-9]\d{9}$/.test(q.replace(/\s+/g, '')) || (/^[6-9]\d{9}$/.test(digitsOnly) && q.replace(/[\s+\-()]/g, '').length <= 12);
    const isUpi = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(q);
    return { valid: isPhone || isUpi, isPhone, isUpi, raw: q, digits: digitsOnly };
  }, [query]);

  const verifyAndProceedPhone = (rawPhone: string) => {
    const digits = rawPhone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      showToast('Enter a valid 10-digit Indian mobile number', 'error');
      return;
    }

    setVerifyingTarget(`+91 ${digits}`);
    setStep('verifying');

    setTimeout(() => {
      const result = lookupPhoneUpiStatus(digits, contacts, {
        ownPhone: profile.phone,
        ownName: profile.name,
        ownUpiId: profile.primaryUpiId,
        upiNumbers,
        upiIds,
        bankAccounts,
      });
      setLookupResult(result);

      if (!result.linked || !result.upiId || !result.name) {
        setSelectedRecipient(null);
        setStep('not_linked');
        return;
      }

      const recipientObj: Contact = result.matchedContact ?? {
        id: `upi-phone-${digits}`,
        name: result.name,
        phone: result.phone,
        upiId: result.upiId,
        avatarColor: result.avatarColor,
        initials: result.initials,
      };
      setSelectedRecipient(recipientObj);
      setStep('recipient');
    }, 750);
  };

  const verifyDirectUpiId = (upiId: string) => {
    const cleaned = upiId.trim();
    setVerifyingTarget(cleaned);
    setStep('verifying');

    setTimeout(() => {
      const matched = contacts.find((c) => c.upiId.toLowerCase() === cleaned.toLowerCase());
      const namePart = cleaned.split('@')[0].replace(/[._-]+/g, ' ');
      const titleName =
        matched?.name ||
        namePart
          .split(' ')
          .filter(Boolean)
          .map((w) => w[0].toUpperCase() + w.slice(1))
          .join(' ') ||
        'UPI Recipient';
      const initials =
        matched?.initials ||
        titleName
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase() ||
        'UP';

      setLookupResult({
        linked: true,
        phone: matched?.phone || '',
        name: titleName,
        upiId: cleaned,
        bankLabel: 'Verified UPI Handle',
        initials,
        avatarColor: matched?.avatarColor || '#0B57D0',
        matchedContact: matched,
      });

      setSelectedRecipient(
        matched ?? {
          id: `custom-${Date.now()}`,
          name: titleName,
          phone: '',
          upiId: cleaned,
          avatarColor: '#0B57D0',
          initials,
        }
      );
      setStep('recipient');
    }, 650);
  };

  const startCustomPayment = () => {
    if (!isCustomPayable.valid) {
      showToast('Enter a valid 10-digit Indian mobile number or UPI ID', 'error');
      return;
    }
    if (isCustomPayable.isPhone) {
      verifyAndProceedPhone(isCustomPayable.digits);
    } else {
      verifyDirectUpiId(isCustomPayable.raw);
    }
  };

  const applyImportedDeviceContacts = (entries: Array<{ name: string; phone: string }>) => {
    if (entries.length === 0) {
      showToast('No valid Indian mobile numbers found in selected contacts', 'default');
      return;
    }
    const mapped = entries.map((entry) => buildContactFromDevice(entry));
    importContacts(mapped);

    if (mapped.length === 1) {
      setSelectedRecipient(mapped[0]);
      setStep('amount');
      showToast(`Ready to pay ${mapped[0].name}`, 'success');
    } else {
      showToast(`Synced ${mapped.length} contacts from your device`, 'success');
    }
  };

  const handleVcfFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseVcfContacts(text);
      setStoredContactsPermission('granted');
      setContactsPerm('granted');
      setPermPromptOpen(false);
      applyImportedDeviceContacts(parsed);
    } catch {
      showToast('Could not read the contacts file', 'error');
    }
  };

  const handleAllowContactsPermission = async () => {
    setStoredContactsPermission('granted');
    setContactsPerm('granted');
    setPermPromptOpen(false);

    // If browser supports native Contact Picker API (Android Chrome), launch it automatically
    if (isNativeContactPickerSupported()) {
      try {
        const picked = await pickNativeDeviceContacts(true);
        if (picked.length > 0) {
          applyImportedDeviceContacts(picked);
        } else {
          showToast('Contacts permission granted', 'success');
        }
      } catch {
        // user dismissed native picker; keep list open
      }
      return;
    }

    // Desktop / iOS browsers restrict direct OS contacts API; open .vcf import picker
    vcfInputRef.current?.click();
  };

  const handleDenyContactsPermission = () => {
    setStoredContactsPermission('denied');
    setContactsPerm('denied');
    setPermPromptOpen(false);
  };

  const handlePickFromDevice = async () => {
    if (contactsPerm !== 'granted') {
      setPermPromptOpen(true);
      return;
    }
    if (isNativeContactPickerSupported()) {
      try {
        const picked = await pickNativeDeviceContacts(true);
        if (picked.length > 0) {
          applyImportedDeviceContacts(picked);
          return;
        }
        showToast('No valid Indian mobile number found on selected contact', 'default');
      } catch {
        // user cancelled native picker
      }
    } else {
      setPermPromptOpen(true);
    }
  };

  // Auto-open permission prompt if entering via Pay phone number mode with prompt pending,
  // or auto-verify when coming from Home search (?q=<phone or UPI ID>)
  useEffect(() => {
    const trimmed = initialQuery.trim();
    if (trimmed) {
      const digits = trimmed.replace(/\D/g, '').slice(-10);
      const looksLikePhone =
        /^[6-9]\d{9}$/.test(digits) && trimmed.replace(/[\s+\-()]/g, '').length <= 13;
      const looksLikeUpi = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed);
      if (looksLikePhone) {
        setPermPromptOpen(false);
        verifyAndProceedPhone(digits);
        return;
      }
      if (looksLikeUpi) {
        setPermPromptOpen(false);
        verifyDirectUpiId(trimmed);
        return;
      }
    }
    if (initialMode === 'phone' && contactsPerm === 'prompt') {
      // keep pick view immediately visible; contact icon button triggers permission
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  if (step === 'verifying') {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col">
        <SubPageHeader title="Checking UPI ID" />
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.15, ease: 'linear' }}
              className="h-20 w-20 rounded-full border-[3.5px] border-[#E1E8F5] border-t-[#0B57D0]"
            />
            <Smartphone className="h-7 w-7 text-[#0B57D0] absolute" />
          </motion.div>
          <p className="mt-5 text-[17px] font-medium text-[var(--sp-text)]">
            Verifying banking name &amp; UPI ID...
          </p>
          <p className="mt-1.5 text-[13px] text-[var(--sp-text-muted)]">
            Checking {verifyingTarget} with NPCI UPI registry
          </p>
        </div>
      </div>
    );
  }

  if (step === 'not_linked' && lookupResult) {
    return (
      <div className="min-h-dvh bg-[var(--sp-bg)] flex flex-col justify-between">
        <div>
          <SubPageHeader title="No UPI ID linked" />
          <div className="p-6 flex flex-col items-center text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-[#FCE8E6] text-[#C5221F] flex items-center justify-center">
              <AlertCircle className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-[20px] font-medium text-[var(--sp-text)]">
                No UPI ID linked
              </h2>
              <p className="text-sm text-[var(--sp-text-muted)] mt-1">
                {lookupResult.phone} is not linked to any UPI ID. Payment cannot be completed to this number via UPI.
              </p>
            </div>

            <div className="w-full rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] p-4 text-left space-y-1.5 text-xs text-[var(--sp-text-muted)]">
              <p className="font-semibold text-[var(--sp-text)]">Why this happens:</p>
              <p>• This number is not linked in the local demo UPI directory.</p>
              <p>• Live NPCI phone-to-UPI banking lookups require an authenticated UPI PSP/bank backend (blocked in frontend-only mode).</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <button
            type="button"
            onClick={() => navigate('/bank-transfer')}
            className="w-full rounded-full bg-[#0B57D0] text-white py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2 sp-press"
          >
            <Building2 className="h-4 w-4" />
            Pay via bank transfer
          </button>
          <button
            type="button"
            onClick={() => {
              const digits = lookupResult.phone.replace(/\D/g, '').slice(-10);
              const target = buildContactFromDevice({ name: '', phone: digits });
              importContacts([target]);
              setSelectedRecipient(target);
              setStep('amount');
            }}
            className="w-full rounded-full bg-[#0B57D0] text-white py-3.5 text-sm font-medium sp-press"
          >
            Pay {lookupResult.phone}
          </button>
          <button
            type="button"
            onClick={() => {
              showToast(`Invite sent to ${lookupResult.phone}`, 'success');
              setStep('pick');
            }}
            className="w-full rounded-full border border-[var(--sp-border)] py-3 text-sm font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            Invite to Google Pay
          </button>
          <button
            type="button"
            onClick={() => setStep('pick')}
            className="w-full py-2.5 text-sm font-medium text-[#0B57D0]"
          >
            Try another phone number
          </button>
        </div>
      </div>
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
      <PaymentAmountScreen
        recipientName={selectedRecipient.name}
        bankingName={selectedRecipient.subtitle?.includes('•') ? selectedRecipient.name : selectedRecipient.subtitle || selectedRecipient.name}
        recipientPhone={selectedRecipient.phone}
        recipientUpiId={selectedRecipient.upiId}
        recipientInitials={selectedRecipient.initials}
        recipientColor={selectedRecipient.avatarColor}
        subtitle={selectedRecipient.subtitle}
        amountStr={amountStr}
        onAmountChange={setAmountStr}
        note={note}
        onNoteChange={setNote}
        sourceLabel={sourceLabel}
        source={source}
        onSourceChange={setSource}
        onBack={() => (preselectedContact ? navigate(-1) : setStep('pick'))}
        onContinue={() => setStep('confirm')}
      />
    );
  }

  if (step === 'recipient' && selectedRecipient) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <SubPageHeader title="Verified UPI Recipient" />
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <ContactAvatar
            initials={selectedRecipient.initials}
            color={selectedRecipient.avatarColor}
            size="xl"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#137333] dark:text-[#81C995]">
              Verified banking name
            </p>
            <h2 className="text-xl font-bold text-[var(--sp-text)] mt-0.5">
              {selectedRecipient.name}
            </h2>
            <p className="text-sm font-medium text-[#0B57D0] dark:text-[#A8C7FA] mt-1">
              {selectedRecipient.upiId}
            </p>
            {selectedRecipient.phone && (
              <p className="text-xs text-[var(--sp-text-subtle)] mt-0.5">
                {selectedRecipient.phone}
              </p>
            )}
          </div>

          <div className="w-full rounded-2xl bg-[#E6F4EA] dark:bg-[#102A1B] px-4 py-3 flex items-center justify-center gap-2 text-xs font-medium text-[#137333] dark:text-[#81C995]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              UPI ID linked &amp; verified
              {lookupResult?.bankLabel ? ` • ${lookupResult.bankLabel}` : ''}
            </span>
          </div>

          <div className="w-full pt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => setStep('amount')}
              className="w-full rounded-full bg-[#0B57D0] text-white py-3.5 font-semibold text-sm sp-press"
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
      </motion.div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)]">
      {/* Top Bar matching Image 4: < on left, ⋮ on right */}
      <header className="px-2 pt-3 pb-1 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
        >
          <ChevronLeft className="h-6 w-6 stroke-[1.7]" />
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-10 w-10 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      <div className="px-5 pt-2 pb-8">
        <h1 className="text-[26px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-[1.2]">
          {initialMode === 'upi' ? 'Pay UPI ID or Phone' : 'Pay anyone'}
        </h1>
        <p className="mt-1.5 text-[15px] font-normal text-[#444746] dark:text-[var(--sp-text-muted)] flex items-center flex-wrap gap-1.5">
          <span>Pay any</span>
          <InlineUpiWordmark />
          <span>app using name, number or UPI ID</span>
        </p>

        {/* Outlined Input + 123 Toggle + Blue Contacts Icon matching Image 4 */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isCustomPayable.valid) startCustomPayment();
          }}
          className="mt-5 flex items-center gap-3"
        >
          <div className="flex-1 h-[52px] rounded-lg border border-[#747775] dark:border-[var(--sp-border)] bg-[var(--sp-bg)] pl-4 pr-2.5 flex items-center focus-within:border-[#0B57D0] focus-within:border-2">
            <input
              type={numericMode ? 'tel' : 'text'}
              inputMode={numericMode ? 'numeric' : 'text'}
              autoFocus={initialMode === 'upi'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={numericMode ? 'Enter phone number' : 'Enter phone number ...'}
              aria-label="Enter phone number, name, or UPI ID"
              className="flex-1 min-w-0 bg-transparent text-[15.5px] text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear"
                className="h-8 w-8 rounded-full flex items-center justify-center text-[var(--sp-text-muted)] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <span className="h-6 w-px bg-[#C4C7C5] dark:bg-[var(--sp-border)] mx-2 shrink-0" />
            <button
              type="button"
              onClick={() => setNumericMode((v) => !v)}
              aria-label={numericMode ? 'Switch to text keyboard' : 'Switch to numeric keyboard'}
              className="px-1.5 py-1 text-[14.5px] font-semibold text-[#0B57D0] dark:text-[#A8C7FA] shrink-0"
            >
              {numericMode ? 'Abc' : '123'}
            </button>
          </div>

          <button
            type="button"
            onClick={handlePickFromDevice}
            aria-label="Pick from device contacts"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-black/5 shrink-0"
          >
            <User className="h-6 w-6 fill-current" />
          </button>
        </form>

        {isCustomPayable.valid && (
          <button
            type="button"
            onClick={startCustomPayment}
            className="mt-4 w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] text-left sp-press"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] flex items-center justify-center">
                {isCustomPayable.isUpi ? <AtSign className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {isCustomPayable.isPhone
                    ? `Verify & Pay +91 ${isCustomPayable.digits}`
                    : `Verify & Pay “${isCustomPayable.raw}”`}
                </p>
                <p className="text-xs opacity-80">Check linked UPI ID &amp; pay</p>
              </div>
            </div>
            <span className="text-xs font-semibold">Verify →</span>
          </button>
        )}

        {/* Recents Section matching Image 4 */}
        {!query.trim() && recentContacts.length > 0 && (
          <section aria-labelledby="recents-heading" className="mt-6">
            <h2
              id="recents-heading"
              className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] mb-3.5"
            >
              Recents
            </h2>
            <div className="space-y-3">
              {recentContacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => verifyAndProceedPhone(c.phone)}
                  className="w-full flex items-center gap-3.5 py-1 text-left rounded-xl hover:bg-[var(--sp-surface)] sp-press"
                >
                  <RecentContactAvatar contact={c} />
                  <div className="min-w-0">
                    <p className="text-[16px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
                      {c.name}
                    </p>
                    <p className="text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                      {c.phone}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* All people on UPI Section matching Image 4 */}
        <section aria-labelledby="all-people-heading" className="mt-6">
          <div className="flex items-center justify-between mb-3.5">
            <h2
              id="all-people-heading"
              className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]"
            >
              All people on UPI
            </h2>
            <button
              type="button"
              onClick={handlePickFromDevice}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:underline"
            >
              <Upload className="h-3.5 w-3.5" />
              Sync device
            </button>
          </div>

          <div className="space-y-4">
            {!query.trim() && (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/bank-transfer?tab=self')}
                  className="w-full flex items-center gap-3.5 text-left rounded-xl hover:bg-[var(--sp-surface)] py-0.5 sp-press"
                >
                  <div className="h-11 w-11 rounded-full bg-[#E8F0FE] dark:bg-[#1E3A5F] text-[#0B57D0] dark:text-[#A8C7FA] flex items-center justify-center shrink-0">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
                      Self transfer
                    </p>
                    <p className="text-[13.5px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                      Transfer money between your accounts
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSplitSheetOpen(true)}
                  className="w-full flex items-center gap-3.5 text-left rounded-xl hover:bg-[var(--sp-surface)] py-0.5 sp-press"
                >
                  <div className="h-11 w-11 rounded-full bg-[#E8F0FE] dark:bg-[#1E3A5F] text-[#0B57D0] dark:text-[#A8C7FA] flex items-center justify-center shrink-0">
                    <UserPlus className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)]">
                      Split expense
                    </p>
                    <p className="text-[13.5px] text-[#444746] dark:text-[var(--sp-text-muted)]">
                      Share expenses with a group
                    </p>
                  </div>
                </button>
              </>
            )}

            {listContacts.length === 0 ? (
              <p className="text-sm text-[var(--sp-text-muted)] text-center py-8">
                No matching contacts. Type a 10-digit phone number or UPI ID above to pay.
              </p>
            ) : (
              listContacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => verifyAndProceedPhone(c.phone)}
                  className="w-full flex items-center gap-3.5 text-left rounded-xl hover:bg-[var(--sp-surface)] py-0.5 sp-press"
                >
                  <ContactAvatar
                    initials={c.initials}
                    color={c.avatarColor}
                    size="md"
                    className="!h-11 !w-11"
                    circleClassName="!text-[18px] !font-normal"
                  />
                  <div className="min-w-0">
                    <p className="text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] truncate">
                      {c.name}
                    </p>
                    <p className="text-[13.5px] text-[#444746] dark:text-[var(--sp-text-muted)] truncate">
                      {c.phone}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Split Expense Sheet */}
      <BottomSheet
        open={splitSheetOpen}
        onClose={() => setSplitSheetOpen(false)}
        title="Split expense"
        subtitle="Create a group expense split"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const total = Number(splitAmount || '0');
            if (!splitTitle.trim() || total <= 0 || splitMembers.length === 0) {
              showToast('Enter title, amount, and at least 1 person', 'error');
              return;
            }
            const share = (total / (splitMembers.length + 1)).toFixed(2);
            showToast(`Split created: ₹${share} per person (${splitTitle.trim()})`, 'success');
            setSplitTitle('');
            setSplitAmount('');
            setSplitMembers([]);
            setSplitSheetOpen(false);
          }}
          className="space-y-4"
        >
          <input
            type="text"
            value={splitTitle}
            onChange={(e) => setSplitTitle(e.target.value)}
            placeholder="Expense description (e.g. Dinner)"
            className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-sm text-[var(--sp-text)]"
          />
          <input
            type="tel"
            inputMode="numeric"
            value={splitAmount}
            onChange={(e) => setSplitAmount(e.target.value.replace(/[^0-9.]/g, ''))}
            placeholder="Total amount (₹)"
            className="w-full h-11 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3.5 text-sm text-[var(--sp-text)]"
          />
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            <p className="text-xs font-medium text-[var(--sp-text-muted)]">Select people</p>
            {activeContacts.slice(0, 6).map((c) => {
              const checked = splitMembers.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setSplitMembers((prev) =>
                      checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                    )
                  }
                  className={`w-full flex items-center justify-between p-2 rounded-xl border text-left ${
                    checked
                      ? 'border-[#0B57D0] bg-[#E8F0FE]/60 dark:bg-[#1E3A5F]'
                      : 'border-[var(--sp-border)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ContactAvatar initials={c.initials} color={c.avatarColor} size="xs" />
                    <span className="text-sm text-[var(--sp-text)]">{c.name}</span>
                  </div>
                  {checked && <CheckCircle2 className="h-4 w-4 text-[#0B57D0]" />}
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-full bg-[#0B57D0] text-white text-sm font-medium sp-press"
          >
            Create split
          </button>
        </form>
      </BottomSheet>

      {/* Overflow Menu */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/upi-ids');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Manage UPI IDs &amp; numbers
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

      <input
        ref={vcfInputRef}
        type="file"
        accept=".vcf,text/vcard"
        onChange={handleVcfFileChange}
        className="hidden"
      />

      {/* Android-style Device Contacts Permission Prompt */}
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
              {isNativeContactPickerSupported()
                ? 'Allow Google Pay to access your contacts?'
                : 'Import contacts from your device'}
            </h3>
            <p className="text-xs text-[var(--sp-text-muted)] mt-1.5 leading-relaxed">
              {isNativeContactPickerSupported()
                ? 'Pick one or multiple contacts from your device to sync them here and pay anyone directly.'
                : 'This browser does not allow direct OS address book access. Import a .vcf (vCard) file exported from your Contacts app to load your device contacts and pay anyone.'}
            </p>
          </div>
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDenyContactsPermission}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              {isNativeContactPickerSupported() ? "Don't allow" : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleAllowContactsPermission}
              className="flex-1 rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-semibold"
            >
              {isNativeContactPickerSupported() ? 'Allow' : 'Choose .vcf file'}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
