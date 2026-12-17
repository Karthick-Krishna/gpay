import React, { useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Transaction, TransactionCategory } from '../types';
import { SubPageHeader } from '../components/AppShell';
import { TransactionItem } from '../components/TransactionItem';
import { BottomSheet } from '../components/BottomSheet';
import { formatINR, formatMonthYear } from '../utils/format';

type QuickFilter =
  | 'all'
  | 'success'
  | 'failed'
  | 'pending'
  | 'sent'
  | 'received'
  | 'bank'
  | 'upi_lite'
  | 'cashback';

type DateRange = 'all' | 'this_month' | '30d' | '90d';

export const HistoryPage: React.FC = () => {
  const { transactions } = useApp();

  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'all'>('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date();
    const min = minAmount ? Number(minAmount) : null;
    const max = maxAmount ? Number(maxAmount) : null;

    return transactions.filter((tx) => {
      if (q) {
        const hit =
          tx.counterpartyName.toLowerCase().includes(q) ||
          tx.counterpartyUpiId.toLowerCase().includes(q) ||
          tx.referenceId.toLowerCase().includes(q) ||
          (tx.note && tx.note.toLowerCase().includes(q)) ||
          String(tx.amount).includes(q);
        if (!hit) return false;
      }

      if (quickFilter === 'success' && tx.status !== 'success') return false;
      if (quickFilter === 'failed' && tx.status !== 'failed') return false;
      if (quickFilter === 'pending' && tx.status !== 'pending') return false;
      if (quickFilter === 'sent' && tx.direction !== 'sent') return false;
      if (quickFilter === 'received' && tx.direction !== 'received') return false;
      if (quickFilter === 'bank' && tx.sourceType !== 'bank') return false;
      if (quickFilter === 'upi_lite' && tx.sourceType !== 'upi_lite') return false;
      if (quickFilter === 'cashback' && tx.category !== 'cashback') return false;

      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (min !== null && tx.amount < min) return false;
      if (max !== null && tx.amount > max) return false;

      if (dateRange !== 'all') {
        const txDate = new Date(tx.timestamp);
        if (dateRange === 'this_month') {
          if (
            txDate.getMonth() !== now.getMonth() ||
            txDate.getFullYear() !== now.getFullYear()
          ) {
            return false;
          }
        } else {
          const days = dateRange === '30d' ? 30 : 90;
          const cutoff = new Date(now.getTime() - days * 86400000);
          if (txDate < cutoff) return false;
        }
      }

      return true;
    });
  }, [transactions, query, quickFilter, dateRange, categoryFilter, minAmount, maxAmount]);

  const groupedByMonth = useMemo(() => {
    const groups: { month: string; totalSpent: number; items: Transaction[] }[] = [];
    for (const tx of filtered) {
      const m = formatMonthYear(tx.timestamp);
      let g = groups.find((item) => item.month === m);
      if (!g) {
        g = { month: m, totalSpent: 0, items: [] };
        groups.push(g);
      }
      g.items.push(tx);
      if (tx.direction === 'sent' && tx.status === 'success') {
        g.totalSpent += tx.amount;
      }
    }
    return groups;
  }, [filtered]);

  const quickPills: { id: QuickFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'success', label: 'Completed' },
    { id: 'failed', label: 'Failed' },
    { id: 'pending', label: 'Pending' },
    { id: 'sent', label: 'Sent' },
    { id: 'received', label: 'Received' },
    { id: 'bank', label: 'Bank account' },
    { id: 'upi_lite', label: 'UPI Lite' },
  ];

  const activeAdvancedCount =
    (dateRange !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (minAmount ? 1 : 0) +
    (maxAmount ? 1 : 0);

  return (
    <div>
      <SubPageHeader
        title="Transaction history"
        rightSlot={
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Filter transactions"
            className="relative h-9 px-3 rounded-full border border-[var(--sp-border)] flex items-center gap-1.5 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
            {activeAdvancedCount > 0 && (
              <span className="h-4 min-w-4 px-1 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] text-[10px] flex items-center justify-center">
                {activeAdvancedCount}
              </span>
            )}
          </button>
        }
      />

      <div className="px-4 pb-6 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--sp-text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions"
            className="w-full h-11 rounded-full bg-[var(--sp-surface-2)] pl-11 pr-9 text-sm text-[var(--sp-text)] placeholder:text-[var(--sp-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sp-primary)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sp-text-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="sp-hscroll gap-2 pb-1">
          {quickPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setQuickFilter(pill.id)}
              className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                quickFilter === pill.id
                  ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49] font-semibold'
                  : 'bg-[var(--sp-bg)] border-[var(--sp-border)] text-[var(--sp-text-muted)] hover:bg-[var(--sp-surface)]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {groupedByMonth.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Filter className="h-8 w-8 text-[var(--sp-text-subtle)] mx-auto" />
            <p className="text-sm font-medium text-[var(--sp-text)]">No transactions found</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setQuickFilter('all');
                setDateRange('all');
                setCategoryFilter('all');
                setMinAmount('');
                setMaxAmount('');
              }}
              className="mt-2 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-4 py-1.5 text-xs font-semibold"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedByMonth.map((group) => (
              <section key={group.month}>
                <div className="flex items-center justify-between px-1 mb-1">
                  <h2 className="text-[16px] font-semibold text-[var(--sp-text)]">{group.month}</h2>
                  <span className="text-[13px] font-medium text-[var(--sp-text-muted)] tabular-nums">
                    {formatINR(group.totalSpent)}
                  </span>
                </div>
                <div className="-mx-4">
                  {group.items.map((tx) => (
                    <TransactionItem key={tx.id} transaction={tx} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <BottomSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter transactions"
      >
        <div className="space-y-5">
          <div>
            <p className="text-xs font-medium text-[var(--sp-text-muted)] mb-2">Date range</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'All time' },
                { id: 'this_month', label: 'This month' },
                { id: '30d', label: 'Last 30 days' },
                { id: '90d', label: 'Last 90 days' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDateRange(d.id as DateRange)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium border ${
                    dateRange === d.id
                      ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                      : 'border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--sp-text-muted)] mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'p2p', label: 'People' },
                { id: 'merchant', label: 'Businesses' },
                { id: 'recharge', label: 'Recharge' },
                { id: 'bill', label: 'Bills' },
                { id: 'bank_transfer', label: 'Bank transfer' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id as TransactionCategory | 'all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                    categoryFilter === cat.id
                      ? 'border-[var(--sp-primary)] bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)]'
                      : 'border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--sp-text-muted)] mb-2">Amount (₹)</p>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                min={0}
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                placeholder="Min ₹"
                className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-2 text-sm text-[var(--sp-text)]"
              />
              <input
                type="number"
                min={0}
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                placeholder="Max ₹"
                className="rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-2 text-sm text-[var(--sp-text)]"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setDateRange('all');
                setCategoryFilter('all');
                setMinAmount('');
                setMaxAmount('');
              }}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setFilterSheetOpen(false)}
              className="flex-1 rounded-full bg-[var(--sp-primary)] text-[var(--sp-on-primary)] py-2.5 text-sm font-semibold"
            >
              Show ({filtered.length})
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
