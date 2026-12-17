import { Contact } from '../types';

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

  const name = (entry.name?.[0] || `Mobile ${digits}`).trim();
  return { name, phone: digits };
}

export interface UpiLookupResult {
  linked: boolean;
  phone: string;
  name: string;
  upiId?: string;
  bankLabel?: string;
  initials: string;
  avatarColor: string;
  matchedContact?: Contact;
}

const UPI_HANDLES = ['@okhdfcbank', '@oksbi', '@okaxis', '@okicici'];
const BANK_LABELS = ['HDFC Bank', 'State Bank of India', 'Axis Bank', 'ICICI Bank'];
const AVATAR_COLORS = ['#0B57D0', '#7B1FA2', '#00796B', '#C62828', '#1565C0', '#6A1B9A'];

function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Checks whether a 10-digit Indian mobile number is linked to a UPI ID.
 * Matches existing contacts & user's own UPI number first; numbers ending in 00 or 99
 * simulate unregistered mobile numbers so users can test the "not on UPI" state too.
 */
export function lookupPhoneUpiStatus(
  rawPhone: string,
  contacts: Contact[],
  hintName?: string,
  ownPhone = '6379791151',
  ownName = 'Karthick',
  ownUpiId = 'k.k.x.777.7.xx@okhdfcbank'
): UpiLookupResult {
  const digits = rawPhone.replace(/\D/g, '').slice(-10);

  if (digits === ownPhone.replace(/\D/g, '').slice(-10)) {
    return {
      linked: true,
      phone: `+91 ${digits}`,
      name: ownName,
      upiId: ownUpiId,
      bankLabel: 'HSBC Bank',
      initials: toInitials(ownName),
      avatarColor: '#0B7A75',
    };
  }

  const matched = contacts.find((c) => c.phone.replace(/\D/g, '').slice(-10) === digits);
  if (matched) {
    return {
      linked: true,
      phone: matched.phone,
      name: matched.name,
      upiId: matched.upiId,
      bankLabel: 'Verified Bank Account',
      initials: matched.initials,
      avatarColor: matched.avatarColor,
      matchedContact: matched,
    };
  }

  // Numbers ending in 00 or 99 simulate numbers not yet registered on UPI
  if (digits.endsWith('00') || digits.endsWith('99')) {
    const displayName = hintName?.trim() || `+91 ${digits}`;
    return {
      linked: false,
      phone: `+91 ${digits}`,
      name: displayName,
      initials: toInitials(displayName),
      avatarColor: '#5F6368',
    };
  }

  const seed = Number(digits.slice(-4) || '1');
  const handleIdx = seed % UPI_HANDLES.length;
  const colorIdx = seed % AVATAR_COLORS.length;
  const displayName = hintName?.trim() || `UPI User ${digits.slice(-4)}`;
  const slug = hintName
    ? hintName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/^\.+|\.+$/g, '')
    : digits;

  return {
    linked: true,
    phone: `+91 ${digits}`,
    name: displayName,
    upiId: `${slug || digits}${UPI_HANDLES[handleIdx]}`,
    bankLabel: BANK_LABELS[handleIdx],
    initials: toInitials(displayName),
    avatarColor: AVATAR_COLORS[colorIdx],
  };
}
