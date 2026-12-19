import {
  AppNotification,
  AppSettings,
  AutopayMandate,
  BankAccount,
  BillCategoryId,
  BillProvider,
  Contact,
  DemoQrPayload,
  Merchant,
  RechargePlan,
  RewardOffer,
  ScratchCard,
  Transaction,
  UpiIdEntry,
  UpiLiteState,
  UpiNumberEntry,
  UserProfile,
} from '../types';

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'user-1',
  name: 'Karthick',
  phone: '6379791151',
  email: 'karthick.krishna@gmail.com',
  primaryUpiId: 'k.k.x.777.7.xx@okhdfcbank',
  avatarColor: '#00796B',
  avatarInitials: 'K',
  language: 'English (India)',
};

export const INITIAL_CONTACTS: Contact[] = [
  { id: 'c-1', name: 'malar vizhi', phone: '+91 98421 55102', upiId: 'malar.vi@okaxis', subtitle: 'Vi SSCELLCOM', avatarColor: '#E60000', initials: 'Vi', isRecent: true },
  { id: 'c-2', name: 'Karthick Krishna M S', phone: '+91 94430 88210', upiId: 'karthick.ms@famapp', subtitle: 'FamApp by Trio • karthic...', avatarColor: '#7B1FA2', initials: 'K', isRecent: true },
  { id: 'c-3', name: 'kalai', phone: '+91 97890 33289', upiId: 'kalai.selvan@oksbi', avatarColor: '#5C6BC0', initials: 'k', isRecent: true },
  { id: 'c-4', name: 'Udhaya', phone: '+91 99402 78123', upiId: 'udhaya.kumar@okhdfcbank', avatarColor: '#37474F', initials: 'U', isRecent: true },
  { id: 'c-5', name: 'Sathia', phone: '+91 98450 61234', upiId: 'sathia.aroma@okaxis', subtitle: 'Aroma Bakery', avatarColor: '#EC407A', initials: 'S', isRecent: true },
  { id: 'c-6', name: 'VEERASAMY S', phone: '+91 90081 55421', upiId: 'veerasamy@oksbi', avatarColor: '#0277BD', initials: 'V', isRecent: true },
  { id: 'c-7', name: 'Madhavan K', phone: '+91 98220 91456', upiId: 'madhavan.k@okicici', avatarColor: '#5D4037', initials: 'M', isRecent: true },
  { id: 'c-8', name: 'Ananya Nair', phone: '+91 98201 44512', upiId: 'ananya.nair@okhdfcbank', avatarColor: '#0F9D58', initials: 'A', isRecent: false },
  { id: 'c-9', name: 'Deepika Rao', phone: '+91 96112 40981', upiId: 'deepika.rao@okhdfcbank', avatarColor: '#8E24AA', initials: 'D', isRecent: false },
  { id: 'c-10', name: 'Nikhil Sharma', phone: '+91 98111 77432', upiId: 'nikhil.sharma@oksbi', avatarColor: '#0288D1', initials: 'N', isRecent: false },
  { id: 'c-11', name: 'Pooja Patel', phone: '+91 98250 19843', upiId: 'pooja.patel@okicici', avatarColor: '#E65100', initials: 'P', isRecent: false },
  { id: 'c-12', name: 'Priya Menon', phone: '+91 97410 11890', upiId: 'priyamenon@okaxis', avatarColor: '#00796B', initials: 'P', isRecent: false },
  { id: 'c-13', name: 'Arjun Subramanian', phone: '+91 98401 22319', upiId: 'arjun.sub@oksbi', avatarColor: '#1565C0', initials: 'AS', isRecent: false },
  { id: 'c-14', name: 'Divya Krishnan', phone: '+91 98942 66104', upiId: 'divya.k@okicici', avatarColor: '#C2185B', initials: 'DK', isRecent: false },
  { id: 'c-15', name: 'Suresh Babu', phone: '+91 94421 71092', upiId: 'suresh.babu@okaxis', avatarColor: '#2E7D32', initials: 'SB', isRecent: false },
  { id: 'c-16', name: 'Lakshmi Narayanan', phone: '+91 99440 18372', upiId: 'lakshmi.n@okhdfcbank', avatarColor: '#6A1B9A', initials: 'LN', isRecent: false },
  { id: 'c-17', name: 'Praveen Raj', phone: '+91 97904 51920', upiId: 'praveen.raj@oksbi', avatarColor: '#00838F', initials: 'PR', isRecent: false },
  { id: 'c-18', name: 'Keerthana S', phone: '+91 98430 44812', upiId: 'keerthana.s@okicici', avatarColor: '#D84315', initials: 'KS', isRecent: false },
  { id: 'c-19', name: 'Vigneshwaran M', phone: '+91 90031 67281', upiId: 'vignesh.m@okaxis', avatarColor: '#4527A0', initials: 'VM', isRecent: false },
  { id: 'c-20', name: 'Harini Balasubramanian', phone: '+91 98841 90234', upiId: 'harini.b@okhdfcbank', avatarColor: '#00695C', initials: 'HB', isRecent: false },
  { id: 'c-21', name: 'Sanjay Kumar', phone: '+91 94435 12980', upiId: 'sanjay.k@oksbi', avatarColor: '#283593', initials: 'SK', isRecent: false },
  { id: 'c-22', name: 'Meenakshi Sundaram', phone: '+91 98422 77315', upiId: 'meenakshi@okicici', avatarColor: '#AD1457', initials: 'MS', isRecent: false },
  { id: 'c-23', name: 'Raghu Ram', phone: '+91 97870 61209', upiId: 'raghu.ram@okaxis', avatarColor: '#EF6C00', initials: 'RR', isRecent: false },
  { id: 'c-24', name: 'Nandhini Devi', phone: '+91 99941 33084', upiId: 'nandhini.d@okhdfcbank', avatarColor: '#558B2F', initials: 'ND', isRecent: false },
  { id: 'c-25', name: 'Dinesh Karthik', phone: '+91 98409 88123', upiId: 'dinesh.k@oksbi', avatarColor: '#0277BD', initials: 'DK', isRecent: false },
  { id: 'c-26', name: 'Suganthi R', phone: '+91 82485 55745', upiId: 'suganthi.r@okaxis', avatarColor: '#5D4037', initials: 'SR', isRecent: false },
  { id: 'c-27', name: 'Bala Murugan', phone: '+91 93602 74906', upiId: 'bala.murugan@okicici', avatarColor: '#1B5E20', initials: 'BM', isRecent: false },
  { id: 'c-28', name: 'Kavya Venkat', phone: '+91 85249 79485', upiId: 'kavya.v@okhdfcbank', avatarColor: '#7B1FA2', initials: 'KV', isRecent: false },
  { id: 'c-29', name: 'Sujith Pandian S', phone: '+91 86678 07912', upiId: 'sujith.pandian@oksbi', avatarColor: '#37474F', initials: 'SP', isRecent: false },
  { id: 'c-30', name: 'Gowtham N', phone: '+91 96772 19403', upiId: 'gowtham.n@okaxis', avatarColor: '#00897B', initials: 'GN', isRecent: false },
];

export const INITIAL_MERCHANTS: Merchant[] = [
  { id: 'm-1', name: 'Tata Consultancy', category: 'Technology & Cloud', upiId: 'tcs.enterprise@okaxis', tagline: 'IT Services & Cloud Solutions', badgeColor: '#0052CC', initials: 'TC', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-2', name: 'Reliance Ind.', category: 'Energy & Infra', upiId: 'reliance.corp@okicici', tagline: 'Energy, Petrochemicals & Digital', badgeColor: '#003399', initials: 'RI', verifiedDemo: true, location: 'Mumbai & Pan India' },
  { id: 'm-3', name: 'Infosys', category: 'Technology & Cloud', upiId: 'infosys.fin@okhdfcbank', tagline: 'Enterprise IT & Consulting', badgeColor: '#007CC3', initials: 'IN', verifiedDemo: true, location: 'Bengaluru' },
  { id: 'm-4', name: 'Microsoft India', category: 'Technology & Cloud', upiId: 'microsoft.azure@okaxis', tagline: 'Azure Cloud & Enterprise Licensing', badgeColor: '#00A4EF', initials: 'MS', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-5', name: 'AWS India', category: 'Technology & Cloud', upiId: 'aws.billing@oksbi', tagline: 'Amazon Web Services Cloud Infra', badgeColor: '#FF9900', initials: 'AW', verifiedDemo: true, location: 'Mumbai & Hyderabad' },
  { id: 'm-6', name: 'Indian Oil Corp', category: 'Energy & Infra', upiId: 'indianoil.corp@okaxis', tagline: 'Commercial Fuel & Energy Corp', badgeColor: '#F37021', initials: 'IO', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-7', name: 'Larsen & Toubro', category: 'Energy & Infra', upiId: 'lnt.infra@oksbi', tagline: 'Engineering, EPC & Infrastructure', badgeColor: '#0B3D91', initials: 'LT', verifiedDemo: true, location: 'Mumbai & Chennai' },
  { id: 'm-8', name: 'Google Cloud', category: 'Technology & Cloud', upiId: 'googlecloud@okhdfcbank', tagline: 'Cloud Platform & Workspace Enterprise', badgeColor: '#1A73E8', initials: 'GC', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-9', name: 'Amazon India', category: 'Enterprise Retail', upiId: 'amazon.corp@okicici', tagline: 'Amazon Business & Procurement', badgeColor: '#232F3E', initials: 'AZ', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-10', name: 'Wipro Ltd', category: 'Technology & Cloud', upiId: 'wipro.corp@okhdfcbank', tagline: 'Global IT & Managed Services', badgeColor: '#341F68', initials: 'WP', verifiedDemo: true, location: 'Bengaluru' },
  { id: 'm-11', name: 'Tata Power', category: 'Telecom & Utilities', upiId: 'tatapower.corp@oksbi', tagline: 'Power Generation & Utility Grid', badgeColor: '#1B5E20', initials: 'TP', verifiedDemo: true, location: 'Mumbai & Pan India' },
  { id: 'm-12', name: 'HCLTech', category: 'Technology & Cloud', upiId: 'hcltech.fin@okaxis', tagline: 'Engineering, Cloud & Digital Ops', badgeColor: '#0066B3', initials: 'HC', verifiedDemo: true, location: 'Noida & Chennai' },
  { id: 'm-13', name: 'Mahindra Corp', category: 'Energy & Infra', upiId: 'mahindra.corp@oksbi', tagline: 'Automotive, Mobility & Fleet', badgeColor: '#C8102E', initials: 'MM', verifiedDemo: true, location: 'Mumbai & Chennai' },
  { id: 'm-14', name: 'Apollo Hospitals', category: 'Enterprise Retail', upiId: 'apollohospitals@okicici', tagline: 'Enterprise Healthcare & Diagnostics', badgeColor: '#007B5F', initials: 'AH', verifiedDemo: true, location: 'Chennai & Pan India' },
  { id: 'm-15', name: 'Flipkart B2B', category: 'Enterprise Retail', upiId: 'flipkart.b2b@okaxis', tagline: 'Wholesale Supply & Enterprise Tech', badgeColor: '#2874F0', initials: 'FK', verifiedDemo: true, location: 'Bengaluru' },
  { id: 'm-16', name: 'HDFC ERGO', category: 'Banking & Finance', upiId: 'hdfcergo@okhdfcbank', tagline: 'Corporate Insurance & Risk Solutions', badgeColor: '#004C8F', initials: 'HE', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-17', name: 'Air India', category: 'Aviation & Logistics', upiId: 'airindia.corp@okaxis', tagline: 'Corporate Aviation & Cargo', badgeColor: '#A6192E', initials: 'AI', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-18', name: 'Adani Power', category: 'Energy & Infra', upiId: 'adani.power@oksbi', tagline: 'Power Generation & Grid Supply', badgeColor: '#0D47A1', initials: 'AP', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-19', name: 'Bharti Airtel', category: 'Telecom & Utilities', upiId: 'airtel.business@okicici', tagline: 'Airtel Business & Leased Lines', badgeColor: '#E40000', initials: 'BA', verifiedDemo: true, location: 'Pan India' },
  { id: 'm-20', name: 'Bajaj Finserv', category: 'Banking & Finance', upiId: 'bajajfinserv@oksbi', tagline: 'Corporate Finance & Commercial Credit', badgeColor: '#0072BC', initials: 'BF', verifiedDemo: true, location: 'Pune & Pan India' },
];

export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: 'bank-1',
    bankName: 'HSBC Bank',
    shortName: 'HSBC',
    ifsc: 'HSBC0641002',
    maskedAccount: '002••••9001',
    accountType: 'Savings',
    holderName: 'Karthick',
    branch: '108 Race Course Road, Coimbatore',
    isDefault: true,
    demoBalance: 128376589.87,
    accentColor: '#DB0011',
    upiPinLength: 6,
  },
];

export const INITIAL_UPI_IDS: UpiIdEntry[] = [
  { id: 'upi-1', upiId: 'k.k.x.777.7.xx@okhdfcbank', bankAccountId: 'bank-1', isPrimary: true, handle: '@okhdfcbank' },
  { id: 'upi-2', upiId: 'karthick.hsbc@oksbi', bankAccountId: 'bank-1', isPrimary: false, handle: '@oksbi' },
];

export const INITIAL_UPI_NUMBERS: UpiNumberEntry[] = [
  { id: 'upinum-1', number: '6379791151', linkedBankId: 'bank-1', status: 'active' },
];

export const INITIAL_UPI_LITE: UpiLiteState = {
  enabled: false,
  balance: 0,
  maxBalance: 2000,
  autoTopUpEnabled: false,
  autoTopUpPaused: false,
  autoTopUpThreshold: 200,
  autoTopUpAmount: 500,
  linkedBankId: 'bank-1',
};

const FEATURED_RECENT_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    referenceId: '635012948712',
    counterpartyId: 'c-1',
    counterpartyName: 'malar vizhi',
    counterpartyUpiId: 'malar.vi@okaxis',
    counterpartyPhone: '+91 98421 55102',
    counterpartyInitials: 'Vi',
    counterpartyColor: '#E60000',
    amount: 430,
    direction: 'sent',
    status: 'success',
    sourceType: 'bank',
    bankAccountId: 'bank-1',
    sourceLabel: 'HSBC Bank ••••5366',
    category: 'p2p',
    note: 'Monthly settlement',
    timestamp: '2026-12-15T18:45:00+05:30',
  },
  {
    id: 'tx-104',
    referenceId: '634884726190',
    counterpartyId: 'm-1',
    counterpartyName: 'Tata Consultancy',
    counterpartyUpiId: 'tcs.enterprise@okaxis',
    counterpartyInitials: 'TC',
    counterpartyColor: '#0052CC',
    amount: 1855,
    direction: 'sent',
    status: 'success',
    sourceType: 'bank',
    bankAccountId: 'bank-1',
    sourceLabel: 'HSBC Bank ••••5366',
    category: 'merchant',
    note: 'Enterprise IT billing',
    timestamp: '2026-12-13T19:30:00+05:30',
  },
  {
    id: 'tx-105',
    referenceId: '634272615243',
    counterpartyId: 'c-2',
    counterpartyName: 'Karthick Krishna M S',
    counterpartyUpiId: 'karthick.ms@famapp',
    counterpartyPhone: '+91 94430 88210',
    counterpartyInitials: 'K',
    counterpartyColor: '#7B1FA2',
    amount: 1,
    direction: 'received',
    status: 'success',
    sourceType: 'bank',
    bankAccountId: 'bank-1',
    sourceLabel: 'HSBC Bank ••••5366',
    category: 'p2p',
    sourceApp: 'FamApp',
    timestamp: '2026-12-08T01:38:00+05:30',
  },
  {
    id: 'tx-106',
    referenceId: '634018273645',
    counterpartyId: 'c-2',
    counterpartyName: 'Karthick Krishna M S',
    counterpartyUpiId: 'karthick.ms@famapp',
    counterpartyPhone: '+91 94430 88210',
    counterpartyInitials: 'K',
    counterpartyColor: '#7B1FA2',
    amount: 999,
    direction: 'sent',
    status: 'success',
    sourceType: 'bank',
    bankAccountId: 'bank-1',
    sourceLabel: 'HSBC Bank ••••5366',
    category: 'p2p',
    note: 'Monthly split',
    timestamp: '2026-12-02T21:07:00+05:30',
  },
];

function buildHistoricalTransactions(): Transaction[] {
  const people = INITIAL_CONTACTS;
  const businesses = INITIAL_MERCHANTS;

  const peopleNotes = [
    'Monthly settlement',
    'Invoice share',
    'Trip advance',
    'Dinner split',
    'Family transfer',
    'Project payment',
    'Grocery split',
    'Rent share',
    'Event booking',
    'Quick transfer',
  ];
  const peopleReceivedNotes = [
    'Paid back split',
    'Received transfer',
    'Shared bill return',
    'Settlement received',
    'Trip refund',
  ];
  const merchantNotes = [
    'Enterprise invoice settlement',
    'Cloud & SaaS subscription',
    'Corporate vendor payment',
    'Annual service contract',
    'Infrastructure billing',
    'Procurement settlement',
    'Corporate account payment',
  ];
  const sourceApps = ['Google Pay', 'FamApp', 'PhonePe', 'Paytm', 'BHIM UPI'];

  // Deterministic PRNG (Mulberry32) so totals & entries stay identical on every reload
  let seed = 20261219;
  const rand = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Targets across ALL 800 transactions (including 4 featured entries):
  // - Total count: 800 (640 people = 80%, 160 business = 20%, 0 mobile recharge history)
  // - Includes BOTH debited ('sent') AND credited ('received') across People & Businesses
  // - Total debited ('sent') volume: ₹50,00,000.00 (₹40,00,000 people = 80%, ₹10,00,000 business = 20%)
  // - Status: ALL 'success' (0 pending, 0 failed)
  // - Dates: June 1, 2026 to Dec 19, 2026 (current date)
  const featuredPeopleSent = FEATURED_RECENT_TRANSACTIONS
    .filter((t) => t.category === 'p2p' && t.direction === 'sent' && t.status === 'success')
    .reduce((sum, t) => sum + t.amount, 0);
  const featuredBusinessSent = FEATURED_RECENT_TRANSACTIONS
    .filter((t) => t.category !== 'p2p' && t.direction === 'sent' && t.status === 'success')
    .reduce((sum, t) => sum + t.amount, 0);
  const featuredPeopleSentCount = FEATURED_RECENT_TRANSACTIONS.filter(
    (t) => t.category === 'p2p' && t.direction === 'sent'
  ).length;
  const featuredPeopleReceivedCount = FEATURED_RECENT_TRANSACTIONS.filter(
    (t) => t.category === 'p2p' && t.direction === 'received'
  ).length;
  const featuredBusinessCount = FEATURED_RECENT_TRANSACTIONS.filter(
    (t) => t.category !== 'p2p'
  ).length;

  const peopleSentCount = 480 - featuredPeopleSentCount;       // 478 debited
  const peopleReceivedCount = 160 - featuredPeopleReceivedCount; // 159 credited (total 640 p2p)
  const businessSentCount = 135 - featuredBusinessCount;       // 134 debited
  const businessReceivedCount = 25;                            // 25 credited settlements (total 160 business)

  const peopleCount = peopleSentCount + peopleReceivedCount;   // 637
  const businessCount = businessSentCount + businessReceivedCount; // 159
  const totalCount = peopleCount + businessCount;              // 796 (+4 featured = 800)

  const peopleTargetPaise = Math.round((4000000 - featuredPeopleSent) * 100);
  const businessTargetPaise = Math.round((1000000 - featuredBusinessSent) * 100);

  const distributeAmounts = (count: number, targetPaise: number, minRupees: number, maxRupees: number): number[] => {
    const weights = Array.from({ length: count }, () => {
      const r = rand();
      return r > 0.9 ? 2.8 + rand() * 2.2 : 0.35 + rand() * 1.35;
    });
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const minPaise = minRupees * 100;
    const maxPaise = maxRupees * 100;

    const raw = weights.map((w) => {
      const v = Math.round((w / weightSum) * targetPaise / 1000) * 1000;
      return Math.max(minPaise, Math.min(maxPaise, v));
    });

    let diff = targetPaise - raw.reduce((a, b) => a + b, 0);
    const stepBase = Math.trunc(diff / count / 100) * 100;
    if (stepBase !== 0) {
      for (let i = 0; i < count; i++) {
        raw[i] = Math.max(100, raw[i] + stepBase);
      }
      diff = targetPaise - raw.reduce((a, b) => a + b, 0);
    }
    let idx = count - 1;
    while (diff !== 0 && idx >= 0) {
      const adjust = Math.abs(diff) >= 100 ? Math.sign(diff) * 100 : diff;
      if (raw[idx] + adjust >= 100) {
        raw[idx] += adjust;
        diff -= adjust;
      }
      idx--;
      if (idx < 0 && diff !== 0) {
        raw[count - 1] += diff;
        break;
      }
    }
    return raw.map((p) => Number((p / 100).toFixed(2)));
  };

  const peopleSentAmounts = distributeAmounts(peopleSentCount, peopleTargetPaise, 800, 35000);
  const businessSentAmounts = distributeAmounts(businessSentCount, businessTargetPaise, 700, 32000);

  // Build slot schedule: 4 people slots then 1 business slot (exact 80% / 20% spread)
  const isPersonSlot: boolean[] = [];
  let pRemaining = peopleCount;
  let bRemaining = businessCount;
  for (let i = 0; i < totalCount; i++) {
    const preferBusiness = (i + 1) % 5 === 0;
    if (preferBusiness && bRemaining > 0) {
      isPersonSlot.push(false);
      bRemaining--;
    } else if (pRemaining > 0) {
      isPersonSlot.push(true);
      pRemaining--;
    } else {
      isPersonSlot.push(false);
      bRemaining--;
    }
  }

  // Spread evenly from current date Dec 19, 2026 back to June 1, 2026
  const startMs = new Date('2026-12-19T16:30:00+05:30').getTime();
  const endMs = new Date('2026-06-01T08:30:00+05:30').getTime();
  const span = startMs - endMs;

  const generated: Transaction[] = [];
  let pIdx = 0;
  let pSentIdx = 0;
  let pRecvIdx = 0;
  let bIdx = 0;
  let bSentIdx = 0;
  let bRecvIdx = 0;

  for (let i = 0; i < totalCount; i++) {
    const ratio = i / (totalCount - 1);
    const jitter = Math.round((rand() - 0.5) * 4200000);
    const tsMs = Math.max(endMs, Math.min(startMs, Math.round(startMs - ratio * span + jitter)));
    const timestamp = new Date(tsMs).toISOString();
    const ref = `63${String(4999999999 - i * 197431).slice(0, 10).padStart(10, '0')}`;

    if (isPersonSlot[i]) {
      // Every person gets deterministic round-robin coverage for both credited & debited
      const person = people[pIdx % people.length];
      const wantReceived =
        (pIdx + Math.floor(pIdx / people.length)) % 4 === 1 && pRecvIdx < peopleReceivedCount;
      const isReceived = wantReceived || pSentIdx >= peopleSentCount;
      const amount = isReceived
        ? [250, 450, 600, 850, 1200, 1500, 2100, 3200, 500, 950][pRecvIdx % 10]
        : peopleSentAmounts[pSentIdx];

      generated.push({
        id: `tx-hist-${1000 + i}`,
        referenceId: ref,
        counterpartyId: person.id,
        counterpartyName: person.name,
        counterpartyUpiId: person.upiId,
        counterpartyPhone: person.phone,
        counterpartyInitials: person.initials,
        counterpartyColor: person.avatarColor,
        amount,
        direction: isReceived ? 'received' : 'sent',
        status: 'success',
        sourceType: 'bank',
        bankAccountId: 'bank-1',
        sourceLabel: 'HSBC Bank ••••9001',
        category: 'p2p',
        note: isReceived
          ? peopleReceivedNotes[pRecvIdx % peopleReceivedNotes.length]
          : peopleNotes[pSentIdx % peopleNotes.length],
        sourceApp: isReceived ? sourceApps[pRecvIdx % sourceApps.length] : undefined,
        timestamp,
      });

      if (isReceived) pRecvIdx++;
      else pSentIdx++;
      pIdx++;
    } else {
      const merch = businesses[bIdx % businesses.length];
      const wantReceived =
        (bIdx >= 20 && bIdx < 40) ||
        (bIdx % 7 === 0 && bRecvIdx < businessReceivedCount && bIdx >= 40);
      const isReceived = (wantReceived && bRecvIdx < businessReceivedCount) || bSentIdx >= businessSentCount;
      const amount = isReceived
        ? [49, 99, 149, 220, 350, 499, 120, 185][bRecvIdx % 8]
        : businessSentAmounts[bSentIdx];

      generated.push({
        id: `tx-hist-${1000 + i}`,
        referenceId: ref,
        counterpartyId: merch.id,
        counterpartyName: merch.name,
        counterpartyUpiId: merch.upiId,
        counterpartyInitials: merch.initials,
        counterpartyColor: merch.badgeColor,
        amount,
        direction: isReceived ? 'received' : 'sent',
        status: 'success',
        sourceType: 'bank',
        bankAccountId: 'bank-1',
        sourceLabel: 'HSBC Bank ••••9001',
        category: 'merchant',
        note: isReceived ? 'Vendor rebate / Settlement credit' : merchantNotes[bSentIdx % merchantNotes.length],
        sourceApp: isReceived ? 'Google Pay' : undefined,
        timestamp,
      });

      if (isReceived) bRecvIdx++;
      else bSentIdx++;
      bIdx++;
    }
  }

  return generated.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export const INITIAL_TRANSACTIONS: Transaction[] = [
  ...FEATURED_RECENT_TRANSACTIONS,
  ...buildHistoricalTransactions(),
];

export interface BankCatalogEntry {
  name: string;
  shortName: string;
  ifscPrefix: string;
  color: string;
  logoPath: string;
  popular?: boolean;
  bankFeaturedOrder?: number;
  rupaySupported?: boolean;
  rupayFeaturedOrder?: number;
}

export const INDIAN_BANKS_CATALOG: BankCatalogEntry[] = [
  // Featured & Major Banks on Google Pay
  { name: 'Axis Bank', shortName: 'Axis', ifscPrefix: 'UTIB0', color: '#97144D', logoPath: '/bank-logos/utib.svg', popular: true, bankFeaturedOrder: 4, rupaySupported: true, rupayFeaturedOrder: 1 },
  { name: 'ICICI Bank', shortName: 'ICICI', ifscPrefix: 'ICIC0', color: '#B02A30', logoPath: '/bank-logos/icic.svg', popular: true, bankFeaturedOrder: 3, rupaySupported: true, rupayFeaturedOrder: 2 },
  { name: 'HDFC Bank', shortName: 'HDFC', ifscPrefix: 'HDFC0', color: '#004C8F', logoPath: '/bank-logos/hdfc.svg', popular: true, bankFeaturedOrder: 2, rupaySupported: true, rupayFeaturedOrder: 3 },
  { name: 'State Bank of India', shortName: 'SBI', ifscPrefix: 'SBIN0', color: '#00A9E0', logoPath: '/bank-logos/sbin.svg', popular: true, bankFeaturedOrder: 1, rupaySupported: true, rupayFeaturedOrder: 4 },
  { name: 'Punjab National Bank', shortName: 'PNB', ifscPrefix: 'PUNB0', color: '#9E173B', logoPath: '/bank-logos/punb.svg', rupaySupported: true, rupayFeaturedOrder: 5 },
  { name: 'Bank of Baroda', shortName: 'BOB', ifscPrefix: 'BARB0', color: '#F15A29', logoPath: '/bank-logos/barb.svg', popular: true, bankFeaturedOrder: 6, rupaySupported: true, rupayFeaturedOrder: 6 },
  { name: 'Kotak Mahindra Bank', shortName: 'Kotak', ifscPrefix: 'KKBK0', color: '#ED1C24', logoPath: '/bank-logos/kkbk.svg', popular: true, bankFeaturedOrder: 5, rupaySupported: true },

  // All Public, Private, Small Finance, Payments, Cooperative & Gramin Banks on Google Pay
  { name: 'Airtel Payments Bank', shortName: 'AIRP', ifscPrefix: 'AIRP0', color: '#E40000', logoPath: '/bank-logos/airp.svg' },
  { name: 'Andhra Pradesh Grameena Vikas Bank', shortName: 'APGVB', ifscPrefix: 'APGV0', color: '#005AA7', logoPath: '/bank-logos/apgvb.png' },
  { name: 'Andhra Pragathi Grameena Bank', shortName: 'APGB', ifscPrefix: 'APGB0', color: '#1B5E9E', logoPath: '/bank-logos/apgvb.png' },
  { name: 'AP Mahesh Co-operative Urban Bank', shortName: 'APMCB', ifscPrefix: 'APMC0', color: '#0B4DA2', logoPath: '/bank-logos/apmahesh.png' },
  { name: 'AU Small Finance Bank', shortName: 'AU', ifscPrefix: 'AUBL0', color: '#EF6719', logoPath: '/bank-logos/aubl.svg', rupaySupported: true },
  { name: 'Bandhan Bank', shortName: 'BDBL', ifscPrefix: 'BDBL0', color: '#0B4DA2', logoPath: '/bank-logos/bdbl.svg', rupaySupported: true },
  { name: 'Bank of America', shortName: 'BOFA', ifscPrefix: 'BOFA0', color: '#012169', logoPath: '/bank-logos/bofa.svg' },
  { name: 'Bank of India', shortName: 'BOI', ifscPrefix: 'BKID0', color: '#F37021', logoPath: '/bank-logos/bkid.svg', rupaySupported: true },
  { name: 'Bank of Maharashtra', shortName: 'MAHB', ifscPrefix: 'MAHB0', color: '#0072BC', logoPath: '/bank-logos/mahb.svg', rupaySupported: true },
  { name: 'Barclays Bank', shortName: 'BARC', ifscPrefix: 'BARC0', color: '#00AEEF', logoPath: '/bank-logos/barc.svg' },
  { name: 'Canara Bank', shortName: 'Canara', ifscPrefix: 'CNRB0', color: '#0091D5', logoPath: '/bank-logos/cnrb.svg', rupaySupported: true },
  { name: 'Capital Small Finance Bank', shortName: 'CLBL', ifscPrefix: 'CLBL0', color: '#1E3C72', logoPath: '/bank-logos/clbl.svg' },
  { name: 'Central Bank of India', shortName: 'CBI', ifscPrefix: 'CBIN0', color: '#005AA7', logoPath: '/bank-logos/cbin.svg', rupaySupported: true },
  { name: 'Citibank', shortName: 'CITI', ifscPrefix: 'CITI0', color: '#003B70', logoPath: '/bank-logos/citi.svg' },
  { name: 'City Union Bank', shortName: 'CUB', ifscPrefix: 'CIUB0', color: '#2E3192', logoPath: '/bank-logos/ciub.svg', rupaySupported: true },
  { name: 'CSB Bank', shortName: 'CSB', ifscPrefix: 'CSBK0', color: '#004A8F', logoPath: '/bank-logos/csbk.svg', rupaySupported: true },
  { name: 'DBS Bank India', shortName: 'DBS', ifscPrefix: 'DBSS0', color: '#D71920', logoPath: '/bank-logos/dbss.svg' },
  { name: 'DCB Bank', shortName: 'DCB', ifscPrefix: 'DCBL0', color: '#1B4F9C', logoPath: '/bank-logos/dcbl.svg', rupaySupported: true },
  { name: 'Deutsche Bank', shortName: 'DEUT', ifscPrefix: 'DEUT0', color: '#0018A8', logoPath: '/bank-logos/deut.svg' },
  { name: 'Dhanlaxmi Bank', shortName: 'DLX', ifscPrefix: 'DLXB0', color: '#6B1F7C', logoPath: '/bank-logos/dlxb.svg', rupaySupported: true },
  { name: 'Equitas Small Finance Bank', shortName: 'Equitas', ifscPrefix: 'ESFB0', color: '#1E3C72', logoPath: '/bank-logos/esfb.svg', rupaySupported: true },
  { name: 'ESAF Small Finance Bank', shortName: 'ESAF', ifscPrefix: 'ESMF0', color: '#004A8F', logoPath: '/bank-logos/esmf.svg', rupaySupported: true },
  { name: 'Federal Bank', shortName: 'Federal', ifscPrefix: 'FDRL0', color: '#004A8F', logoPath: '/bank-logos/fdrl.svg', rupaySupported: true },
  { name: 'Fino Payments Bank', shortName: 'FINO', ifscPrefix: 'FINO0', color: '#1B4F9C', logoPath: '/bank-logos/fino.svg' },
  { name: 'Gujarat State Co-operative Bank', shortName: 'GSCB', ifscPrefix: 'GSCB0', color: '#0054A6', logoPath: '/bank-logos/gscb.png' },
  { name: 'HSBC Bank', shortName: 'HSBC', ifscPrefix: 'HSBC0', color: '#DB0011', logoPath: '/bank-logos/hsbc.svg', rupaySupported: true },
  { name: 'IDBI Bank', shortName: 'IDBI', ifscPrefix: 'IBKL0', color: '#007B5F', logoPath: '/bank-logos/ibkl.svg', rupaySupported: true },
  { name: 'IDFC FIRST Bank', shortName: 'IDFC', ifscPrefix: 'IDFB0', color: '#9D1D27', logoPath: '/bank-logos/idfb.svg', rupaySupported: true },
  { name: 'India Post Payments Bank', shortName: 'IPPB', ifscPrefix: 'IPOS0', color: '#9E1B32', logoPath: '/bank-logos/ipos.svg' },
  { name: 'Indian Bank', shortName: 'Indian Bank', ifscPrefix: 'IDIB0', color: '#0054A6', logoPath: '/bank-logos/idib.svg', rupaySupported: true },
  { name: 'Indian Overseas Bank', shortName: 'IOB', ifscPrefix: 'IOBA0', color: '#0089D0', logoPath: '/bank-logos/ioba.svg', rupaySupported: true },
  { name: 'IndusInd Bank', shortName: 'IndusInd', ifscPrefix: 'INDB0', color: '#8E1F26', logoPath: '/bank-logos/indb.svg', rupaySupported: true },
  { name: 'Jammu & Kashmir Bank', shortName: 'JKB', ifscPrefix: 'JAKA0', color: '#0E4C92', logoPath: '/bank-logos/jaka.svg', rupaySupported: true },
  { name: 'Jana Small Finance Bank', shortName: 'Jana', ifscPrefix: 'JSFB0', color: '#004B87', logoPath: '/bank-logos/jsfb.svg', rupaySupported: true },
  { name: 'Janata Sahakari Bank Pune', shortName: 'JSBP', ifscPrefix: 'JSBP0', color: '#005BAA', logoPath: '/bank-logos/janata.png' },
  { name: 'Jio Payments Bank', shortName: 'JioPB', ifscPrefix: 'JIOP0', color: '#0F4C9C', logoPath: '/bank-logos/jiop.svg' },
  { name: 'Kalupur Commercial Co-operative Bank', shortName: 'Kalupur', ifscPrefix: 'KCCB0', color: '#1B4F9C', logoPath: '/bank-logos/kalupur.png' },
  { name: 'Karnataka Bank', shortName: 'KBL', ifscPrefix: 'KARB0', color: '#6D1D7C', logoPath: '/bank-logos/karb.svg', rupaySupported: true },
  { name: 'Karnataka Gramin Bank', shortName: 'KGB', ifscPrefix: 'PKGB0', color: '#005BAA', logoPath: '/bank-logos/kgb.png' },
  { name: 'Karur Vysya Bank', shortName: 'KVB', ifscPrefix: 'KVBL0', color: '#1B7F3A', logoPath: '/bank-logos/kvbl.svg', rupaySupported: true },
  { name: 'Kerala Gramin Bank', shortName: 'KeralaGB', ifscPrefix: 'KLGB0', color: '#0072BC', logoPath: '/bank-logos/keralagb.png' },
  { name: 'Maharashtra Gramin Bank', shortName: 'MGB', ifscPrefix: 'MAHG0', color: '#0072BC', logoPath: '/bank-logos/mahagramin.png' },
  { name: 'Nainital Bank', shortName: 'NTBL', ifscPrefix: 'NTBL0', color: '#0054A6', logoPath: '/bank-logos/ntbl.svg' },
  { name: 'NKGSB Co-operative Bank', shortName: 'NKGSB', ifscPrefix: 'NKGS0', color: '#1B4F9C', logoPath: '/bank-logos/nkgsb.png' },
  { name: 'NSDL Payments Bank', shortName: 'NSDL', ifscPrefix: 'NSPB0', color: '#005BAA', logoPath: '/bank-logos/nsdl.png' },
  { name: 'Paytm Payments Bank', shortName: 'PPBL', ifscPrefix: 'PYTM0', color: '#00BAF2', logoPath: '/bank-logos/pytm.svg' },
  { name: 'Punjab & Sind Bank', shortName: 'PSB', ifscPrefix: 'PSIB0', color: '#137333', logoPath: '/bank-logos/psib.svg', rupaySupported: true },
  { name: 'RBL Bank', shortName: 'RBL', ifscPrefix: 'RATN0', color: '#213B8C', logoPath: '/bank-logos/ratn.svg', rupaySupported: true },
  { name: 'Saraswat Co-operative Bank', shortName: 'Saraswat', ifscPrefix: 'SRCB0', color: '#0B4DA2', logoPath: '/bank-logos/saraswat.jpg', rupaySupported: true },
  { name: 'SBM Bank India', shortName: 'SBM', ifscPrefix: 'STCB0', color: '#0054A6', logoPath: '/bank-logos/stcb.svg', rupaySupported: true },
  { name: 'Shivalik Small Finance Bank', shortName: 'Shivalik', ifscPrefix: 'SMCB0', color: '#0B57D0', logoPath: '/bank-logos/smcb.svg' },
  { name: 'slice Small Finance Bank', shortName: 'slice', ifscPrefix: 'NESF0', color: '#6A1B9A', logoPath: '/bank-logos/nesf.svg' },
  { name: 'South Indian Bank', shortName: 'SIB', ifscPrefix: 'SIBL0', color: '#8B1A1A', logoPath: '/bank-logos/sibl.svg', rupaySupported: true },
  { name: 'Standard Chartered Bank', shortName: 'SCBL', ifscPrefix: 'SCBL0', color: '#0072AA', logoPath: '/bank-logos/scbl.svg' },
  { name: 'Suryoday Small Finance Bank', shortName: 'Suryoday', ifscPrefix: 'SURY0', color: '#E37400', logoPath: '/bank-logos/sury.svg', rupaySupported: true },
  { name: 'SVC Co-operative Bank', shortName: 'SVC', ifscPrefix: 'SVCB0', color: '#0054A6', logoPath: '/bank-logos/svc.png' },
  { name: 'Tamil Nadu Grama Bank', shortName: 'TNGB', ifscPrefix: 'IDIB0', color: '#0054A6', logoPath: '/bank-logos/tamilnadu.png' },
  { name: 'Tamilnad Mercantile Bank', shortName: 'TMB', ifscPrefix: 'TMBL0', color: '#1B4F9C', logoPath: '/bank-logos/tmbl.svg', rupaySupported: true },
  { name: 'UCO Bank', shortName: 'UCO', ifscPrefix: 'UCBA0', color: '#005BAA', logoPath: '/bank-logos/ucba.svg', rupaySupported: true },
  { name: 'Ujjivan Small Finance Bank', shortName: 'Ujjivan', ifscPrefix: 'UJVN0', color: '#007B5F', logoPath: '/bank-logos/ujvn.svg', rupaySupported: true },
  { name: 'Union Bank of India', shortName: 'UBI', ifscPrefix: 'UBIN0', color: '#E31837', logoPath: '/bank-logos/ubin.svg', rupaySupported: true },
  { name: 'Unity Small Finance Bank', shortName: 'Unity', ifscPrefix: 'UNBA0', color: '#1B4F9C', logoPath: '/bank-logos/unba.svg' },
  { name: 'Utkarsh Small Finance Bank', shortName: 'Utkarsh', ifscPrefix: 'UTKS0', color: '#6D1D7C', logoPath: '/bank-logos/utks.svg', rupaySupported: true },
  { name: 'YES Bank', shortName: 'YES', ifscPrefix: 'YESB0', color: '#005195', logoPath: '/bank-logos/yesb.svg', rupaySupported: true },
];

export const TELECOM_CIRCLES = [
  'Tamil Nadu',
  'Chennai',
  'Karnataka',
  'Maharashtra & Goa',
  'Delhi NCR',
  'Mumbai',
  'Andhra Pradesh & Telangana',
  'Gujarat',
  'Kerala',
  'Kolkata',
  'West Bengal',
];

export const RECHARGE_PLANS: RechargePlan[] = [
  // JIO PLANS
  { id: 'jio-349', operator: 'Jio', category: 'Popular', price: 349, data: 'Unlimited 5G + 2 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'JioTV', 'JioHotstar', 'JioCloud'], perkSummary: 'Unlimited True 5G & JioApps' },
  { id: 'jio-200', operator: 'Jio', category: 'Popular', price: 200, data: 'Unlimited 5G + 30GB', validity: '28 days', calls: 'NA', perks: ['OTT', 'JioTV', 'JioHotstar'], perkSummary: '15 OTT Apps + JioTV Premium' },
  { id: 'jio-399', operator: 'Jio', category: 'Popular', price: 399, data: 'Unlimited 4G + 5G (2.5 GB/day)', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'JioTV', 'JioCloud'], perkSummary: 'Unlimited True 5G' },
  { id: 'jio-299', operator: 'Jio', category: 'Popular', price: 299, data: '1.5 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['JioTV', 'JioCloud'], perkSummary: 'JioTV & JioAICloud' },
  { id: 'jio-249', operator: 'Jio', category: 'Popular', price: 249, data: '1 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['JioTV'], perkSummary: 'JioTV + JioCloud' },
  { id: 'jio-189', operator: 'Jio', category: 'Popular', price: 189, data: '2 GB Total', validity: '28 days', calls: 'Unlimited Calls', sms: '300 SMS', perks: ['JioTV'], perkSummary: 'Affordable Voice + Data' },
  { id: 'jio-666', operator: 'Jio', category: 'Unlimited 4G+5G', price: 666, data: '1.5 GB/day', validity: '70 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['JioTV', 'JioCloud'], perkSummary: '70 Days Value Pack' },
  { id: 'jio-799', operator: 'Jio', category: 'Unlimited 4G+5G', price: 799, data: '1.5 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['JioTV', 'JioCloud'], perkSummary: 'Popular 84 Days Plan' },
  { id: 'jio-859', operator: 'Jio', category: 'Unlimited 4G+5G', price: 859, data: 'Unlimited 5G + 2 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'JioTV', 'JioHotstar'], perkSummary: 'Unlimited True 5G + Hotstar' },
  { id: 'jio-1029', operator: 'Jio', category: 'Unlimited 4G+5G', price: 1029, data: 'Unlimited 5G + 2 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Prime', 'JioTV'], perkSummary: 'Amazon Prime Lite Included' },
  { id: 'jio-19', operator: 'Jio', category: 'Cricket/data', price: 19, data: '1 GB', validity: '1 day', calls: 'NA', perks: ['4G/5G'], perkSummary: '1 Day Data Booster' },
  { id: 'jio-29', operator: 'Jio', category: 'Cricket/data', price: 29, data: '2 GB', validity: '2 days', calls: 'NA', perks: ['4G/5G'], perkSummary: '2 Days Data Booster' },
  { id: 'jio-69', operator: 'Jio', category: 'Cricket/data', price: 69, data: '6 GB', validity: '7 days', calls: 'NA', perks: ['4G/5G'], perkSummary: 'Weekly Data Pack' },
  { id: 'jio-175', operator: 'Jio', category: 'Cricket/data', price: 175, data: '10 GB', validity: '28 days', calls: 'NA', perks: ['OTT', 'SonyLIV', 'ZEE5'], perkSummary: '10 OTT Apps + 10GB Data' },
  { id: 'jio-3599', operator: 'Jio', category: 'Annual', price: 3599, data: 'Unlimited 5G + 2.5 GB/day', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'JioTV', 'JioCloud'], perkSummary: '365 Days Unlimited True 5G' },
  { id: 'jio-3999', operator: 'Jio', category: 'Annual', price: 3999, data: 'Unlimited 5G + 2.5 GB/day', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'FanCode', 'JioTV'], perkSummary: 'FanCode + Unlimited True 5G' },
  { id: 'jio-10', operator: 'Jio', category: 'Top-up', price: 10, data: 'NA', validity: 'NA', calls: '₹7.47 Talktime', perkSummary: 'Standard Talktime' },
  { id: 'jio-100', operator: 'Jio', category: 'Top-up', price: 100, data: 'NA', validity: 'NA', calls: '₹81.75 Talktime', perkSummary: 'Standard Talktime' },

  // AIRTEL PLANS
  { id: 'airtel-349', operator: 'Airtel', category: 'Popular', price: 349, data: 'Unlimited 5G + 1.5 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Xstream', 'Apollo'], perkSummary: 'Unlimited 5G + Airtel Xstream' },
  { id: 'airtel-379', operator: 'Airtel', category: 'Popular', price: 379, data: 'Unlimited 5G + 2 GB/day', validity: '1 month', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Xstream', 'Wynk'], perkSummary: 'Unlimited 5G + Free Hellotunes' },
  { id: 'airtel-299', operator: 'Airtel', category: 'Popular', price: 299, data: '1 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Apollo', 'Hellotunes'], perkSummary: 'Apollo 24|7 + Free Hellotunes' },
  { id: 'airtel-199', operator: 'Airtel', category: 'Popular', price: 199, data: '2 GB Total', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Hellotunes'], perkSummary: 'Basic Voice & Data Pack' },
  { id: 'airtel-409', operator: 'Airtel', category: 'Unlimited 4G+5G', price: 409, data: 'Unlimited 5G + 2.5 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Xstream'], perkSummary: 'Xstream Play 22+ OTTs' },
  { id: 'airtel-859', operator: 'Airtel', category: 'Unlimited 4G+5G', price: 859, data: 'Unlimited 5G + 1.5 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Apollo'], perkSummary: 'RewardsMini + Unlimited 5G' },
  { id: 'airtel-979', operator: 'Airtel', category: 'Unlimited 4G+5G', price: 979, data: 'Unlimited 5G + 2 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Xstream', 'Prime'], perkSummary: 'Airtel Xstream Play (22+ OTTs)' },
  { id: 'airtel-22', operator: 'Airtel', category: 'Cricket/data', price: 22, data: '1 GB', validity: '1 day', calls: 'NA', perks: ['4G/5G'], perkSummary: '1 Day Data Add-on' },
  { id: 'airtel-49', operator: 'Airtel', category: 'Cricket/data', price: 49, data: 'Unlimited (20GB FUP)', validity: '1 day', calls: 'NA', perks: ['Cricket'], perkSummary: '1 Day Unlimited Data' },
  { id: 'airtel-149', operator: 'Airtel', category: 'Cricket/data', price: 149, data: '1 GB', validity: 'Existing', calls: 'NA', perks: ['Xstream'], perkSummary: 'Xstream Play 22+ OTTs (30D)' },
  { id: 'airtel-1999', operator: 'Airtel', category: 'Annual', price: 1999, data: '24 GB Total', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Apollo'], perkSummary: 'Annual Voice + Data Pack' },
  { id: 'airtel-3599', operator: 'Airtel', category: 'Annual', price: 3599, data: 'Unlimited 5G + 2 GB/day', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Xstream'], perkSummary: 'Annual Unlimited 5G Plan' },
  { id: 'airtel-50', operator: 'Airtel', category: 'Top-up', price: 50, data: 'NA', validity: 'NA', calls: '₹39.37 Talktime', perkSummary: 'Standard Talktime' },

  // VI (VODAFONE IDEA) PLANS
  { id: 'vi-435', operator: 'Vi', category: 'Unlimited 4G+5G', price: 435, data: 'Unlimited', validity: '28 days', calls: 'Unlimited', sms: '100 SMS/day', perks: ['94', 'Binge', 'Spotify Pro'], perkSummary: 'Spotify Pro' },
  { id: 'vi-349', operator: 'Vi', category: 'Popular', price: 349, data: '1.5 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Binge', 'Rollover', 'ViMovies'], perkSummary: 'Binge All Night + Weekend Rollover' },
  { id: 'vi-365', operator: 'Vi', category: 'Popular', price: 365, data: '2 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['5G', 'Binge', 'Rollover'], perkSummary: 'Half-Day Unlimited Data' },
  { id: 'vi-299', operator: 'Vi', category: 'Popular', price: 299, data: '1 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['ViMovies'], perkSummary: 'Vi Movies & TV Access' },
  { id: 'vi-199', operator: 'Vi', category: 'Popular', price: 199, data: '2 GB Total', validity: '28 days', calls: 'Unlimited Calls', sms: '300 SMS', perkSummary: 'Entry Voice + Data Plan' },
  { id: 'vi-579', operator: 'Vi', category: 'Unlimited 4G+5G', price: 579, data: '1.5 GB/day', validity: '56 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Binge', 'Rollover'], perkSummary: 'Hero Unlimited 56 Days' },
  { id: 'vi-859', operator: 'Vi', category: 'Unlimited 4G+5G', price: 859, data: '1.5 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Binge', 'Rollover'], perkSummary: 'Night Free Data + Rollover' },
  { id: 'vi-996', operator: 'Vi', category: 'Unlimited 4G+5G', price: 996, data: '2 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Prime', 'Binge'], perkSummary: 'Amazon Prime Lite + Hero' },
  { id: 'vi-26', operator: 'Vi', category: 'Cricket/data', price: 26, data: '1.5 GB', validity: '1 day', calls: 'NA', perks: ['4G'], perkSummary: '1 Day Data Add-on' },
  { id: 'vi-95', operator: 'Vi', category: 'Cricket/data', price: 95, data: '4 GB', validity: '14 days', calls: 'NA', perks: ['SonyLIV'], perkSummary: 'SonyLIV Mobile + 4GB' },
  { id: 'vi-3499', operator: 'Vi', category: 'Annual', price: 3499, data: '1.5 GB/day', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Binge', 'Rollover'], perkSummary: 'Annual Hero Unlimited' },
  { id: 'vi-50', operator: 'Vi', category: 'Top-up', price: 50, data: 'NA', validity: 'NA', calls: '₹39.37 Talktime', perkSummary: 'Standard Talktime' },

  // BSNL PLANS
  { id: 'bsnl-173', operator: 'BSNL', category: 'Popular', price: 173.9, data: '2 GB/day', validity: '28 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G', 'BSNL'], perkSummary: 'Value Voice + Daily Data' },
  { id: 'bsnl-199', operator: 'BSNL', category: 'Popular', price: 199, data: '2 GB/day', validity: '30 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G'], perkSummary: 'Full 30 Days Unlimited' },
  { id: 'bsnl-147', operator: 'BSNL', category: 'Popular', price: 147, data: '10 GB Total', validity: '30 days', calls: 'Unlimited Calls', perks: ['BSNL'], perkSummary: 'BSNL Tunes + 10GB Data' },
  { id: 'bsnl-229', operator: 'BSNL', category: 'Popular', price: 229, data: '2 GB/day', validity: '1 month', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['Gaming'], perkSummary: 'Calendar Month Validity' },
  { id: 'bsnl-485', operator: 'BSNL', category: 'Unlimited 4G+5G', price: 485, data: '1.5 GB/day', validity: '82 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G'], perkSummary: '82 Days Budget Plan' },
  { id: 'bsnl-599', operator: 'BSNL', category: 'Unlimited 4G+5G', price: 599, data: '3 GB/day', validity: '84 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G', 'Zing'], perkSummary: 'High Data 3GB/day Pack' },
  { id: 'bsnl-16', operator: 'BSNL', category: 'Cricket/data', price: 16, data: '2 GB', validity: '1 day', calls: 'NA', perks: ['4G'], perkSummary: '1 Day Data Pack' },
  { id: 'bsnl-98', operator: 'BSNL', category: 'Cricket/data', price: 98, data: '2 GB/day', validity: '18 days', calls: 'NA', perks: ['4G'], perkSummary: '18 Days Data Voucher' },
  { id: 'bsnl-1999', operator: 'BSNL', category: 'Annual', price: 1999, data: '600 GB Total', validity: '365 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G'], perkSummary: 'Annual 600GB Mega Pack' },
  { id: 'bsnl-2399', operator: 'BSNL', category: 'Annual', price: 2399, data: '2 GB/day', validity: '395 days', calls: 'Unlimited Calls', sms: '100 SMS/day', perks: ['4G'], perkSummary: '395 Days Super Annual' },
  { id: 'bsnl-10', operator: 'BSNL', category: 'Top-up', price: 10, data: 'NA', validity: 'NA', calls: '₹7.47 Talktime', perkSummary: 'Standard Talktime' },
  { id: 'bsnl-100', operator: 'BSNL', category: 'Top-up', price: 100, data: 'NA', validity: 'NA', calls: '₹81.75 Talktime', perkSummary: 'Standard Talktime' },
];

export const BILL_CATEGORIES: {
  id: BillCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
}[] = [
    { id: 'electricity', label: 'Electricity', shortLabel: 'Electricity', description: 'Pay state power boards & utilities', accent: '#0B57D0' },
    { id: 'dth', label: 'DTH / Cable TV', shortLabel: 'DTH / Cable TV', description: 'Tata Play, Airtel Digital TV & more', accent: '#0B57D0' },
    { id: 'fastag', label: 'FASTag recharge', shortLabel: 'FASTag', description: 'Instant highway toll tag top-up', accent: '#0B57D0' },
    { id: 'broadband', label: 'Broadband', shortLabel: 'Broadband', description: 'JioFiber, Airtel Xstream, ACT', accent: '#0B57D0' },
    { id: 'water', label: 'Water', shortLabel: 'Water', description: 'Municipal & Jal Board water bills', accent: '#0B57D0' },
    { id: 'gas', label: 'Piped Gas', shortLabel: 'Gas', description: 'MGL, IGL, Adani & PNG gas', accent: '#0B57D0' },
    { id: 'postpaid', label: 'Postpaid Mobile', shortLabel: 'Postpaid', description: 'Monthly cellular postpaid bills', accent: '#0B57D0' },
    { id: 'insurance', label: 'Insurance', shortLabel: 'Insurance', description: 'LIC, health & term policy renewals', accent: '#0B57D0' },
    { id: 'loan', label: 'Loan Repayment', shortLabel: 'Loan EMI', description: 'Home, personal & consumer EMIs', accent: '#0B57D0' },
    { id: 'municipal', label: 'Municipal Services', shortLabel: 'Municipal', description: 'Property tax & civic body dues', accent: '#0B57D0' },
  ];

export const BILL_PROVIDERS: BillProvider[] = [
  { id: 'bp-elec-1', name: 'TANGEDCO (Tamil Nadu Electricity)', category: 'electricity', stateOrRegion: 'Tamil Nadu', fieldLabel: 'Consumer Number', fieldPlaceholder: 'e.g. 091020304050', fieldPattern: '^[0-9]{8,14}$', sampleId: '091020304050', shortCode: 'TN' },
  { id: 'bp-elec-2', name: 'BESCOM (Bangalore Electricity)', category: 'electricity', stateOrRegion: 'Karnataka', fieldLabel: 'Account ID', fieldPlaceholder: 'e.g. 5920184712', fieldPattern: '^[0-9]{8,12}$', sampleId: '5920184712', shortCode: 'BE' },
  { id: 'bp-elec-3', name: 'MSEDCL (Mahavitaran)', category: 'electricity', stateOrRegion: 'Maharashtra', fieldLabel: 'Consumer Number', fieldPlaceholder: 'e.g. 170012345678', fieldPattern: '^[0-9]{10,12}$', sampleId: '170012345678', shortCode: 'MS' },
  { id: 'bp-elec-4', name: 'Tata Power - Mumbai', category: 'electricity', stateOrRegion: 'Mumbai', fieldLabel: 'Consumer Number', fieldPlaceholder: 'e.g. 900123456789', fieldPattern: '^[0-9]{10,12}$', sampleId: '900123456789', shortCode: 'TP' },

  { id: 'bp-water-1', name: 'Chennai Metro Water (CMWSSB)', category: 'water', stateOrRegion: 'Chennai', fieldLabel: 'CMC Number', fieldPlaceholder: 'e.g. 0504100234', fieldPattern: '^[A-Za-z0-9]{6,12}$', sampleId: '0504100234', shortCode: 'CM' },
  { id: 'bp-water-2', name: 'BWSSB (Bangalore Water)', category: 'water', stateOrRegion: 'Karnataka', fieldLabel: 'RR Number', fieldPlaceholder: 'e.g. W10293847', fieldPattern: '^[A-Za-z0-9]{6,12}$', sampleId: 'W10293847', shortCode: 'BW' },
  { id: 'bp-water-3', name: 'Delhi Jal Board', category: 'water', stateOrRegion: 'Delhi NCR', fieldLabel: 'KNO Number', fieldPlaceholder: 'e.g. 8810293847', fieldPattern: '^[0-9]{8,11}$', sampleId: '8810293847', shortCode: 'DJ' },

  { id: 'bp-gas-1', name: 'Mahanagar Gas (MGL)', category: 'gas', stateOrRegion: 'Mumbai', fieldLabel: 'CA Number', fieldPlaceholder: 'e.g. 1000294810', fieldPattern: '^[0-9]{8,12}$', sampleId: '1000294810', shortCode: 'MG' },
  { id: 'bp-gas-2', name: 'Indraprastha Gas (IGL)', category: 'gas', stateOrRegion: 'Delhi NCR', fieldLabel: 'BP Number', fieldPlaceholder: 'e.g. 4000192837', fieldPattern: '^[0-9]{8,12}$', sampleId: '4000192837', shortCode: 'IG' },
  { id: 'bp-gas-3', name: 'Adani Total Gas', category: 'gas', stateOrRegion: 'Pan India', fieldLabel: 'Customer ID', fieldPlaceholder: 'e.g. 3019284756', fieldPattern: '^[0-9]{8,12}$', sampleId: '3019284756', shortCode: 'AG' },

  { id: 'bp-bb-1', name: 'Airtel Xstream Fiber', category: 'broadband', stateOrRegion: 'Pan India', fieldLabel: 'DSL / Landline Number', fieldPlaceholder: 'e.g. 04441293847', fieldPattern: '^[0-9]{8,12}$', sampleId: '04441293847', shortCode: 'AX' },
  { id: 'bp-bb-2', name: 'JioFiber Postpaid', category: 'broadband', stateOrRegion: 'Pan India', fieldLabel: 'JioFiber Service ID', fieldPlaceholder: 'e.g. 299182736455', fieldPattern: '^[0-9]{10,14}$', sampleId: '299182736455', shortCode: 'JF' },
  { id: 'bp-bb-3', name: 'ACT Fibernet', category: 'broadband', stateOrRegion: 'South & NCR', fieldLabel: 'Account Number', fieldPlaceholder: 'e.g. 102938475612', fieldPattern: '^[0-9]{8,14}$', sampleId: '102938475612', shortCode: 'AC' },

  { id: 'bp-dth-1', name: 'Tata Play DTH', category: 'dth', stateOrRegion: 'Pan India', fieldLabel: 'Subscriber ID', fieldPlaceholder: 'e.g. 1192837465', fieldPattern: '^[0-9]{10}$', sampleId: '1192837465', shortCode: 'TP' },
  { id: 'bp-dth-2', name: 'Sun Direct DTH', category: 'dth', stateOrRegion: 'South India', fieldLabel: 'Smart Card Number', fieldPlaceholder: 'e.g. 41102938475', fieldPattern: '^[0-9]{10,12}$', sampleId: '41102938475', shortCode: 'SD' },
  { id: 'bp-dth-3', name: 'Airtel Digital TV', category: 'dth', stateOrRegion: 'Pan India', fieldLabel: 'Customer ID', fieldPlaceholder: 'e.g. 3019283746', fieldPattern: '^[0-9]{10}$', sampleId: '3019283746', shortCode: 'AD' },

  { id: 'bp-ft-1', name: 'ICICI Bank FASTag', category: 'fastag', stateOrRegion: 'NHAI Pan India', fieldLabel: 'Vehicle Registration No.', fieldPlaceholder: 'e.g. TN09AB1234', fieldPattern: '^[A-Za-z0-9]{6,12}$', sampleId: 'TN09AB1234', shortCode: 'IF' },
  { id: 'bp-ft-2', name: 'HDFC Bank FASTag', category: 'fastag', stateOrRegion: 'NHAI Pan India', fieldLabel: 'Vehicle Registration No.', fieldPlaceholder: 'e.g. KA01CD5678', fieldPattern: '^[A-Za-z0-9]{6,12}$', sampleId: 'KA01CD5678', shortCode: 'HF' },
  { id: 'bp-ft-3', name: 'SBI FASTag', category: 'fastag', stateOrRegion: 'NHAI Pan India', fieldLabel: 'Vehicle Registration No.', fieldPlaceholder: 'e.g. MH02EF9012', fieldPattern: '^[A-Za-z0-9]{6,12}$', sampleId: 'MH02EF9012', shortCode: 'SF' },

  { id: 'bp-pp-1', name: 'Airtel Postpaid', category: 'postpaid', stateOrRegion: 'Pan India', fieldLabel: 'Mobile Number', fieldPlaceholder: 'e.g. 6379791151', fieldPattern: '^[6-9][0-9]{9}$', sampleId: '6379791151', shortCode: 'AP' },
  { id: 'bp-pp-2', name: 'Jio Postpaid', category: 'postpaid', stateOrRegion: 'Pan India', fieldLabel: 'Mobile Number', fieldPlaceholder: 'e.g. 9842155102', fieldPattern: '^[6-9][0-9]{9}$', sampleId: '9842155102', shortCode: 'JP' },
  { id: 'bp-pp-3', name: 'Vi Postpaid', category: 'postpaid', stateOrRegion: 'Pan India', fieldLabel: 'Mobile Number', fieldPlaceholder: 'e.g. 9789033289', fieldPattern: '^[6-9][0-9]{9}$', sampleId: '9789033289', shortCode: 'VP' },

  { id: 'bp-ins-1', name: 'LIC of India', category: 'insurance', stateOrRegion: 'Pan India', fieldLabel: 'Policy Number', fieldPlaceholder: 'e.g. 361029384', fieldPattern: '^[0-9]{8,12}$', sampleId: '361029384', shortCode: 'LC' },
  { id: 'bp-ins-2', name: 'HDFC Life Insurance', category: 'insurance', stateOrRegion: 'Pan India', fieldLabel: 'Policy Number', fieldPlaceholder: 'e.g. 20192837', fieldPattern: '^[0-9]{8,12}$', sampleId: '20192837', shortCode: 'HL' },
  { id: 'bp-ins-3', name: 'Star Health Insurance', category: 'insurance', stateOrRegion: 'Pan India', fieldLabel: 'Policy Number', fieldPlaceholder: 'e.g. P1122334455', fieldPattern: '^[A-Za-z0-9]{8,14}$', sampleId: 'P1122334455', shortCode: 'SH' },

  { id: 'bp-loan-1', name: 'Bajaj Finserv EMI', category: 'loan', stateOrRegion: 'Pan India', fieldLabel: 'Loan Account Number', fieldPlaceholder: 'e.g. 402192837465', fieldPattern: '^[A-Za-z0-9]{8,16}$', sampleId: '402192837465', shortCode: 'BF' },
  { id: 'bp-loan-2', name: 'HDFC Home Loans', category: 'loan', stateOrRegion: 'Pan India', fieldLabel: 'Loan Account Number', fieldPlaceholder: 'e.g. 601928374', fieldPattern: '^[0-9]{8,14}$', sampleId: '601928374', shortCode: 'HH' },
  { id: 'bp-loan-3', name: 'HSBC Personal Loan', category: 'loan', stateOrRegion: 'Pan India', fieldLabel: 'Loan Account Number', fieldPlaceholder: 'e.g. 142010293847', fieldPattern: '^[0-9]{10,14}$', sampleId: '142010293847', shortCode: 'HS' },

  { id: 'bp-mun-1', name: 'Greater Chennai Corporation', category: 'municipal', stateOrRegion: 'Chennai', fieldLabel: 'Property Assessment No.', fieldPlaceholder: 'e.g. 0504100234', fieldPattern: '^[A-Za-z0-9]{6,14}$', sampleId: '0504100234', shortCode: 'GC' },
  { id: 'bp-mun-2', name: 'BBMP Property Tax', category: 'municipal', stateOrRegion: 'Bengaluru', fieldLabel: 'SAS Application No.', fieldPlaceholder: 'e.g. SAS202619283', fieldPattern: '^[A-Za-z0-9]{6,14}$', sampleId: 'SAS202619283', shortCode: 'BB' },
  { id: 'bp-mun-3', name: 'BMC Property Tax', category: 'municipal', stateOrRegion: 'Mumbai', fieldLabel: 'Property Account No.', fieldPlaceholder: 'e.g. GX102938475', fieldPattern: '^[A-Za-z0-9]{6,14}$', sampleId: 'GX102938475', shortCode: 'BC' },
];

export const INITIAL_MANDATES: AutopayMandate[] = [
  {
    id: 'ap-1',
    merchantName: 'Microsoft Azure',
    merchantUpiId: 'microsoft.azure@okaxis',
    category: 'Subscription',
    amount: 2499,
    frequency: 'Monthly',
    startDate: '2025-08-05',
    endDate: '2028-08-05',
    nextDebitDate: '2027-01-05',
    status: 'live',
    bankAccountId: 'bank-1',
    initials: 'MS',
    color: '#00A4EF',
    mandateRef: 'UMRN89201948102',
  },
  {
    id: 'ap-2',
    merchantName: 'TANGEDCO Electricity',
    merchantUpiId: 'tangedco@oksbi',
    category: 'Electricity',
    amount: 3000,
    isMaxAmount: true,
    frequency: 'Monthly',
    startDate: '2026-01-10',
    endDate: '2029-01-10',
    nextDebitDate: '2027-01-10',
    status: 'live',
    bankAccountId: 'bank-1',
    initials: 'TN',
    color: '#E37400',
    mandateRef: 'UMRN77201839401',
  },
  {
    id: 'ap-3',
    merchantName: 'Airtel Postpaid',
    merchantUpiId: 'airtel@okicici',
    category: 'Mobile',
    amount: 699,
    isMaxAmount: true,
    frequency: 'Monthly',
    startDate: '2026-12-15',
    endDate: '2028-12-15',
    nextDebitDate: '2026-12-20',
    status: 'pending',
    bankAccountId: 'bank-1',
    initials: 'AP',
    color: '#E40000',
    mandateRef: 'UMRN99201827364',
  },
  {
    id: 'ap-4',
    merchantName: 'Bajaj Finserv EMI',
    merchantUpiId: 'bajaj.emi@okaxis',
    category: 'EMI',
    amount: 2499,
    frequency: 'Monthly',
    startDate: '2025-11-02',
    endDate: '2026-11-02',
    status: 'completed',
    bankAccountId: 'bank-1',
    initials: 'BF',
    color: '#0072BC',
    mandateRef: 'UMRN33102938490',
  },
];

export const INITIAL_OFFERS: RewardOffer[] = [
  {
    id: 'off-1',
    title: 'Flat ₹1,000 cashback on Instant Loan',
    subtitle: 'Apply for a personal loan and get cashback on first EMI',
    merchantOrCategory: 'Credit & Loans',
    rewardText: '₹1,000 Cashback',
    cashbackAmount: 1000,
    validTill: '31 Dec 2026',
    status: 'available',
    targetRoute: '/money',
    code: 'LOAN1000',
    terms: ['Valid on approved personal loan disbursal.', 'Cashback credits directly to linked bank account.'],
    accentColor: '#0B57D0',
  },
  {
    id: 'off-2',
    title: 'Up to ₹50 on Jio / BSNL / Vi Recharge',
    subtitle: 'On mobile recharges ₹199 and above',
    merchantOrCategory: 'Mobile Recharge',
    rewardText: 'Up to ₹50',
    cashbackAmount: 25,
    minSpend: 199,
    validTill: '31 Dec 2026',
    status: 'available',
    targetRoute: '/recharge',
    code: 'RECHARGE50',
    terms: ['Applicable on Prepaid recharges ≥ ₹199.', 'Reward card unlocks automatically upon payment.'],
    accentColor: '#146C2E',
  },
  {
    id: 'off-3',
    title: 'Get ₹121 on inviting friends',
    subtitle: 'When your friend makes their first UPI payment',
    merchantOrCategory: 'Referrals',
    rewardText: '₹121 Cashback',
    cashbackAmount: 121,
    validTill: '15 Jan 2027',
    status: 'available',
    targetRoute: '/you',
    code: 'REFER121',
    terms: ['Share your referral link.', 'Reward credits once your friend completes a payment.'],
    accentColor: '#00796B',
  },
  {
    id: 'off-4',
    title: '₹35 Cashback on Electricity Bill',
    subtitle: 'Credited to HSBC Bank ••••5366',
    merchantOrCategory: 'Electricity Bills',
    rewardText: '₹35 Earned',
    cashbackAmount: 35,
    validTill: '10 Dec 2026',
    status: 'redeemed',
    targetRoute: '/bills/electricity',
    code: 'BILL35',
    terms: ['Redeemed reward.'],
    accentColor: '#188038',
  },
];

export const INITIAL_SCRATCH_CARDS: ScratchCard[] = [
  { id: 'sc-1', title: 'Scratch Card', amount: 24, scratched: false, earnedFrom: 'Tata Consultancy', date: '13 Dec' },
  { id: 'sc-2', title: 'Corporate Bonus', amount: 15, scratched: false, earnedFrom: 'Microsoft India', date: '15 Dec' },
  { id: 'sc-3', title: 'Cashback Reward', amount: 35, scratched: true, earnedFrom: 'TANGEDCO Bill Pay', date: '03 Dec' },
  { id: 'sc-4', title: 'Weekly Streak', amount: 18, scratched: true, earnedFrom: 'UPI Transfers', date: '28 Nov' },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'You earned 2 new scratch cards',
    body: 'Scratch them in Rewards to reveal your cashback.',
    timestamp: '2026-12-15T18:46:00+05:30',
    read: false,
    type: 'reward',
    route: '/rewards',
  },
  {
    id: 'notif-2',
    title: 'Received ₹1 from Karthick Krishna M S',
    body: 'Credited to HSBC Bank ••••5366.',
    timestamp: '2026-12-08T01:38:00+05:30',
    read: true,
    type: 'payment',
    route: '/transactions/tx-105',
  },
];

export const INITIAL_SETTINGS: AppSettings = {
  theme: 'light',
  compactDensity: false,
  reduceMotion: false,
  defaultBankAccountId: 'bank-1',
  defaultPaymentNote: '',
  appLockEnabled: false,
  biometricEnabled: true,
  screenPrivacyEnabled: false,
  permissions: {
    camera: true,
    contacts: true,
    location: false,
    notifications: true,
  },
  notifications: {
    payments: true,
    promotional: true,
    recharges: true,
    billReminders: true,
    rewards: true,
    soundAndVibration: true,
  },
};

export const DEMO_QR_CODES: DemoQrPayload[] = [
  {
    id: 'qr-1',
    recipientName: 'Tata Consultancy',
    upiId: 'tcs.enterprise@okaxis',
    category: 'Technology & Cloud',
    suggestedAmount: 2500,
    verifiedDemo: true,
    initials: 'TC',
    color: '#0052CC',
  },
  {
    id: 'qr-2',
    recipientName: 'Reliance Ind.',
    upiId: 'reliance.corp@okicici',
    category: 'Energy & Infra',
    suggestedAmount: 4200,
    verifiedDemo: true,
    initials: 'RI',
    color: '#003399',
  },
  {
    id: 'qr-3',
    recipientName: 'Microsoft India',
    upiId: 'microsoft.azure@okaxis',
    category: 'Cloud & Enterprise',
    suggestedAmount: 3500,
    verifiedDemo: true,
    initials: 'MS',
    color: '#00A4EF',
  },
  {
    id: 'qr-4',
    recipientName: 'malar vizhi',
    upiId: 'malar.vi@okaxis',
    category: 'Personal UPI QR',
    verifiedDemo: true,
    initials: 'Vi',
    color: '#E60000',
  },
];
