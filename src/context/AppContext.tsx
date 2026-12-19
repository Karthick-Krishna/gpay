import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  AppSettings,
  AutopayMandate,
  BankAccount,
  BillCategoryId,
  Contact,
  LinkedCard,
  MandateStatus,
  Merchant,
  PaymentSourceType,
  RewardOffer,
  ScratchCard,
  Transaction,
  TransactionCategory,
  TransactionStatus,
  UpiIdEntry,
  UpiLiteState,
  UpiNumberEntry,
  UserProfile,
} from '../types';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_CONTACTS,
  INITIAL_MANDATES,
  INITIAL_MERCHANTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_SCRATCH_CARDS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_UPI_IDS,
  INITIAL_UPI_LITE,
  INITIAL_UPI_NUMBERS,
} from '../data/mockData';
import { generateUpiRef } from '../utils/format';

const STORAGE_KEY = 'gpay_india_state_v12';

interface PersistedState {
  profile: UserProfile;
  contacts: Contact[];
  merchants: Merchant[];
  bankAccounts: BankAccount[];
  linkedCards: LinkedCard[];
  upiIds: UpiIdEntry[];
  upiNumbers: UpiNumberEntry[];
  upiLite: UpiLiteState;
  transactions: Transaction[];
  mandates: AutopayMandate[];
  offers: RewardOffer[];
  scratchCards: ScratchCard[];
  notifications: AppNotification[];
  settings: AppSettings;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'default' | 'success' | 'error';
}

export interface SimulatePaymentInput {
  counterpartyId?: string;
  counterpartyName: string;
  counterpartyUpiId: string;
  counterpartyPhone?: string;
  counterpartyInitials: string;
  counterpartyColor: string;
  amount: number;
  sourceType: PaymentSourceType;
  bankAccountId?: string;
  category: TransactionCategory;
  billCategory?: BillCategoryId;
  note?: string;
  outcome?: TransactionStatus;
}

interface AppContextValue extends PersistedState {
  resolvedTheme: 'light' | 'dark';
  toasts: ToastItem[];
  showToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  simulatePayment: (input: SimulatePaymentInput) => Transaction;
  topUpUpiLite: (amount: number, bankAccountId: string) => Transaction;
  updateUpiLite: (patch: Partial<UpiLiteState>) => void;
  disableUpiLite: () => void;
  enableUpiLite: (bankId?: string) => void;
  setDefaultBank: (bankId: string) => void;
  addDemoBankAccount: (params: {
    bankName: string;
    shortName: string;
    ifscPrefix: string;
    accentColor: string;
    branch?: string;
    last4?: string;
  }) => BankAccount;
  removeDemoBankAccount: (bankId: string) => boolean;
  addLinkedCard: (card: Omit<LinkedCard, 'id'>) => LinkedCard;
  removeLinkedCard: (cardId: string) => void;
  setPrimaryUpiId: (upiIdEntryId: string) => void;
  addUpiId: (handle: string, bankAccountId: string) => void;
  toggleUpiNumberStatus: (id: string) => void;
  updateMandateStatus: (id: string, status: MandateStatus) => void;
  createDemoMandate: (mandate: Omit<AutopayMandate, 'id' | 'mandateRef'>) => void;
  scratchRewardCard: (id: string) => number;
  redeemOffer: (id: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleBlockContact: (contactId: string) => void;
  importContacts: (newContacts: Contact[]) => number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearDemoCache: () => void;
  resetDemoApp: () => void;
  isAppLocked: boolean;
  unlockApp: () => void;
}

function getDefaultState(): PersistedState {
  return {
    profile: DEFAULT_USER_PROFILE,
    contacts: INITIAL_CONTACTS,
    merchants: INITIAL_MERCHANTS,
    bankAccounts: INITIAL_BANK_ACCOUNTS,
    linkedCards: [],
    upiIds: INITIAL_UPI_IDS,
    upiNumbers: INITIAL_UPI_NUMBERS,
    upiLite: INITIAL_UPI_LITE,
    transactions: INITIAL_TRANSACTIONS,
    mandates: INITIAL_MANDATES,
    offers: INITIAL_OFFERS,
    scratchCards: INITIAL_SCRATCH_CARDS,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    const rawBanks = parsed.bankAccounts?.length ? parsed.bankAccounts : defaults.bankAccounts;
    const cleanedBanks = rawBanks.filter((b) => b.id !== 'bank-2');
    const finalBanks = cleanedBanks.length
      ? cleanedBanks.some((b) => b.isDefault)
        ? cleanedBanks
        : cleanedBanks.map((b, i) => ({ ...b, isDefault: i === 0 }))
      : defaults.bankAccounts;
    const validBankIds = new Set(finalBanks.map((b) => b.id));
    const rawUpiIds = parsed.upiIds?.length ? parsed.upiIds : defaults.upiIds;
    const finalUpiIds = rawUpiIds.filter((u) => validBankIds.has(u.bankAccountId));
    const safeUpiIds = finalUpiIds.length ? finalUpiIds : defaults.upiIds;
    const mergedLite = { ...defaults.upiLite, ...parsed.upiLite };
    const safeLite = validBankIds.has(mergedLite.linkedBankId)
      ? mergedLite
      : { ...mergedLite, linkedBankId: finalBanks[0].id };
    const mergedDefaultBankId =
      parsed.settings?.defaultBankAccountId && validBankIds.has(parsed.settings.defaultBankAccountId)
        ? parsed.settings.defaultBankAccountId
        : finalBanks[0].id;

    return {
      profile: { ...defaults.profile, ...parsed.profile },
      contacts: parsed.contacts ?? defaults.contacts,
      merchants: parsed.merchants ?? defaults.merchants,
      bankAccounts: finalBanks,
      linkedCards: parsed.linkedCards ?? defaults.linkedCards,
      upiIds: safeUpiIds,
      upiNumbers: parsed.upiNumbers ?? defaults.upiNumbers,
      upiLite: safeLite,
      transactions: parsed.transactions ?? defaults.transactions,
      mandates: parsed.mandates ?? defaults.mandates,
      offers: parsed.offers ?? defaults.offers,
      scratchCards: parsed.scratchCards ?? defaults.scratchCards,
      notifications: parsed.notifications ?? defaults.notifications,
      settings: {
        ...defaults.settings,
        ...parsed.settings,
        defaultBankAccountId: mergedDefaultBankId,
        permissions: {
          ...defaults.settings.permissions,
          ...parsed.settings?.permissions,
        },
        notifications: {
          ...defaults.settings.notifications,
          ...parsed.settings?.notifications,
        },
      },
    };
  } catch {
    return getDefaultState();
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );
  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => loadState().settings.appLockEnabled);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : state.settings.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const simulatePayment = useCallback((input: SimulatePaymentInput): Transaction => {
    const status: TransactionStatus = input.outcome ?? 'success';
    const bank =
      state.bankAccounts.find((b) => b.id === input.bankAccountId) ??
      state.bankAccounts.find((b) => b.isDefault) ??
      state.bankAccounts[0];

    const sourceLabel =
      input.sourceType === 'upi_lite'
        ? 'UPI Lite'
        : input.sourceType === 'cashback'
          ? 'SetuPay Rewards'
          : `${bank.bankName} ${bank.maskedAccount}`;

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      referenceId: generateUpiRef(),
      counterpartyId: input.counterpartyId,
      counterpartyName: input.counterpartyName,
      counterpartyUpiId: input.counterpartyUpiId,
      counterpartyPhone: input.counterpartyPhone,
      counterpartyInitials: input.counterpartyInitials,
      counterpartyColor: input.counterpartyColor,
      amount: input.amount,
      direction: 'sent',
      status,
      sourceType: input.sourceType,
      bankAccountId: input.sourceType === 'bank' ? bank.id : undefined,
      sourceLabel,
      category: input.category,
      billCategory: input.billCategory,
      note: input.note || state.settings.defaultPaymentNote || undefined,
      timestamp: new Date().toISOString(),
      failureReason:
        status === 'failed'
          ? 'Bank server declined the request. Try again or switch account.'
          : undefined,
    };

    setState((prev) => {
      let nextBanks = prev.bankAccounts;
      let nextLite = prev.upiLite;
      let nextNotifs = prev.notifications;
      let nextCards = prev.scratchCards;

      if (status === 'success') {
        if (input.sourceType === 'upi_lite') {
          nextLite = {
            ...prev.upiLite,
            balance: Math.max(0, Number((prev.upiLite.balance - input.amount).toFixed(2))),
          };
        } else if (input.sourceType === 'bank') {
          nextBanks = prev.bankAccounts.map((b) =>
            b.id === bank.id
              ? { ...b, demoBalance: Math.max(0, Number((b.demoBalance - input.amount).toFixed(2))) }
              : b
          );
        }

        if (input.amount >= 100 && prev.settings.notifications.rewards) {
          const cardId = `sc-${Date.now()}`;
          const rewardAmt = [11, 15, 21, 29, 45][Math.floor(Math.random() * 5)];
          nextCards = [
            {
              id: cardId,
              title: 'Reward Card',
              amount: rewardAmt,
              scratched: false,
              earnedFrom: `${input.counterpartyName} payment`,
              date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            },
            ...prev.scratchCards,
          ];
          nextNotifs = [
            {
              id: `notif-${Date.now()}`,
              title: 'You earned a scratch card!',
              body: `Earned from paying ${input.counterpartyName} ₹${input.amount}. Tap to reveal!`,
              timestamp: new Date().toISOString(),
              read: false,
              type: 'reward',
              route: '/rewards',
            },
            ...nextNotifs,
          ];
        }
      }

      return {
        ...prev,
        bankAccounts: nextBanks,
        upiLite: nextLite,
        scratchCards: nextCards,
        notifications: nextNotifs,
        transactions: [tx, ...prev.transactions],
      };
    });

    return tx;
  }, [state.bankAccounts, state.settings.defaultPaymentNote]);

  const topUpUpiLite = useCallback((amount: number, bankAccountId: string): Transaction => {
    const bank =
      state.bankAccounts.find((b) => b.id === bankAccountId) ??
      state.bankAccounts.find((b) => b.isDefault) ??
      state.bankAccounts[0];

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      referenceId: generateUpiRef(),
      counterpartyName: 'UPI Lite Top-up',
      counterpartyUpiId: 'upilite@setupay',
      counterpartyInitials: 'UL',
      counterpartyColor: '#0B57D0',
      amount,
      direction: 'sent',
      status: 'success',
      sourceType: 'bank',
      bankAccountId: bank.id,
      sourceLabel: `${bank.bankName} ${bank.maskedAccount}`,
      category: 'upi_lite_topup',
      note: 'Added money to UPI Lite',
      timestamp: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      upiLite: {
        ...prev.upiLite,
        enabled: true,
        balance: Math.min(prev.upiLite.maxBalance, prev.upiLite.balance + amount),
      },
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === bank.id ? { ...b, demoBalance: Math.max(0, Number((b.demoBalance - amount).toFixed(2))) } : b
      ),
      transactions: [tx, ...prev.transactions],
    }));

    return tx;
  }, [state.bankAccounts]);

  const updateUpiLite = useCallback((patch: Partial<UpiLiteState>) => {
    setState((prev) => ({ ...prev, upiLite: { ...prev.upiLite, ...patch } }));
  }, []);

  const disableUpiLite = useCallback(() => {
    setState((prev) => {
      const refund = prev.upiLite.balance;
      const linkedBankId = prev.upiLite.linkedBankId;
      return {
        ...prev,
        upiLite: {
          ...prev.upiLite,
          enabled: false,
          balance: 0,
          autoTopUpEnabled: false,
        },
        bankAccounts: prev.bankAccounts.map((b) =>
          b.id === linkedBankId ? { ...b, demoBalance: Number((b.demoBalance + refund).toFixed(2)) } : b
        ),
      };
    });
    showToast('UPI Lite deactivated. Balance returned to linked bank.', 'default');
  }, [showToast]);

  const enableUpiLite = useCallback((bankId?: string) => {
    setState((prev) => ({
      ...prev,
      upiLite: {
        ...prev.upiLite,
        enabled: true,
        linkedBankId: bankId ?? prev.upiLite.linkedBankId,
      },
    }));
    showToast('UPI Lite activated!', 'success');
  }, [showToast]);

  const setDefaultBank = useCallback((bankId: string) => {
    setState((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((b) => ({ ...b, isDefault: b.id === bankId })),
      settings: { ...prev.settings, defaultBankAccountId: bankId },
    }));
    showToast('Primary payment account updated', 'success');
  }, [showToast]);

  const addDemoBankAccount = useCallback(
    (params: {
      bankName: string;
      shortName: string;
      ifscPrefix: string;
      accentColor: string;
      branch?: string;
      last4?: string;
    }) => {
      const digits = params.last4 || String(Math.floor(1000 + Math.random() * 9000));
      const id = `bank-${Date.now()}`;
      const newBank: BankAccount = {
        id,
        bankName: params.bankName,
        shortName: params.shortName,
        ifsc: `${params.ifscPrefix}00${Math.floor(1000 + Math.random() * 8999)}`,
        maskedAccount: `••••${digits}`,
        accountType: 'Savings',
        holderName: state.profile.name,
        branch: params.branch || 'Race Course Road, Coimbatore',
        isDefault: false,
        demoBalance: Number((25000 + Math.random() * 85000).toFixed(2)),
        accentColor: params.accentColor,
        upiPinLength: params.shortName === 'SBI' ? 6 : 4,
      };
      const handleSlug = params.shortName.toLowerCase().replace(/\s+/g, '');
      const newUpi: UpiIdEntry = {
        id: `upi-${Date.now()}`,
        upiId: `${state.profile.name.toLowerCase().replace(/\s+/g, '.')}@ok${handleSlug}`,
        bankAccountId: id,
        isPrimary: false,
        handle: `@ok${handleSlug}`,
      };
      setState((prev) => ({
        ...prev,
        bankAccounts: [...prev.bankAccounts, newBank],
        upiIds: [...prev.upiIds, newUpi],
      }));
      showToast(`${params.bankName} account added`, 'success');
      return newBank;
    },
    [state.profile.name, showToast]
  );

  const addLinkedCard = useCallback(
    (cardInput: Omit<LinkedCard, 'id'>) => {
      const card: LinkedCard = { ...cardInput, id: `card-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        linkedCards: [...prev.linkedCards, card],
      }));
      showToast(`${card.bankName} ${card.network} card linked`, 'success');
      return card;
    },
    [showToast]
  );

  const removeLinkedCard = useCallback(
    (cardId: string) => {
      setState((prev) => ({
        ...prev,
        linkedCards: prev.linkedCards.filter((c) => c.id !== cardId),
      }));
      showToast('Card removed', 'default');
    },
    [showToast]
  );

  const removeDemoBankAccount = useCallback(
    (bankId: string): boolean => {
      if (state.bankAccounts.length <= 1) {
        showToast('At least one bank account must stay linked', 'error');
        return false;
      }
      setState((prev) => {
        const remaining = prev.bankAccounts.filter((b) => b.id !== bankId);
        const wasDefault = prev.bankAccounts.find((b) => b.id === bankId)?.isDefault;
        const fixedBanks = wasDefault
          ? remaining.map((b, i) => ({ ...b, isDefault: i === 0 }))
          : remaining;
        const newDefaultId = fixedBanks.find((b) => b.isDefault)?.id ?? fixedBanks[0].id;
        return {
          ...prev,
          bankAccounts: fixedBanks,
          upiIds: prev.upiIds.filter((u) => u.bankAccountId !== bankId),
          settings: { ...prev.settings, defaultBankAccountId: newDefaultId },
        };
      });
      showToast('Bank account removed', 'default');
      return true;
    },
    [state.bankAccounts.length, showToast]
  );

  const setPrimaryUpiId = useCallback((upiIdEntryId: string) => {
    setState((prev) => {
      const target = prev.upiIds.find((u) => u.id === upiIdEntryId);
      return {
        ...prev,
        upiIds: prev.upiIds.map((u) => ({ ...u, isPrimary: u.id === upiIdEntryId })),
        profile: target ? { ...prev.profile, primaryUpiId: target.upiId } : prev.profile,
      };
    });
    showToast('Primary UPI ID updated', 'success');
  }, [showToast]);

  const addUpiId = useCallback((handle: string, bankAccountId: string) => {
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;
    const prefix = state.profile.name.toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.');
    const newId: UpiIdEntry = {
      id: `upi-${Date.now()}`,
      upiId: `${prefix}${Math.floor(10 + Math.random() * 89)}${cleanHandle}`,
      bankAccountId,
      isPrimary: false,
      handle: cleanHandle,
    };
    setState((prev) => ({ ...prev, upiIds: [...prev.upiIds, newId] }));
    showToast(`Added ${newId.upiId}`, 'success');
  }, [state.profile.name, showToast]);

  const toggleUpiNumberStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      upiNumbers: prev.upiNumbers.map((n) =>
        n.id === id ? { ...n, status: n.status === 'active' ? 'inactive' : 'active' } : n
      ),
    }));
  }, []);

  const updateMandateStatus = useCallback((id: string, status: MandateStatus) => {
    setState((prev) => ({
      ...prev,
      mandates: prev.mandates.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    const msgMap: Record<MandateStatus, string> = {
      live: 'Autopay mandate activated',
      paused: 'Autopay mandate paused',
      pending: 'Mandate moved to pending',
      completed: 'Autopay mandate closed',
    };
    showToast(msgMap[status], 'success');
  }, [showToast]);

  const createDemoMandate = useCallback(
    (mandate: Omit<AutopayMandate, 'id' | 'mandateRef'>) => {
      const entry: AutopayMandate = {
        ...mandate,
        id: `ap-${Date.now()}`,
        mandateRef: `UMRN${Math.floor(10000000000 + Math.random() * 89999999999)}`,
      };
      setState((prev) => ({ ...prev, mandates: [entry, ...prev.mandates] }));
      showToast('Autopay mandate created', 'success');
    },
    [showToast]
  );

  const scratchRewardCard = useCallback((id: string): number => {
    let wonAmount = 0;
    setState((prev) => {
      const card = prev.scratchCards.find((c) => c.id === id);
      if (!card || card.scratched || card.expired) return prev;
      wonAmount = card.amount;
      const defaultBank = prev.bankAccounts.find((b) => b.isDefault) ?? prev.bankAccounts[0];
        const cashbackTx: Transaction = {
        id: `tx-cb-${Date.now()}`,
        referenceId: generateUpiRef(),
        counterpartyName: 'Google Pay Reward',
        counterpartyUpiId: 'rewards@okhdfcbank',
        counterpartyInitials: 'R',
        counterpartyColor: '#146C2E',
        amount: wonAmount,
        direction: 'received',
        status: 'success',
        sourceType: 'cashback',
        bankAccountId: defaultBank.id,
        sourceLabel: 'Scratch Card Reward',
        category: 'cashback',
        note: `Reward from ${card.earnedFrom}`,
        timestamp: new Date().toISOString(),
      };
      return {
        ...prev,
        scratchCards: prev.scratchCards.map((c) => (c.id === id ? { ...c, scratched: true } : c)),
        bankAccounts: prev.bankAccounts.map((b) =>
          b.id === defaultBank.id
            ? { ...b, demoBalance: Number((b.demoBalance + wonAmount).toFixed(2)) }
            : b
        ),
        transactions: [cashbackTx, ...prev.transactions],
      };
    });
    if (wonAmount > 0) {
      showToast(`You won ₹${wonAmount}!`, 'success');
    }
    return wonAmount;
  }, [showToast]);

  const redeemOffer = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === id ? { ...o, status: 'redeemed' } : o)),
    }));
    showToast('Offer claimed!', 'success');
  }, [showToast]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextName = patch.name ?? prev.profile.name;
      const parts = nextName.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : nextName.slice(0, 2).toUpperCase();
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
          avatarInitials: patch.name ? initials : prev.profile.avatarInitials,
        },
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        permissions: {
          ...prev.settings.permissions,
          ...patch.permissions,
        },
        notifications: {
          ...prev.settings.notifications,
          ...patch.notifications,
        },
      },
    }));
  }, []);

  const toggleBlockContact = useCallback((contactId: string) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === contactId ? { ...c, isBlocked: !c.isBlocked } : c)),
    }));
  }, []);

  const importContacts = useCallback((newContacts: Contact[]): number => {
    if (newContacts.length === 0) return 0;
    let addedCount = 0;
    setState((prev) => {
      const existingDigits = new Set(
        prev.contacts
          .map((c) => c.phone.replace(/\D/g, '').slice(-10))
          .filter((d) => d.length === 10)
      );
      const existingIds = new Set(prev.contacts.map((c) => c.id));
      const toAdd: Contact[] = [];

      for (const item of newContacts) {
        const digits = item.phone.replace(/\D/g, '').slice(-10);
        if (existingIds.has(item.id) || (digits.length === 10 && existingDigits.has(digits))) {
          continue;
        }
        existingIds.add(item.id);
        if (digits.length === 10) existingDigits.add(digits);
        toAdd.push(item);
      }
      addedCount = toAdd.length;
      if (toAdd.length === 0) return prev;
      return {
        ...prev,
        contacts: [...toAdd, ...prev.contacts],
      };
    });
    return addedCount;
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read', 'default');
  }, [showToast]);

  const clearDemoCache = useCallback(() => {
    showToast('App cache cleared', 'success');
  }, [showToast]);

  const resetDemoApp = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getDefaultState());
    setIsAppLocked(false);
    showToast('App data reset to defaults', 'success');
  }, [showToast]);

  const unlockApp = useCallback(() => setIsAppLocked(false), []);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      resolvedTheme,
      toasts,
      showToast,
      dismissToast,
      simulatePayment,
      topUpUpiLite,
      updateUpiLite,
      disableUpiLite,
      enableUpiLite,
      setDefaultBank,
      addDemoBankAccount,
      removeDemoBankAccount,
      addLinkedCard,
      removeLinkedCard,
      setPrimaryUpiId,
      addUpiId,
      toggleUpiNumberStatus,
      updateMandateStatus,
      createDemoMandate,
      scratchRewardCard,
      redeemOffer,
      updateProfile,
      updateSettings,
      toggleBlockContact,
      importContacts,
      markNotificationRead,
      markAllNotificationsRead,
      clearDemoCache,
      resetDemoApp,
      isAppLocked,
      unlockApp,
    }),
    [
      state,
      resolvedTheme,
      toasts,
      showToast,
      dismissToast,
      simulatePayment,
      topUpUpiLite,
      updateUpiLite,
      disableUpiLite,
      enableUpiLite,
      setDefaultBank,
      addDemoBankAccount,
      removeDemoBankAccount,
      addLinkedCard,
      removeLinkedCard,
      setPrimaryUpiId,
      addUpiId,
      toggleUpiNumberStatus,
      updateMandateStatus,
      createDemoMandate,
      scratchRewardCard,
      redeemOffer,
      updateProfile,
      updateSettings,
      toggleBlockContact,
      importContacts,
      markNotificationRead,
      markAllNotificationsRead,
      clearDemoCache,
      resetDemoApp,
      isAppLocked,
      unlockApp,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
