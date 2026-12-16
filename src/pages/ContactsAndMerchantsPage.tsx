import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Ban, CheckCircle2, MapPin, Search, ShieldCheck, Store, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MerchantCategory } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { ContactAvatar } from '../components/ContactAvatar';
import { formatDateTime, formatINR } from '../utils/format';

const MERCHANT_CATEGORIES: ('All' | MerchantCategory)[] = [
  'All',
  'Grocery',
  'Food',
  'Shopping',
  'Fuel',
  'Transport',
  'Online services',
];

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
                <ContactAvatar initials={c.initials} color={c.avatarColor} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--sp-text)] truncate">{c.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] truncate">
                    {c.phone} • {c.upiId}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-3 py-1 text-xs font-semibold shrink-0">
                View
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, transactions, toggleBlockContact, showToast } = useApp();

  const contact = contacts.find((c) => c.id === id);

  const history = useMemo(() => {
    if (!contact) return [];
    return transactions
      .filter(
        (t) =>
          t.counterpartyId === contact.id ||
          t.counterpartyUpiId.toLowerCase() === contact.upiId.toLowerCase()
      )
      .slice()
      .reverse();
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
    <div className="min-h-dvh flex flex-col justify-between">
      <div>
        <SubPageHeader
          title={contact.name}
          subtitle={contact.phone}
          rightSlot={
            <button
              type="button"
              onClick={() => {
                toggleBlockContact(contact.id);
                showToast(
                  contact.isBlocked ? `${contact.name} unblocked` : `${contact.name} blocked`
                );
              }}
              aria-label={contact.isBlocked ? 'Unblock contact' : 'Block contact'}
              className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-[var(--sp-surface-2)] text-[var(--sp-text-muted)]"
            >
              <Ban className="h-4 w-4" />
            </button>
          }
        />

        <div className="p-4 border-b border-[var(--sp-border)] bg-[var(--sp-surface)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ContactAvatar initials={contact.initials} color={contact.avatarColor} size="md" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--sp-text)] truncate">{contact.name}</p>
              <p className="text-xs text-[var(--sp-text-muted)] truncate">{contact.upiId}</p>
            </div>
          </div>
        </div>

        {/* Chat-style Transaction Timeline (authentic GPay conversation thread!) */}
        <div className="p-4 space-y-3">
          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--sp-border)] p-6 text-center text-xs text-[var(--sp-text-muted)]">
              No previous payments with {contact.name}. Tap Pay below to start.
            </div>
          ) : (
            history.map((tx) => {
              const isSent = tx.direction === 'sent';
              return (
                <div
                  key={tx.id}
                  className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className={`max-w-[78%] rounded-3xl border p-4 text-left transition-colors ${
                      isSent
                        ? 'bg-[var(--sp-primary-container)]/40 border-[var(--sp-primary)]/30'
                        : 'bg-[var(--sp-surface)] border-[var(--sp-border)]'
                    }`}
                  >
                    <p className="text-xs text-[var(--sp-text-muted)]">
                      {isSent ? `Payment to ${contact.name.split(' ')[0]}` : 'Payment to you'}
                    </p>
                    <p className="text-2xl font-bold text-[var(--sp-text)] mt-0.5 tabular-nums">
                      {formatINR(tx.amount)}
                    </p>
                    {tx.note && (
                      <p className="text-xs text-[var(--sp-text)] mt-1">{tx.note}</p>
                    )}
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--sp-text-muted)]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--sp-success)]" />
                      <span>
                        {tx.status === 'success' ? 'Paid' : tx.status} • {formatDateTime(tx.timestamp)}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Sticky Pay Bar */}
      <div className="sticky bottom-0 bg-[var(--sp-bg)] border-t border-[var(--sp-border)] p-3 pb-safe flex items-center gap-2.5">
        <button
          type="button"
          disabled={contact.isBlocked}
          onClick={() => navigate(`/pay/${contact.id}`)}
          className="flex-1 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3 font-semibold text-sm disabled:opacity-40 sp-press"
        >
          {contact.isBlocked ? 'Blocked Contact' : 'Pay'}
        </button>
        <button
          type="button"
          onClick={() => showToast(`Payment request sent to ${contact.name}`, 'success')}
          className="flex-1 rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] py-3 font-semibold text-sm text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)]"
        >
          Request
        </button>
      </div>
    </div>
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
            placeholder="Search Swiggy, Blinkit, Metro, Fuel..."
            className="w-full h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] pl-10 pr-4 text-sm text-[var(--sp-text)]"
          />
        </div>

        <div className="sp-hscroll gap-2 pb-1">
          {MERCHANT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border ${
                category === cat
                  ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] font-semibold'
                  : 'border-[var(--sp-border)] bg-[var(--sp-bg)] text-[var(--sp-text-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                  verified={m.verifiedDemo}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--sp-text)] truncate">{m.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] truncate">{m.tagline}</p>
                  <p className="text-[10px] text-[var(--sp-primary)] font-medium mt-0.5">
                    {m.category}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--sp-surface-2)] px-3 py-1 text-xs font-semibold text-[var(--sp-text)] shrink-0">
                Open
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MerchantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { merchants, transactions } = useApp();

  const merchant = merchants.find((m) => m.id === id);

  const history = useMemo(() => {
    if (!merchant) return [];
    return transactions.filter(
      (t) =>
        t.counterpartyId === merchant.id ||
        t.counterpartyUpiId.toLowerCase() === merchant.upiId.toLowerCase()
    );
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
    <div className="min-h-dvh flex flex-col justify-between">
      <div>
        <SubPageHeader title={merchant.name} subtitle={merchant.category} />

        <div className="p-5 border-b border-[var(--sp-border)] bg-[var(--sp-surface)] flex flex-col items-center text-center space-y-2">
          <ContactAvatar
            initials={merchant.initials}
            color={merchant.badgeColor}
            size="xl"
            verified={merchant.verifiedDemo}
          />
          <h2 className="text-lg font-bold text-[var(--sp-text)]">{merchant.name}</h2>
          <p className="text-xs text-[var(--sp-text-muted)]">{merchant.tagline}</p>
          <p className="text-xs font-mono text-[var(--sp-text-muted)]">{merchant.upiId}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sp-success-bg)] text-[var(--sp-success)] px-2.5 py-0.5 text-[11px] font-medium">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Business
            </span>
            {merchant.location && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sp-surface-2)] text-[var(--sp-text-muted)] px-2.5 py-0.5 text-[11px]">
                <MapPin className="h-3 w-3" /> {merchant.location}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)]">
            Your payments with {merchant.name}
          </h3>
          {history.length === 0 ? (
            <p className="text-xs text-[var(--sp-text-muted)] py-4">
              No previous payments with this business yet.
            </p>
          ) : (
            <div className="space-y-2">
              {history.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigate(`/transactions/${tx.id}`)}
                  className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] p-3.5 flex items-center justify-between text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--sp-text)]">
                      {formatINR(tx.amount)}
                    </p>
                    <p className="text-xs text-[var(--sp-text-muted)]">
                      {formatDateTime(tx.timestamp)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold capitalize text-[var(--sp-primary)]">
                    {tx.status} →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 bg-[var(--sp-bg)] border-t border-[var(--sp-border)] p-4 pb-safe">
        <button
          type="button"
          onClick={() => navigate(`/pay/${merchant.id}`)}
          className="w-full rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-3.5 font-semibold text-sm sp-press"
        >
          Pay {merchant.name}
        </button>
      </div>
    </div>
  );
};
