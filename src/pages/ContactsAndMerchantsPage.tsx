import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreVertical,
  Search,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MerchantCategory, Transaction } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR } from '../utils/format';

const MERCHANT_CATEGORIES: ('All' | MerchantCategory)[] = [
  'All',
  'Technology & Cloud',
  'Telecom & Utilities',
  'Banking & Finance',
  'Energy & Infra',
  'Aviation & Logistics',
  'Enterprise Retail',
];

function formatThreadTimestamp(iso: string): string {
  const d = new Date(iso);
  const datePart = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const timePart = d
    .toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(' ', '')
    .toLowerCase();
  return `${datePart}, ${timePart}`;
}

function formatShortDayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

interface ThreadViewProps {
  id: string;
  name: string;
  subtitle: string;
  initials: string;
  color: string;
  history: Transaction[];
  isBlocked?: boolean;
  onToggleBlock?: () => void;
  notFoundType: 'Contact' | 'Business';
}

const ThreadView: React.FC<ThreadViewProps> = ({
  id,
  name,
  subtitle,
  initials,
  color,
  history,
  isBlocked = false,
  onToggleBlock,
}) => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }, 30);
    return () => clearTimeout(timer);
  }, [id, history.length]);

  const firstName = name.split(' ')[0];

  return (
    <div className="h-dvh bg-[var(--sp-bg)] flex flex-col overflow-hidden">
      {/* Top Conversation Header matching Image 1 */}
      <header className="shrink-0 bg-[var(--sp-bg)] border-b border-[var(--sp-border)]/60 px-2 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] shrink-0"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <ContactAvatar
            initials={initials}
            color={color}
            size="sm"
            className="!h-9 !w-9 !text-base !font-normal"
          />
          <div className="min-w-0 ml-1">
            <h1 className="text-[16px] font-bold text-[var(--sp-text)] truncate leading-snug">
              {name}
            </h1>
            <p className="text-[12px] text-[var(--sp-text-muted)] truncate leading-tight">
              {subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="More options"
          className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] shrink-0"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </header>

      {/* Scrollable Transaction Conversation Timeline */}
      <div className="flex-1 px-4 py-4 space-y-5 overflow-y-auto">
        {history.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--sp-text-muted)]">
            No transactions with {name} yet. Tap Pay below to start.
          </div>
        ) : (
          history.map((tx, idx) => {
            const isSent = tx.direction === 'sent';
            const showScratch = isSent && tx.status === 'success' && tx.amount >= 500;
            const isRecentCard = idx === history.length - 1;

            return (
              <div key={tx.id} className="space-y-3">
                {/* Centered Curved-Line Date Divider */}
                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-2.5 border-t border-l border-[var(--sp-border)]/80 rounded-tl-xl" />
                  <span className="text-[12px] text-[var(--sp-text-muted)] whitespace-nowrap">
                    {formatThreadTimestamp(tx.timestamp)}
                  </span>
                  <div className="flex-1 h-2.5 border-t border-r border-[var(--sp-border)]/80 rounded-tr-xl" />
                </div>

                {/* Payment Bubble Card */}
                <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                  <button
                    type="button"
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className="w-[78%] max-w-[285px] rounded-[22px] bg-[var(--sp-bg)] dark:bg-[var(--sp-surface)] border border-[#E8EAED] dark:border-[var(--sp-border)] shadow-[0_2px_10px_rgba(0,0,0,0.05)] p-4 text-left hover:bg-[var(--sp-surface)] transition-colors sp-press"
                  >
                    <p className="text-[15px] font-medium text-[var(--sp-text)]">
                      {isSent ? `Payment to ${firstName}` : 'Payment to you'}
                    </p>

                    {!isSent && (
                      <p className="text-[13px] text-[var(--sp-text-muted)] mt-0.5 leading-snug">
                        Paid securely via {tx.sourceApp || 'UPI'}
                      </p>
                    )}

                    {isSent && tx.note && (
                      <p className="text-[12px] text-[var(--sp-text-muted)] mt-0.5 truncate">
                        {tx.note}
                      </p>
                    )}

                    <p className="text-[32px] font-normal tracking-tight text-[var(--sp-text)] mt-2 tabular-nums leading-tight">
                      {formatINR(tx.amount)}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--sp-text)]">
                        {tx.status === 'success' ? (
                          <span className="h-4 w-4 rounded-full bg-[#146C2E] text-white flex items-center justify-center shrink-0">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        ) : tx.status === 'pending' ? (
                          <Clock className="h-4 w-4 text-[var(--sp-warning)] shrink-0" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-[var(--sp-danger)] shrink-0" />
                        )}
                        <span>
                          {tx.status === 'success'
                            ? 'Paid'
                            : tx.status === 'pending'
                              ? 'Pending'
                              : 'Failed'}{' '}
                          • {formatShortDayMonth(tx.timestamp)}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
                    </div>
                  </button>
                </div>

                {/* Scratch Card Bubble matching Image 1 */}
                {showScratch && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate('/rewards')}
                      className="w-[78%] max-w-[285px] rounded-[20px] bg-[#F4F6F9] dark:bg-[var(--sp-surface-2)] px-4 py-3 flex items-center justify-between gap-3 text-left hover:brightness-97 transition-all"
                    >
                      <div>
                        <p className="text-[15px] font-normal text-[var(--sp-text)]">
                          Scratch card
                        </p>
                        <p className="text-[12px] text-[var(--sp-text-muted)] mt-0.5">
                          {isRecentCard ? 'Tap to view' : 'Expired'}
                        </p>
                      </div>
                      <div className="h-9 w-9 rounded-lg bg-[#DCE3FA] dark:bg-[#2E3A59] flex items-center justify-center text-[#8AB4F8] shrink-0">
                        <Sparkles className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Right Floating Pay Pill matching Image 1 */}
      <div className="shrink-0 bg-[var(--sp-bg)] px-4 pt-2 pb-4 pb-safe flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={isBlocked}
          onClick={() => navigate(`/pay/${id}`)}
          className="rounded-full bg-[#0B57D0] text-white px-7 py-2.5 text-[15px] font-medium shadow-md hover:opacity-95 disabled:opacity-40 sp-press"
        >
          {isBlocked ? 'Blocked' : 'Pay'}
        </button>
      </div>

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={name} subtitle={subtitle}>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate(`/pay/${id}`);
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Pay {name}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              showToast(`Payment request sent to ${name}`, 'success');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Request money
          </button>
          {onToggleBlock && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onToggleBlock();
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-danger)]"
            >
              {isBlocked ? 'Unblock person' : 'Block person'}
            </button>
          )}
        </div>
      </BottomSheet>
    </div>
  );
};

export const ContactsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { contacts } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts
      .filter((c) => !c.isBlocked)
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.upiId.toLowerCase().includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, query]);

  return (
    <div>
      <SubPageHeader title="People" subtitle={`${filtered.length} contacts`} />
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts by name, phone, or UPI ID"
            className="w-full h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-4 text-sm text-[var(--sp-text)]"
          />
        </div>

        <div className="space-y-1">
          {filtered.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/contacts/${c.id}`)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ContactAvatar
                  initials={c.initials}
                  color={c.avatarColor}
                  size="md"
                  className="!text-xl !font-normal"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--sp-text)] truncate">{c.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] truncate">
                    {c.phone} • {c.upiId}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { contacts, transactions, toggleBlockContact, showToast } = useApp();

  const contact = useMemo(() => {
    const existing = contacts.find((c) => c.id === id);
    if (existing) return existing;
    const txMatch = transactions.find(
      (t) =>
        t.counterpartyId === id ||
        `tx-p-${t.counterpartyUpiId.toLowerCase()}` === id
    );
    if (!txMatch) return undefined;
    return {
      id: txMatch.counterpartyId || `tx-p-${txMatch.counterpartyUpiId.toLowerCase()}`,
      name: txMatch.counterpartyName,
      phone: txMatch.counterpartyPhone || '',
      upiId: txMatch.counterpartyUpiId,
      avatarColor: txMatch.counterpartyColor,
      initials: txMatch.counterpartyInitials,
    };
  }, [contacts, transactions, id]);

  const history = useMemo(() => {
    if (!contact) return [];
    return transactions
      .filter(
        (t) =>
          t.counterpartyId === contact.id ||
          t.counterpartyUpiId.toLowerCase() === contact.upiId.toLowerCase()
      )
      .slice()
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [contact, transactions]);

  if (!contact) {
    return (
      <div>
        <SubPageHeader title="Contact not found" />
        <div className="p-8 text-center">
          <Users className="h-8 w-8 mx-auto text-[var(--sp-text-subtle)]" />
          <p className="text-sm text-[var(--sp-text-muted)] mt-2">Contact not found.</p>
        </div>
      </div>
    );
  }

  return (
    <ThreadView
      id={contact.id}
      name={contact.name}
      subtitle={contact.subtitle || `${contact.phone} • ${contact.upiId}`}
      initials={contact.initials}
      color={contact.avatarColor}
      history={history}
      isBlocked={contact.isBlocked}
      onToggleBlock={() => {
        toggleBlockContact(contact.id);
        showToast(contact.isBlocked ? `${contact.name} unblocked` : `${contact.name} blocked`);
      }}
      notFoundType="Contact"
    />
  );
};

export const BusinessesListPage: React.FC = () => {
  const navigate = useNavigate();
  const { merchants } = useApp();
  const [category, setCategory] = useState<'All' | MerchantCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merchants.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.tagline.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [merchants, category, query]);

  return (
    <div>
      <SubPageHeader title="Businesses" />
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search TCS, Microsoft, AWS, Reliance..."
            className="w-full h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-4 text-sm text-[var(--sp-text)]"
          />
        </div>

        <div className="sp-hscroll gap-2 pb-1">
          {MERCHANT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border ${category === cat
                ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] font-semibold'
                : 'border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text-muted)]'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`/merchants/${m.id}`)}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] text-left sp-press"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ContactAvatar
                  initials={m.initials}
                  color={m.badgeColor}
                  size="md"
                  className="!text-xl !font-normal"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--sp-text)] truncate">{m.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] truncate">{m.tagline}</p>
                  <p className="text-[10px] text-[var(--sp-primary)] font-medium mt-0.5">
                    {m.category}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MerchantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { merchants, transactions } = useApp();

  const merchant = useMemo(() => {
    const existing = merchants.find((m) => m.id === id);
    if (existing) return existing;
    const txMatch = transactions.find(
      (t) =>
        t.counterpartyId === id ||
        `tx-m-${t.counterpartyUpiId.toLowerCase()}` === id
    );
    if (!txMatch) return undefined;
    return {
      id: txMatch.counterpartyId || `tx-m-${txMatch.counterpartyUpiId.toLowerCase()}`,
      name: txMatch.counterpartyName,
      category: 'Technology & Cloud' as const,
      upiId: txMatch.counterpartyUpiId,
      tagline: txMatch.note || 'UPI Business',
      badgeColor: txMatch.counterpartyColor,
      initials: txMatch.counterpartyInitials,
      verifiedDemo: true,
    };
  }, [merchants, transactions, id]);

  const history = useMemo(() => {
    if (!merchant) return [];
    return transactions
      .filter(
        (t) =>
          t.counterpartyId === merchant.id ||
          t.counterpartyUpiId.toLowerCase() === merchant.upiId.toLowerCase()
      )
      .slice()
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [merchant, transactions]);

  if (!merchant) {
    return (
      <div>
        <SubPageHeader title="Business not found" />
        <div className="p-8 text-center">
          <Store className="h-8 w-8 mx-auto text-[var(--sp-text-subtle)]" />
          <p className="text-sm text-[var(--sp-text-muted)] mt-2">Merchant not found.</p>
        </div>
      </div>
    );
  }

  return (
    <ThreadView
      id={merchant.id}
      name={merchant.name}
      subtitle={`${merchant.category} • ${merchant.upiId}`}
      initials={merchant.initials}
      color={merchant.badgeColor}
      history={history}
      notFoundType="Business"
    />
  );
};
