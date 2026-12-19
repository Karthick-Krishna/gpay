import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Gauge,
  History,
  Landmark,
  Lightbulb,
  Search,
  Tv,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BottomSheet } from '../components/BottomSheet';
import { ContactAvatar } from '../components/ContactAvatar';
import { TransactionItem } from '../components/TransactionItem';
import {
  GiftCardLogosCluster,
  HomePromoIllustration,
  IconBankTemple,
  IconFastagCar,
  IconGiftCardOutline,
  IconMobileBolt,
  IconPayAnyone,
  IconRocketLite,
  IconScanQr,
  IconSubscriptionsOutline,
  IconTrophyCup,
  IconUpiChevron,
  SubscriptionLogosCluster,
  TelecomBadge,
} from '../components/GpayArtwork';
import { formatINR } from '../utils/format';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, contacts, merchants, transactions, upiLite, scratchCards, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [peopleFilter, setPeopleFilter] = useState<'all' | 'sent' | 'received'>('all');
  const [showAllBusinesses, setShowAllBusinesses] = useState(false);
  const [businessFilter, setBusinessFilter] = useState<'all' | 'sent' | 'received'>('all');
  const [activeSheet, setActiveSheet] = useState<'subscriptions' | 'gift-cards' | null>(null);

  const unrevealedCards = scratchCards.filter((c) => !c.scratched && !c.expired).length;

  const { allPeople, allBusinesses } = useMemo(() => {
    const peopleStats = new Map<
      string,
      { lastTs: number; hasSent: boolean; hasReceived: boolean; txCount: number }
    >();
    const bizStats = new Map<
      string,
      { lastTs: number; hasSent: boolean; hasReceived: boolean; txCount: number }
    >();

    const contactById = new Map(contacts.map((c) => [c.id, c]));
    const contactByUpi = new Map(contacts.map((c) => [c.upiId.toLowerCase(), c]));
    const merchantById = new Map(merchants.map((m) => [m.id, m]));
    const merchantByUpi = new Map(merchants.map((m) => [m.upiId.toLowerCase(), m]));

    const extraPeople = new Map<string, (typeof contacts)[number]>();
    const extraMerchants = new Map<string, (typeof merchants)[number]>();

    for (const tx of transactions) {
      const ts = new Date(tx.timestamp).getTime();
      const isSent = tx.direction === 'sent';
      const isReceived = tx.direction === 'received';
      const isPersonTx = tx.category === 'p2p' || tx.category === 'bank_transfer';

      if (isPersonTx) {
        const matched =
          (tx.counterpartyId ? contactById.get(tx.counterpartyId) : undefined) ??
          contactByUpi.get(tx.counterpartyUpiId.toLowerCase());
        const key = matched?.id ?? (tx.counterpartyId || `tx-p-${tx.counterpartyUpiId.toLowerCase()}`);

        if (!matched && !extraPeople.has(key)) {
          extraPeople.set(key, {
            id: key,
            name: tx.counterpartyName,
            phone: tx.counterpartyPhone || '',
            upiId: tx.counterpartyUpiId,
            avatarColor: tx.counterpartyColor,
            initials: tx.counterpartyInitials,
            isRecent: true,
          });
        }
        const prev = peopleStats.get(key) ?? { lastTs: 0, hasSent: false, hasReceived: false, txCount: 0 };
        peopleStats.set(key, {
          lastTs: Math.max(prev.lastTs, ts),
          hasSent: prev.hasSent || isSent,
          hasReceived: prev.hasReceived || isReceived,
          txCount: prev.txCount + 1,
        });
      } else {
        const matched =
          (tx.counterpartyId ? merchantById.get(tx.counterpartyId) : undefined) ??
          merchantByUpi.get(tx.counterpartyUpiId.toLowerCase());
        const key = matched?.id ?? (tx.counterpartyId || `tx-m-${tx.counterpartyUpiId.toLowerCase()}`);

        if (!matched && !extraMerchants.has(key)) {
          extraMerchants.set(key, {
            id: key,
            name: tx.counterpartyName,
            category: 'Technology & Cloud',
            upiId: tx.counterpartyUpiId,
            tagline: tx.note || 'UPI Business',
            badgeColor: tx.counterpartyColor,
            initials: tx.counterpartyInitials,
            verifiedDemo: true,
          });
        }
        const prev = bizStats.get(key) ?? { lastTs: 0, hasSent: false, hasReceived: false, txCount: 0 };
        bizStats.set(key, {
          lastTs: Math.max(prev.lastTs, ts),
          hasSent: prev.hasSent || isSent,
          hasReceived: prev.hasReceived || isReceived,
          txCount: prev.txCount + 1,
        });
      }
    }

    const mergedPeople = [...contacts.filter((c) => !c.isBlocked), ...extraPeople.values()]
      .map((p) => ({
        ...p,
        stats: peopleStats.get(p.id) ?? { lastTs: 0, hasSent: false, hasReceived: false, txCount: 0 },
      }))
      .sort((a, b) => b.stats.lastTs - a.stats.lastTs);

    const mergedMerchants = [...merchants, ...extraMerchants.values()]
      .map((m) => ({
        ...m,
        stats: bizStats.get(m.id) ?? { lastTs: 0, hasSent: false, hasReceived: false, txCount: 0 },
      }))
      .sort((a, b) => b.stats.lastTs - a.stats.lastTs);

    return { allPeople: mergedPeople, allBusinesses: mergedMerchants };
  }, [contacts, merchants, transactions]);

  const visiblePeople = useMemo(() => {
    if (!showAllPeople) return allPeople.slice(0, 7);
    if (peopleFilter === 'sent') return allPeople.filter((p) => p.stats.hasSent);
    if (peopleFilter === 'received') return allPeople.filter((p) => p.stats.hasReceived);
    return allPeople;
  }, [allPeople, showAllPeople, peopleFilter]);

  const visibleBusinesses = useMemo(() => {
    if (!showAllBusinesses) return allBusinesses.slice(0, 7);
    if (businessFilter === 'sent') return allBusinesses.filter((b) => b.stats.hasSent);
    if (businessFilter === 'received') return allBusinesses.filter((b) => b.stats.hasReceived);
    return allBusinesses;
  }, [allBusinesses, showAllBusinesses, businessFilter]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const qDigits = q.replace(/\D/g, '');

    const matchedContacts = contacts.filter(
      (c) =>
        !c.isBlocked &&
        (c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (qDigits.length >= 3 && c.phone.replace(/\D/g, '').includes(qDigits)) ||
          c.upiId.toLowerCase().includes(q))
    );
    const matchedMerchants = merchants.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.upiId.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
    const matchedTx = transactions.filter(
      (t) =>
        t.counterpartyName.toLowerCase().includes(q) ||
        t.counterpartyUpiId.toLowerCase().includes(q) ||
        (t.note && t.note.toLowerCase().includes(q)) ||
        String(t.amount).includes(q)
    );

    return {
      contacts: matchedContacts.slice(0, 4),
      merchants: matchedMerchants.slice(0, 4),
      transactions: matchedTx.slice(0, 4),
    };
  }, [query, contacts, merchants, transactions]);

  const primaryActions = [
    { label: 'Scan any\nQR code', icon: IconScanQr, to: '/scan' },
    { label: 'Pay\nanyone', icon: IconPayAnyone, to: '/pay' },
    { label: 'Bank\ntransfer', icon: IconBankTemple, to: '/bank-transfer' },
    { label: 'Mobile\nrecharge', icon: IconMobileBolt, to: '/recharge' },
  ];

  const telecomOperators: { name: string; brand: 'Jio' | 'BSNL' | 'Vi' | 'Airtel'; badge?: string }[] = [
    { name: 'Jio Prepaid', brand: 'Jio', badge: 'Get data' },
    { name: 'BSNL Prepaid', brand: 'BSNL' },
    { name: 'Vi Prepaid', brand: 'Vi' },
    { name: 'Airtel Prepaid', brand: 'Airtel' },
  ];

  const billQuickIcons = [
    { label: 'Mobile\nrecharge', icon: IconMobileBolt, to: '/recharge' },
    { label: 'DTH / Cable\nTV', icon: Tv, to: '/bills/dth' },
    { label: 'Electricity', icon: Lightbulb, to: '/bills/electricity' },
    { label: 'FASTag\nrecharge', icon: IconFastagCar, to: '/bills/fastag' },
  ];

  return (
    <div className="min-h-full bg-[var(--sp-bg)]">
      {/* Top Sky-Blue Hero Header */}
      <div className="bg-gradient-to-b from-[#BDE0FF] via-[#D8EDFF] to-[var(--sp-bg)] dark:from-[#0D2B4E] dark:via-[#142338] dark:to-[var(--sp-bg)] pt-2 pb-1.5 px-4">
        {/* Search Pill + Top-Right Avatar */}
        <div className="flex items-center gap-3 relative z-30">
          <div className="relative flex-1">
            <Search className="h-4.5 w-4.5 text-[#444746] dark:text-[#C4C7C5] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pay anyone on UPI"
              aria-label="Pay anyone on UPI"
              className="w-full h-11 rounded-full bg-[var(--sp-bg)] shadow-md shadow-black/5 pl-11 pr-9 text-[15px] text-[var(--sp-text)] placeholder:text-[#747775] focus:outline-none focus:ring-2 focus:ring-[var(--sp-primary)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--sp-text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/you')}
            aria-label="Your profile"
            className="shrink-0 rounded-full shadow-sm"
          >
            <ContactAvatar
              initials={profile.avatarInitials}
              color={profile.avatarColor}
              image={profile.avatarImage}
              size="sm"
              className="!h-9 !w-9"
            />
          </button>
        </div>

        {/* Dynamic Search Dropdown */}
        {searchResults && (
          <div className="mt-2 rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] shadow-xl max-h-[60dvh] overflow-y-auto divide-y divide-[var(--sp-border)] relative z-30">
            {searchResults.contacts.length === 0 &&
              searchResults.merchants.length === 0 &&
              searchResults.transactions.length === 0 ? (
              <div className="p-4 text-center space-y-2">
                {/^[6-9]\d{9}$/.test(query.replace(/\D/g, '').slice(-10)) &&
                  query.replace(/[\s+\-()]/g, '').length <= 13 ? (
                  <>
                    <p className="text-sm text-[var(--sp-text)] font-medium">
                      +91 {query.replace(/\D/g, '').slice(-10)}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/pay?q=${encodeURIComponent(query)}`)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] px-4 py-1.5 text-xs font-semibold"
                    >
                      Verify UPI ID &amp; Pay <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-[var(--sp-text-muted)]">
                      No contacts found for “{query}”
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/pay?q=${encodeURIComponent(query)}`)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] px-4 py-1.5 text-xs font-semibold"
                    >
                      Pay “{query}” on UPI <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <>
                {searchResults.contacts.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)]">
                      People
                    </p>
                    {searchResults.contacts.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setQuery('');
                          navigate(`/contacts/${c.id}`);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
                      >
                        <ContactAvatar initials={c.initials} color={c.avatarColor} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--sp-text)] truncate">{c.name}</p>
                          <p className="text-xs text-[var(--sp-text-muted)] truncate">
                            {c.phone} • {c.upiId}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.merchants.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)]">
                      Businesses
                    </p>
                    {searchResults.merchants.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setQuery('');
                          navigate(`/merchants/${m.id}`);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
                      >
                        <ContactAvatar initials={m.initials} color={m.badgeColor} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--sp-text)] truncate">{m.name}</p>
                          <p className="text-xs text-[var(--sp-text-muted)] truncate">
                            {m.category} • {m.upiId}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.transactions.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--sp-text-subtle)]">
                      Transactions
                    </p>
                    {searchResults.transactions.map((tx) => (
                      <TransactionItem key={tx.id} transaction={tx} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Loan Promo Banner inside Header */}
        <div
          onClick={() => navigate('/money')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/money')}
          className="mt-2.5 flex items-center justify-between gap-2 cursor-pointer"
        >
          <div className="pl-1">
            <h1 className="text-[19px] font-normal leading-snug text-[#1F1F1F] dark:text-white">
              Instant loan with flat
              <br />
              ₹1,000 cashback
            </h1>
            <div className="mt-2 inline-flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#0B57D0] dark:text-[#A8C7FA]">
                Apply now
              </span>
              <span className="h-6 w-6 rounded-full bg-[#0B57D0] text-white flex items-center justify-center">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
          <HomePromoIllustration />
        </div>
      </div>

      {/* Main White Body */}
      <div className="px-4 pt-0.5 pb-3 space-y-3">
        {/* 4 Payment Shortcuts */}
        <section aria-label="Payment actions">
          <div className="grid grid-cols-4 gap-2">
            {primaryActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.to}
                  type="button"
                  onClick={() => navigate(action.to)}
                  className="flex flex-col items-center text-center group sp-press"
                >
                  <div className="h-[52px] w-[52px] rounded-2xl bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF] flex items-center justify-center transition-transform group-hover:scale-[1.03]">
                    <Icon className="h-6 w-6 stroke-[2]" />
                  </div>
                  <span className="mt-1.5 text-[13px] font-medium text-[var(--sp-text)] whitespace-pre-line leading-tight">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Horizontal Scrollable Pill Strip: UPI Lite | Rewards | My QR */}
          <div className="mt-2.5 sp-hscroll gap-2.5 pb-0.5">
            <button
              type="button"
              onClick={() => navigate('/upi-lite')}
              className="shrink-0 flex items-center gap-3 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3.5 py-2 text-left hover:bg-[var(--sp-surface)] sp-press"
            >
              <div className="h-8 w-8 rounded-full bg-[#E8F0FE] dark:bg-[#1E3A5F] flex items-center justify-center">
                <IconRocketLite className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight">UPI Lite</p>
                <p className="text-[12px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] leading-tight mt-0.5">
                  {upiLite.enabled ? formatINR(upiLite.balance) : 'Activate'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/rewards')}
              className="shrink-0 flex items-center gap-3 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3.5 py-2 text-left hover:bg-[var(--sp-surface)] sp-press"
            >
              <div className="h-8 w-8 rounded-full bg-[#FEF7E0] dark:bg-[#3A2E00] flex items-center justify-center">
                <IconTrophyCup className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight">Rewards</p>
                <p className="text-[12px] font-medium text-[var(--sp-text)] leading-tight mt-0.5">
                  {unrevealedCards > 0 ? 'New' : 'View'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/my-qr')}
              className="shrink-0 flex items-center gap-3 rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] px-3.5 py-2 text-left hover:bg-[var(--sp-surface)] sp-press"
            >
              <div className="h-8 w-8 rounded-full bg-[#F8FAFD] border border-[var(--sp-border)] flex items-center justify-center">
                <IconUpiChevron className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-[var(--sp-text)] leading-tight">My QR</p>
                <p className="text-[12px] font-medium text-[#0B57D0] dark:text-[#A8C7FA] leading-tight mt-0.5">
                  Receive
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* People Section */}
        <section aria-labelledby="people-heading">
          <div className="flex items-center justify-between mb-2.5">
            <h2 id="people-heading" className="text-[21px] font-bold text-[var(--sp-text)]">
              People
            </h2>
            {showAllPeople && (
              <span className="text-xs font-medium text-[var(--sp-text-muted)]">
                {visiblePeople.length} people
              </span>
            )}
          </div>

          {showAllPeople && (
            <div className="flex items-center gap-2 mb-3">
              {([
                { id: 'all', label: `All (${allPeople.length})` },
                { id: 'sent', label: 'Debited' },
                { id: 'received', label: 'Credited' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeopleFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    peopleFilter === tab.id
                      ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                      : 'border-[var(--sp-border)] text-[var(--sp-text-muted)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-4 gap-y-2.5 gap-x-2">
            {visiblePeople.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => navigate(`/contacts/${person.id}`)}
                className="flex flex-col items-center text-center group sp-press"
              >
                <ContactAvatar
                  initials={person.initials}
                  color={person.avatarColor}
                  size="lg"
                  circleClassName="!text-[26px] !font-medium group-hover:scale-105 transition-transform"
                />
                <span className="mt-1.5 text-[13px] font-medium text-[var(--sp-text)] line-clamp-1 w-full">
                  {person.name.length > 10 ? `${person.name.slice(0, 9)}...` : person.name}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                if (showAllPeople) setPeopleFilter('all');
                setShowAllPeople((v) => !v);
              }}
              className="flex flex-col items-center text-center sp-press"
            >
              <div className="h-14 w-14 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg)] flex items-center justify-center text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-[var(--sp-surface)]">
                {showAllPeople ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </div>
              <span className="mt-1.5 text-[13px] font-medium text-[var(--sp-text)]">
                {showAllPeople ? 'Less' : 'More'}
              </span>
            </button>
          </div>
        </section>

        {/* Bills & recharges Section */}
        <section aria-labelledby="bills-heading">
          <div className="flex items-center justify-between mb-2.5">
            <h2 id="bills-heading" className="text-[21px] font-bold text-[var(--sp-text)]">
              Bills & recharges
            </h2>
            <button
              type="button"
              onClick={() => navigate('/bills')}
              className="text-sm font-medium text-[#0B57D0] dark:text-[#A8C7FA] inline-flex items-center gap-0.5"
            >
              Manage <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Row 1: Telecom operator logos */}
          <div className="grid grid-cols-4 gap-2 mb-3.5">
            {telecomOperators.map((op) => (
              <button
                key={op.name}
                type="button"
                onClick={() => navigate(`/recharge?operator=${op.brand}`)}
                className="relative flex flex-col items-center text-center sp-press"
              >
                {op.badge && (
                  <span className="absolute -top-2 z-10 rounded-full bg-[#D3E3FD] text-[#041E49] px-2 py-0.5 text-[10px] font-medium whitespace-nowrap">
                    {op.badge}
                  </span>
                )}
                <TelecomBadge brand={op.brand} />
                <span className="mt-1.5 text-[12px] font-medium text-[var(--sp-text)] leading-tight">
                  {op.name}
                </span>
              </button>
            ))}
          </div>

          {/* Row 2: 4 Utility Circles */}
          <div className="grid grid-cols-4 gap-2">
            {billQuickIcons.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.to)}
                  className="flex flex-col items-center text-center sp-press"
                >
                  <div className="h-13 w-13 rounded-full bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="mt-1.5 text-[12px] font-medium text-[var(--sp-text)] whitespace-pre-line leading-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Businesses Section */}
        <section aria-labelledby="businesses-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="businesses-heading" className="text-[21px] font-bold text-[var(--sp-text)]">
              Businesses
            </h2>
            <button
              type="button"
              onClick={() => navigate('/businesses')}
              className="text-sm font-medium text-[#0B57D0] dark:text-[#A8C7FA] inline-flex items-center gap-0.5"
            >
              Explore <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {showAllBusinesses && (
            <div className="flex items-center gap-2 mb-3">
              {([
                { id: 'all', label: `All (${allBusinesses.length})` },
                { id: 'sent', label: 'Debited' },
                { id: 'received', label: 'Credited' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBusinessFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    businessFilter === tab.id
                      ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                      : 'border-[var(--sp-border)] text-[var(--sp-text-muted)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {visibleBusinesses.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(`/merchants/${m.id}`)}
                className="flex flex-col items-center text-center group sp-press"
              >
                <ContactAvatar
                  initials={m.initials}
                  color={m.badgeColor}
                  size="lg"
                  circleClassName={`${m.initials.length >= 3 ? '!text-[15px]' : m.initials.length === 2 ? '!text-[20px]' : '!text-[26px]'} !font-medium group-hover:scale-105 transition-transform`}
                />
                <span className="mt-1.5 text-[13px] font-medium text-[var(--sp-text)] line-clamp-1 w-full">
                  {m.name}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (showAllBusinesses) setBusinessFilter('all');
                setShowAllBusinesses((v) => !v);
              }}
              className="flex flex-col items-center text-center sp-press"
            >
              <div className="h-14 w-14 rounded-full border border-[var(--sp-border)] bg-[var(--sp-bg)] flex items-center justify-center text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-[var(--sp-surface)]">
                {showAllBusinesses ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </div>
              <span className="mt-1.5 text-[13px] font-medium text-[var(--sp-text)]">
                {showAllBusinesses ? 'Less' : 'More'}
              </span>
            </button>
          </div>
        </section>

        {/* Gift cards & more Section */}
        <section aria-labelledby="gift-cards-heading" className="pt-2">
          <h2
            id="gift-cards-heading"
            className="text-[22px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] mb-3.5"
          >
            Gift cards &amp; more
          </h2>
          <div className="sp-hscroll gap-3 -mx-4 px-4 pb-1">
            <button
              type="button"
              onClick={() => setActiveSheet('subscriptions')}
              className="w-[228px] shrink-0 snap-start rounded-[20px] bg-[#F4F6FA] dark:bg-[var(--sp-surface)] p-4 text-left flex flex-col justify-between min-h-[164px] hover:bg-[#ECEFF5] dark:hover:bg-[var(--sp-surface-2)] sp-press"
            >
              <div>
                <IconSubscriptionsOutline className="h-6 w-6 text-[#0B57D0] dark:text-[#A8C7FA]" />
                <h3 className="mt-2.5 text-[18px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  Subscriptions
                </h3>
                <p className="mt-1 text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)] leading-[1.35]">
                  Buy plans from leading OTT platforms
                </p>
              </div>
              <div className="mt-3.5">
                <SubscriptionLogosCluster />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('gift-cards')}
              className="w-[228px] shrink-0 snap-start rounded-[20px] bg-[#F4F6FA] dark:bg-[var(--sp-surface)] p-4 text-left flex flex-col justify-between min-h-[164px] hover:bg-[#ECEFF5] dark:hover:bg-[var(--sp-surface-2)] sp-press"
            >
              <div>
                <IconGiftCardOutline className="h-6 w-6 text-[#0B57D0] dark:text-[#A8C7FA]" />
                <h3 className="mt-2.5 text-[18px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] leading-snug">
                  Gift cards
                </h3>
                <p className="mt-1 text-[14px] text-[#444746] dark:text-[var(--sp-text-muted)] leading-[1.35]">
                  Buy gift cards from the biggest brands
                </p>
              </div>
              <div className="mt-3.5">
                <GiftCardLogosCluster />
              </div>
            </button>
          </div>
        </section>

        {/* Manage Your Money */}
        <section aria-labelledby="manage-money-heading" className="pt-1">
          <h2 id="manage-money-heading" className="text-[21px] font-bold text-[var(--sp-text)] mb-2">
            Manage your money
          </h2>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate('/cibil-score')}
              className="w-full flex items-center justify-between py-3 px-2 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
            >
              <span className="flex items-center gap-3.5 text-[15px] font-medium text-[var(--sp-text)]">
                <Gauge className="h-5 w-5 text-[#0B57D0] dark:text-[#A8C7FA]" />
                Check your CIBIL score for free
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/money#history')}
              className="w-full flex items-center justify-between py-3 px-2 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
            >
              <span className="flex items-center gap-3.5 text-[15px] font-medium text-[var(--sp-text)]">
                <History className="h-5 w-5 text-[#0B57D0] dark:text-[#A8C7FA]" />
                See transaction history
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/money')}
              className="w-full flex items-center justify-between py-3 px-2 rounded-2xl hover:bg-[var(--sp-surface)] text-left"
            >
              <span className="flex items-center gap-3.5 text-[15px] font-medium text-[var(--sp-text)]">
                <Landmark className="h-5 w-5 text-[#0B57D0] dark:text-[#A8C7FA]" />
                Check bank balance
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
            </button>
          </div>
        </section>
      </div>

      {/* Subscriptions Sheet */}
      <BottomSheet
        open={activeSheet === 'subscriptions'}
        onClose={() => setActiveSheet(null)}
        title="OTT Subscriptions"
        subtitle="Buy plans from leading streaming platforms"
      >
        <div className="space-y-2.5">
          {[
            { name: 'JioHotstar Super', price: '₹299 / 3 mo', color: '#1B3A9C' },
            { name: 'Amazon Prime Video', price: '₹299 / mo', color: '#1A98FF' },
            { name: 'SonyLIV Premium', price: '₹399 / mo', color: '#1F1A14' },
            { name: 'ZEE5 HD', price: '₹199 / mo', color: '#6A1B9A' },
          ].map((plan) => (
            <button
              key={plan.name}
              type="button"
              onClick={() => {
                setActiveSheet(null);
                showToast(`Opened ${plan.name} (${plan.price})`, 'success');
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: plan.color }}
                  className="h-9 w-9 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                >
                  {plan.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-sm font-medium text-[var(--sp-text)]">{plan.name}</span>
              </div>
              <span className="text-xs font-semibold text-[#0B57D0] dark:text-[#A8C7FA]">
                {plan.price}
              </span>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Gift Cards Sheet */}
      <BottomSheet
        open={activeSheet === 'gift-cards'}
        onClose={() => setActiveSheet(null)}
        title="Gift cards"
        subtitle="Instant digital vouchers with cashback offers"
      >
        <div className="space-y-2.5">
          {[
            { name: 'Flipkart Gift Card', offer: 'Flat 2% off', bg: '#FFE11B', fg: '#2874F0', letter: 'F' },
            { name: 'Amazon Pay Gift Card', offer: 'Instant delivery', bg: '#1F2937', fg: '#FFFFFF', letter: 'A' },
            { name: 'Myntra E-Gift Card', offer: 'Up to 5% off', bg: '#FF3F6C', fg: '#FFFFFF', letter: 'M' },
            { name: 'Google Play Recharge Code', offer: 'Zero fees', bg: '#0F9D58', fg: '#FFFFFF', letter: 'G' },
          ].map((card) => (
            <button
              key={card.name}
              type="button"
              onClick={() => {
                setActiveSheet(null);
                showToast(`Selected ${card.name}`, 'success');
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[var(--sp-border)] hover:bg-[var(--sp-surface)] text-left"
            >
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: card.bg, color: card.fg }}
                  className="h-9 w-9 rounded-full text-sm font-extrabold flex items-center justify-center shrink-0"
                >
                  {card.letter}
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--sp-text)]">{card.name}</p>
                  <p className="text-xs text-[var(--sp-text-muted)]">{card.offer}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--sp-text-muted)]" />
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
};
