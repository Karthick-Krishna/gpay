export type ThemeMode = 'light' | 'dark' | 'system';

export type TransactionStatus = 'success' | 'failed' | 'pending';
export type TransactionDirection = 'sent' | 'received';
export type PaymentSourceType = 'bank' | 'upi_lite' | 'cashback';
export type TransactionCategory =
  | 'p2p'
  | 'merchant'
  | 'recharge'
  | 'bill'
  | 'bank_transfer'
  | 'upi_lite_topup'
  | 'cashback';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  primaryUpiId: string;
  avatarColor: string;
  avatarInitials: string;
  avatarImage?: string;
  language: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  subtitle?: string;
  avatarColor: string;
  initials: string;
  isRecent?: boolean;
  isBlocked?: boolean;
}

export type MerchantCategory =
  | 'Technology & Cloud'
  | 'Telecom & Utilities'
  | 'Banking & Finance'
  | 'Energy & Infra'
  | 'Aviation & Logistics'
  | 'Enterprise Retail';

export interface Merchant {
  id: string;
  name: string;
  category: MerchantCategory;
  upiId: string;
  tagline: string;
  badgeColor: string;
  initials: string;
  verifiedDemo: boolean;
  location?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  shortName: string;
  ifsc: string;
  maskedAccount: string;
  accountType: 'Savings' | 'Current';
  holderName: string;
  branch: string;
  isDefault: boolean;
  demoBalance: number;
  accentColor: string;
  upiPinLength: 4 | 6;
}

export interface UpiIdEntry {
  id: string;
  upiId: string;
  bankAccountId: string;
  isPrimary: boolean;
  handle: string;
}

export interface UpiNumberEntry {
  id: string;
  number: string;
  linkedBankId: string;
  status: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  referenceId: string;
  counterpartyId?: string;
  counterpartyName: string;
  counterpartyUpiId: string;
  counterpartyPhone?: string;
  counterpartyInitials: string;
  counterpartyColor: string;
  amount: number;
  direction: TransactionDirection;
  status: TransactionStatus;
  sourceType: PaymentSourceType;
  bankAccountId?: string;
  sourceLabel: string;
  category: TransactionCategory;
  billCategory?: BillCategoryId;
  note?: string;
  timestamp: string; // ISO string
  failureReason?: string;
  sourceApp?: string;
}

export interface UpiLiteState {
  enabled: boolean;
  balance: number;
  maxBalance: number;
  autoTopUpEnabled: boolean;
  autoTopUpPaused: boolean;
  autoTopUpThreshold: number;
  autoTopUpAmount: number;
  linkedBankId: string;
}

export interface RechargePlan {
  id: string;
  operator: 'Jio' | 'Airtel' | 'Vi' | 'BSNL';
  category: 'Popular' | 'Unlimited 4G+5G' | 'Cricket/data' | 'Annual' | 'Top-up';
  price: number;
  data: string;
  validity: string;
  calls: string;
  sms?: string;
  perks?: string[];
  perkSummary?: string;
  badge?: string;
}

export type BillCategoryId =
  | 'electricity'
  | 'water'
  | 'gas'
  | 'broadband'
  | 'dth'
  | 'fastag'
  | 'insurance'
  | 'loan'
  | 'postpaid'
  | 'municipal';

export interface BillProvider {
  id: string;
  name: string;
  category: BillCategoryId;
  stateOrRegion: string;
  fieldLabel: string;
  fieldPlaceholder: string;
  fieldPattern: string;
  sampleId: string;
  shortCode: string;
}

export interface FetchedBill {
  providerId: string;
  providerName: string;
  category: BillCategoryId;
  consumerId: string;
  consumerName: string;
  billNumber: string;
  billingPeriod: string;
  dueDate: string;
  amount: number;
  status: 'unpaid' | 'paid';
}

export type MandateStatus = 'live' | 'paused' | 'pending' | 'completed';

export interface AutopayMandate {
  id: string;
  merchantName: string;
  merchantUpiId: string;
  category: 'Subscription' | 'Electricity' | 'Mobile' | 'Insurance' | 'EMI' | 'Mutual Fund';
  amount: number;
  isMaxAmount?: boolean;
  frequency: 'Monthly' | 'Quarterly' | 'Weekly' | 'Yearly';
  startDate: string;
  endDate: string;
  nextDebitDate?: string;
  status: MandateStatus;
  bankAccountId: string;
  initials: string;
  color: string;
  mandateRef: string;
}

export interface RewardOffer {
  id: string;
  title: string;
  subtitle: string;
  merchantOrCategory: string;
  rewardText: string;
  cashbackAmount?: number;
  minSpend?: number;
  validTill: string;
  status: 'available' | 'redeemed' | 'expired';
  targetRoute: string;
  code: string;
  terms: string[];
  accentColor: string;
}

export interface ScratchCard {
  id: string;
  title: string;
  amount: number;
  scratched: boolean;
  earnedFrom: string;
  date: string;
  expired?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  type: 'payment' | 'bill' | 'reward' | 'autopay' | 'security';
  route?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  compactDensity: boolean;
  reduceMotion: boolean;
  defaultBankAccountId: string;
  defaultPaymentNote: string;
  appLockEnabled: boolean;
  biometricEnabled: boolean;
  screenPrivacyEnabled: boolean;
  permissions: {
    camera: boolean;
    contacts: boolean;
    location: boolean;
    notifications: boolean;
  };
  notifications: {
    payments: boolean;
    promotional: boolean;
    recharges: boolean;
    billReminders: boolean;
    rewards: boolean;
    soundAndVibration: boolean;
  };
}

export interface DemoQrPayload {
  id: string;
  recipientName: string;
  upiId: string;
  category: string;
  suggestedAmount?: number;
  verifiedDemo: boolean;
  initials: string;
  color: string;
}

export interface LinkedCard {
  id: string;
  bankName: string;
  shortName: string;
  network: 'RuPay' | 'Visa' | 'Mastercard';
  cardType: 'Credit' | 'Debit';
  last4: string;
  expiry: string;
  holderName: string;
  accentColor: string;
  upiLinked: boolean;
}
