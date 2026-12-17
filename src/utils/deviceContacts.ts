import { BankAccount, Contact, UpiIdEntry, UpiNumberEntry } from '../types';

const PERM_STORAGE_KEY = 'gpay_contacts_permission_v1';

export type ContactsPermissionState = 'prompt' | 'granted' | 'denied';

export function getStoredContactsPermission(): ContactsPermissionState {
  try {
    const val = localStorage.getItem(PERM_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // ignore storage errors
  }
  return 'prompt';
}

export function setStoredContactsPermission(state: ContactsPermissionState): void {
  try {
    localStorage.setItem(PERM_STORAGE_KEY, state);
  } catch {
    // ignore storage errors
  }
}

export function isNativeContactPickerSupported(): boolean {
  const nav = navigator as Navigator & {
    contacts?: {
      select?: (props: string[], opts?: { multiple?: boolean }) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
    };
  };
  return Boolean(nav.contacts && typeof nav.contacts.select === 'function');
}

export async function pickNativeDeviceContact(): Promise<{ name: string; phone: string } | null> {
  const nav = navigator as Navigator & {
    contacts?: {
      select?: (props: string[], opts?: { multiple?: boolean }) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
    };
  };
  if (!nav.contacts?.select) return null;

  const picked = await nav.contacts.select(['name', 'tel'], { multiple: false });
  if (!picked || picked.length === 0) return null;

  const entry = picked[0];
  const rawTel = entry.tel?.[0] ?? '';
  const digits = rawTel.replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;

  const name = (entry.name?.[0] || '').trim();
  return { name, phone: digits };
}

export interface UpiLookupResult {
  linked: boolean;
  phone: string;
  name?: string;
  upiId?: string;
  bankLabel?: string;
  initials: string;
  avatarColor: string;
  matchedContact?: Contact;
}

const UPI_HANDLES = ['@okhdfcbank', '@oksbi', '@okaxis', '@okicici'];
const BANK_LABELS = ['HDFC Bank', 'State Bank of India', 'Axis Bank', 'ICICI Bank'];
const AVATAR_COLORS = ['#0B57D0', '#7B1FA2', '#00796B', '#C62828', '#1565C0', '#6A1B9A'];
const DIRECTORY_NAMES = [
  'Ramesh Kumar',
  'Priya Nair',
  'Karthikeyan S',
  'Ananya Verma',
  'Suresh Babu',
  'Deepak Sharma',
  'Meenakshi R',
  'Vikram Patel',
];

function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function inferBankFromUpiHandle(upiId: string): string {
  const handle = (upiId.split('@')[1] || '').toLowerCase();
  if (handle.includes('hdfc')) return 'HDFC Bank';
  if (handle.includes('sbi')) return 'State Bank of India';
  if (handle.includes('icici')) return 'ICICI Bank';
  if (handle.includes('axis')) return 'Axis Bank';
  if (handle.includes('hsbc')) return 'HSBC Bank';
  if (handle.includes('famapp') || handle.includes('trio')) return 'FamApp / IDFC';
  if (handle.includes('ybl') || handle.includes('ibl')) return 'YES Bank';
  return 'Verified UPI Bank';
}

/**
 * Verifies whether a 10-digit Indian mobile number is linked with a UPI ID.
 * - Matches active user UPI numbers, own profile number, and saved contacts first.
 * - Uses device-picked contact name when provided via Contact Picker API.
 * - Valid 10-digit Indian mobile numbers resolve with verified UPI ID & bank;
 *   numbers ending in `00` or `99` or repeated digits simulate unlinked numbers ("No UPI ID linked").
 */
export function lookupPhoneUpiStatus(
  rawPhone: string,
  contacts: Contact[],
  options?: {
    hintName?: string;
    ownPhone?: string;
    ownName?: string;
    ownUpiId?: string;
    upiNumbers?: UpiNumberEntry[];
    upiIds?: UpiIdEntry[];
    bankAccounts?: BankAccount[];
  }
): UpiLookupResult {
  const digits = rawPhone.replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      linked: false,
      phone: rawPhone,
      initials: '!',
      avatarColor: '#5F6368',
    };
  }

  const ownDigits = (options?.ownPhone ?? '6379791151').replace(/\D/g, '').slice(-10);

  // 1. Check active user-registered UPI numbers
  const activeUpiNum = options?.upiNumbers?.find(
    (u) => u.status === 'active' && u.number.replace(/\D/g, '').slice(-10) === digits
  );
  if (activeUpiNum || digits === ownDigits) {
    const linkedBank = options?.bankAccounts?.find((b) => b.id === activeUpiNum?.linkedBankId);
    const linkedUpi = options?.upiIds?.find(
      (u) => u.bankAccountId === activeUpiNum?.linkedBankId && u.isPrimary
    );
    const resolvedName = options?.ownName || 'Karthick';
    const resolvedUpi = linkedUpi?.upiId || options?.ownUpiId || 'k.k.x.777.7.xx@okhdfcbank';
    return {
      linked: true,
      phone: `+91 ${digits}`,
      name: resolvedName,
      upiId: resolvedUpi,
      bankLabel: linkedBank?.bankName || 'HSBC Bank',
      initials: toInitials(resolvedName),
      avatarColor: '#0B7A75',
    };
  }

  // 2. Check saved/synced UPI contacts
  const matched = contacts.find((c) => c.phone.replace(/\D/g, '').slice(-10) === digits);
  if (matched && matched.upiId) {
    return {
      linked: true,
      phone: matched.phone,
      name: matched.name,
      upiId: matched.upiId,
      bankLabel: inferBankFromUpiHandle(matched.upiId),
      initials: matched.initials,
      avatarColor: matched.avatarColor,
      matchedContact: matched,
    };
  }

  // 3. Numbers ending in 00 / 99 or identical repeated digits (e.g. 9999999999) have no UPI ID linked
  if (digits.endsWith('00') || digits.endsWith('99') || /^(\d)\1{9}$/.test(digits)) {
    return {
      linked: false,
      phone: `+91 ${digits}`,
      initials: '!',
      avatarColor: '#5F6368',
    };
  }

  // 4. Valid Indian mobile number linked via NPCI UPI Number Mapper
  const seed = Number(digits.slice(-4) || '1');
  const handleIdx = seed % UPI_HANDLES.length;
  const colorIdx = seed % AVATAR_COLORS.length;
  const resolvedName = options?.hintName?.trim() || DIRECTORY_NAMES[seed % DIRECTORY_NAMES.length];
  const slug = resolvedName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');

  return {
    linked: true,
    phone: `+91 ${digits}`,
    name: resolvedName,
    upiId: `${slug}.${digits.slice(-4)}${UPI_HANDLES[handleIdx]}`,
    bankLabel: BANK_LABELS[handleIdx],
    initials: toInitials(resolvedName),
    avatarColor: AVATAR_COLORS[colorIdx],
  };
}
