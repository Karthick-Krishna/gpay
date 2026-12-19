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

export async function pickNativeDeviceContacts(
  multiple = true
): Promise<Array<{ name: string; phone: string }>> {
  const nav = navigator as Navigator & {
    contacts?: {
      select?: (props: string[], opts?: { multiple?: boolean }) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
    };
  };
  if (!nav.contacts?.select) return [];

  const picked = await nav.contacts.select(['name', 'tel'], { multiple });
  if (!picked || picked.length === 0) return [];

  const results: Array<{ name: string; phone: string }> = [];
  const seen = new Set<string>();

  for (const entry of picked) {
    const rawTel = entry.tel?.[0] ?? '';
    const digits = rawTel.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits) || seen.has(digits)) continue;
    seen.add(digits);
    const name = (entry.name?.[0] || '').trim() || `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    results.push({ name, phone: digits });
  }

  return results;
}

export async function pickNativeDeviceContact(): Promise<{ name: string; phone: string } | null> {
  const list = await pickNativeDeviceContacts(false);
  return list[0] ?? null;
}

const AVATAR_PALETTE = [
  '#0B57D0',
  '#188038',
  '#7B1FA2',
  '#E65100',
  '#00796B',
  '#C2185B',
  '#1565C0',
  '#5D4037',
  '#283593',
  '#00838F',
];

export function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(-10);
  if (clean.length !== 10) return digits;
  return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export function buildContactFromDevice(entry: { name: string; phone: string }): Contact {
  const digits = entry.phone.replace(/\D/g, '').slice(-10);
  const displayName = entry.name.trim() || formatIndianPhone(digits);
  const initials = toInitials(displayName);
  const hash = digits.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const avatarColor = AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
  const slug = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 18);
  const upiId = `${slug || 'user'}.${digits.slice(-4)}@okaxis`;

  return {
    id: `device-${digits}`,
    name: displayName,
    phone: formatIndianPhone(digits),
    upiId,
    subtitle: 'Device contact',
    avatarColor,
    initials,
    isRecent: true,
  };
}

export function parseVcfContacts(vcfText: string): Array<{ name: string; phone: string }> {
  const cards = vcfText.split(/BEGIN:VCARD/i);
  const results: Array<{ name: string; phone: string }> = [];
  const seen = new Set<string>();

  for (const card of cards) {
    if (!/END:VCARD/i.test(card)) continue;
    const fnMatch = card.match(/^FN[^:]*:(.*)$/im);
    const nMatch = card.match(/^N[^:]*:(.*)$/im);
    let name = fnMatch?.[1]?.trim() || '';
    if (!name && nMatch?.[1]) {
      const parts = nMatch[1].split(';').map((p) => p.trim()).filter(Boolean);
      name = parts.reverse().join(' ');
    }

    const telMatches = card.match(/^TEL[^:]*:(.*)$/gim) || [];
    for (const telLine of telMatches) {
      const raw = telLine.split(':').slice(1).join(':').trim();
      const digits = raw.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(digits) || seen.has(digits)) continue;
      seen.add(digits);
      results.push({
        name: name || formatIndianPhone(digits),
        phone: digits,
      });
    }
  }

  return results;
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
 * Looks up a 10-digit Indian mobile number against verified local UPI records
 * (user's active UPI numbers, profile phone, and registered UPI contacts).
 * Does not fabricate dummy banking names or fake UPI IDs for unknown numbers.
 */
export function lookupPhoneUpiStatus(
  rawPhone: string,
  contacts: Contact[],
  options?: {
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

  // 3. Unknown number: do not fabricate a fake banking name or UPI ID
  return {
    linked: false,
    phone: `+91 ${digits}`,
    initials: '!',
    avatarColor: '#5F6368',
  };
}
