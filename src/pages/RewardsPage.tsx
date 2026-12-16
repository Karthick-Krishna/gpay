import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgePercent, CheckCircle2, Gift, Sparkles, Tag, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RewardOffer } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { BottomSheet } from '../components/BottomSheet';
import { formatDateTime, formatINR } from '../utils/format';

export const RewardsPage: React.FC = () => {
  const navigate = useNavigate();
  const { offers, scratchCards, transactions, scratchRewardCard, redeemOffer } = useApp();

  const [tab, setTab] = useState<'offers' | 'cashback' | 'history'>('offers');
  const [selectedOffer, setSelectedOffer] = useState<RewardOffer | null>(null);

  const cashbackTxs = useMemo(
    () => transactions.filter((t) => t.category === 'cashback'),
    [transactions]
  );

  const totalCashback = useMemo(() => {
    const fromScratched = scratchCards
      .filter((c) => c.scratched)
      .reduce((sum, c) => sum + c.amount, 0);
    return 434 + fromScratched;
  }, [scratchCards]);

  const availableOffers = offers.filter((o) => o.status === 'available');
  const redeemedOffers = offers.filter((o) => o.status === 'redeemed');
  const expiredOffers = offers.filter((o) => o.status === 'expired');

  return (
    <div>
      <SubPageHeader title="Rewards" />

      <div className="p-4 space-y-5">
        <div className="rounded-[28px] bg-[#F4E7FE] dark:bg-[#2F213B] text-[#1F1F1F] dark:text-white p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#7B1FA2] dark:text-[#D7AEFB]">
              Total rewards earned
            </p>
            <p className="text-[36px] font-normal mt-0.5 tabular-nums leading-tight">
              {formatINR(totalCashback)}
            </p>
            <p className="text-xs opacity-80 mt-1">
              Scratch cards & cashback unlocked on UPI payments
            </p>
          </div>
          <div className="h-13 w-13 rounded-full bg-white/70 dark:bg-white/10 text-[#7B1FA2] dark:text-[#D7AEFB] flex items-center justify-center shrink-0">
            <Trophy className="h-6 w-6" />
          </div>
        </div>

        {/* Scratch Cards Grid */}
        <section>
          <h2 className="text-sm font-bold text-[var(--sp-text)] mb-2.5 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[var(--sp-primary)]" />
            Scratch Cards ({scratchCards.length})
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {scratchCards.map((card) => (
              <motion.button
                key={card.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  if (!card.scratched && !card.expired) {
                    scratchRewardCard(card.id);
                  }
                }}
                className={`rounded-2xl p-4 text-left border min-h-[132px] flex flex-col justify-between transition-colors ${
                  card.expired
                    ? 'border-[var(--sp-border)] bg-[var(--sp-surface)] opacity-60'
                    : card.scratched
                      ? 'border-[var(--sp-border)] bg-[var(--sp-bg)]'
                      : 'border-[var(--sp-primary)] bg-gradient-to-br from-[#0B57D0] to-[#1A73E8] text-white shadow-sm'
                }`}
              >
                {card.expired ? (
                  <>
                    <span className="text-[10px] font-semibold uppercase text-[var(--sp-text-subtle)]">
                      Expired
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--sp-text)]">{card.title}</p>
                      <p className="text-[11px] text-[var(--sp-text-muted)] mt-0.5">{card.date}</p>
                    </div>
                  </>
                ) : card.scratched ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--sp-success)]">
                      <CheckCircle2 className="h-3 w-3" /> Won
                    </span>
                    <div>
                      <p className="text-2xl font-bold text-[var(--sp-text)] tabular-nums">
                        ₹{card.amount}
                      </p>
                      <p className="text-[11px] text-[var(--sp-text-muted)] line-clamp-2 mt-0.5">
                        {card.earnedFrom}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Gift className="h-6 w-6 text-amber-200" />
                    <div>
                      <p className="text-sm font-bold">Tap to scratch</p>
                      <p className="text-[11px] text-white/80 mt-0.5 line-clamp-2">
                        {card.earnedFrom}
                      </p>
                    </div>
                  </>
                )}
              </motion.button>
            ))}
          </div>
        </section>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--sp-surface-2)] p-1">
          {[
            { id: 'offers', label: `Offers (${availableOffers.length})` },
            { id: 'cashback', label: `Cashback (${cashbackTxs.length})` },
            { id: 'history', label: `Past (${redeemedOffers.length + expiredOffers.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[var(--sp-bg)] text-[var(--sp-primary)] shadow-xs'
                  : 'text-[var(--sp-text-muted)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'offers' && (
          <div className="space-y-3">
            {availableOffers.map((offer) => (
              <button
                key={offer.id}
                type="button"
                onClick={() => setSelectedOffer(offer)}
                className="w-full rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-bg)] hover:bg-[var(--sp-surface)] p-4 text-left flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="h-10 w-10 rounded-xl text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: offer.accentColor }}
                  >
                    <BadgePercent className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--sp-text)]">{offer.title}</p>
                    <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">{offer.subtitle}</p>
                    <p className="text-[11px] text-[var(--sp-text-subtle)] mt-1">
                      Valid till {offer.validTill} • Code: {offer.code}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-3 py-1 text-xs font-semibold">
                  {offer.rewardText}
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'cashback' && (
          <div className="rounded-3xl border border-[var(--sp-border)] bg-[var(--sp-bg)] divide-y divide-[var(--sp-border)]/60">
            {cashbackTxs.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => navigate(`/transactions/${tx.id}`)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-[var(--sp-surface)]"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--sp-text)]">{tx.note || tx.counterpartyName}</p>
                  <p className="text-xs text-[var(--sp-text-muted)]">{formatDateTime(tx.timestamp)}</p>
                </div>
                <span className="text-sm font-bold text-[var(--sp-success)] tabular-nums">
                  +{formatINR(tx.amount)}
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5">
            {[...redeemedOffers, ...expiredOffers].map((offer) => (
              <div
                key={offer.id}
                className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface)] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--sp-text)]">{offer.title}</p>
                  <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">{offer.subtitle}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                    offer.status === 'redeemed'
                      ? 'bg-[var(--sp-success-bg)] text-[var(--sp-success)]'
                      : 'bg-[var(--sp-surface-2)] text-[var(--sp-text-subtle)]'
                  }`}
                >
                  {offer.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Offer Detail Sheet */}
      <BottomSheet
        open={Boolean(selectedOffer)}
        onClose={() => setSelectedOffer(null)}
        title={selectedOffer?.title}
        subtitle={selectedOffer?.merchantOrCategory}
      >
        {selectedOffer && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-mono bg-[var(--sp-surface-2)] px-2.5 py-1 rounded-lg">
                <Tag className="h-3.5 w-3.5" /> {selectedOffer.code}
              </span>
            </div>
            <p className="text-sm text-[var(--sp-text)]">{selectedOffer.subtitle}</p>
            <div className="rounded-2xl bg-[var(--sp-surface)] p-3.5 space-y-1.5">
              <p className="text-xs font-semibold text-[var(--sp-text)]">Offer Terms</p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--sp-text-muted)]">
                {selectedOffer.terms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  redeemOffer(selectedOffer.id);
                  setSelectedOffer(null);
                }}
                className="rounded-full border border-[var(--sp-border)] py-2.5 text-xs font-semibold text-[var(--sp-text)]"
              >
                Mark Redeemed
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedOffer.targetRoute;
                  setSelectedOffer(null);
                  navigate(target);
                }}
                className="rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 text-xs font-semibold"
              >
                Use Offer Now
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
