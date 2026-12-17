import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  Filter,
  MoreVertical,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TransactionCategory } from '../types';
import { MonthlyTransactionList } from '../components/MonthlyTransactionList';
import { BottomSheet } from '../components/BottomSheet';

type StatusFilter = 'all' | 'success' | 'failed' | 'pending';
type MethodFilter = 'all' | 'bank' | 'upi_lite';
type DirectionFilter = 'all' | 'sent' | 'received';
type DateRange = 'all' | 'this_month' | '30d' | '90d';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, bankAccounts, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [methodFilter, setMethodFilter] = useState<MethodFilter>('all');
  const [directionFilter, setDirectionFilter] = useState<DirectionFilter>('all');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'all'>('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const [activeChipSheet, setActiveChipSheet] = useState<
    'all' | 'status' | 'method' | 'date' | 'type' | null
  >(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const primaryBank = bankAccounts.find((b) => b.isDefault) ?? bankAccounts[0];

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

      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (methodFilter !== 'all' && tx.sourceType !== methodFilter) return false;
      if (directionFilter !== 'all' && tx.direction !== directionFilter) return false;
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
  }, [
    transactions,
    query,
    statusFilter,
    methodFilter,
    directionFilter,
    dateRange,
    categoryFilter,
    minAmount,
    maxAmount,
  ]);

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (methodFilter !== 'all' ? 1 : 0) +
    (directionFilter !== 'all' ? 1 : 0) +
    (dateRange !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (minAmount ? 1 : 0) +
    (maxAmount ? 1 : 0);

  const resetAllFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setMethodFilter('all');
    setDirectionFilter('all');
    setDateRange('all');
    setCategoryFilter('all');
    setMinAmount('');
    setMaxAmount('');
  };

  const statusLabel =
    statusFilter === 'all'
      ? 'Status'
      : statusFilter === 'success'
        ? 'Completed'
        : statusFilter === 'failed'
          ? 'Failed'
          : 'Pending';

  const methodLabel =
    methodFilter === 'all'
      ? 'Payment method'
      : methodFilter === 'bank'
        ? primaryBank?.shortName || 'Bank account'
        : 'UPI Lite';

  const dateLabel =
    dateRange === 'all'
      ? 'Date'
      : dateRange === 'this_month'
        ? 'This month'
        : dateRange === '30d'
          ? 'Last 30 days'
          : 'Last 90 days';

  const typeLabel =
    directionFilter === 'all'
      ? 'Type'
      : directionFilter === 'sent'
        ? 'Paid'
        : 'Received';

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)]">
      {/* Top Sticky Search Pill + Filter Dropdown Chips matching Google Pay UI */}
      <header className="sticky top-0 z-30 bg-[var(--sp-bg)] px-4 pt-3 pb-3 space-y-3">
        {/* Outlined Pill Search Bar with < Back + Input + 3-dot Menu */}
        <div className="h-[48px] rounded-full border border-[#747775]/55 dark:border-[var(--sp-border)] bg-[var(--sp-bg)] px-2 flex items-center gap-1">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="h-9 w-9 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
          >
            <ChevronLeft className="h-6 w-6 stroke-[1.75]" />
          </button>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions"
            aria-label="Search transactions"
            className="flex-1 min-w-0 bg-transparent text-[16px] text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#5F6368] dark:placeholder:text-[var(--sp-text-muted)] focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#444746] dark:text-[var(--sp-text-muted)] hover:bg-black/5 shrink-0"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="h-9 w-9 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 shrink-0"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>

        {/* Filter Icon + Dropdown Chips Row */}
        <div className="sp-hscroll items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveChipSheet('all')}
            aria-label="All filters"
            className="relative h-8 w-8 rounded-lg flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-[var(--sp-surface)] shrink-0"
          >
            <SlidersHorizontal className="h-4.5 w-4.5" />
            {activeFilterCount > 0 && (
              <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-[#0B57D0]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveChipSheet('status')}
            className={`shrink-0 h-8 rounded-lg border px-3 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${
              statusFilter !== 'all'
                ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                : 'bg-[var(--sp-bg)] border-[#747775]/50 dark:border-[var(--sp-border)] text-[#1F1F1F] dark:text-[var(--sp-text)]'
            }`}
          >
            <span>{statusLabel}</span>
            <ChevronDown className="h-4 w-4 text-[#444746]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveChipSheet('method')}
            className={`shrink-0 h-8 rounded-lg border px-3 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${
              methodFilter !== 'all'
                ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                : 'bg-[var(--sp-bg)] border-[#747775]/50 dark:border-[var(--sp-border)] text-[#1F1F1F] dark:text-[var(--sp-text)]'
            }`}
          >
            <span>{methodLabel}</span>
            <ChevronDown className="h-4 w-4 text-[#444746]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveChipSheet('date')}
            className={`shrink-0 h-8 rounded-lg border px-3 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${
              dateRange !== 'all'
                ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                : 'bg-[var(--sp-bg)] border-[#747775]/50 dark:border-[var(--sp-border)] text-[#1F1F1F] dark:text-[var(--sp-text)]'
            }`}
          >
            <span>{dateLabel}</span>
            <ChevronDown className="h-4 w-4 text-[#444746]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveChipSheet('type')}
            className={`shrink-0 h-8 rounded-lg border px-3 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${
              directionFilter !== 'all'
                ? 'bg-[#D3E3FD] border-[#0B57D0]/30 text-[#041E49]'
                : 'bg-[var(--sp-bg)] border-[#747775]/50 dark:border-[var(--sp-border)] text-[#1F1F1F] dark:text-[var(--sp-text)]'
            }`}
          >
            <span>{typeLabel}</span>
            <ChevronDown className="h-4 w-4 text-[#444746]" />
          </button>
        </div>
      </header>

      {/* Month-Split Transaction History List */}
      <div className="px-4 pb-8">
        {filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <Filter className="h-8 w-8 text-[var(--sp-text-subtle)] mx-auto" />
            <p className="text-sm font-medium text-[var(--sp-text)]">No transactions found</p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-2 rounded-full bg-[var(--sp-primary-container)] text-[var(--sp-on-primary-container)] px-4 py-1.5 text-xs font-semibold"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <MonthlyTransactionList
            transactions={filtered}
            stickyHeaderTopClass="top-[116px]"
          />
        )}
      </div>

      {/* Status Chip Sheet */}
      <BottomSheet
        open={activeChipSheet === 'status'}
        onClose={() => setActiveChipSheet(null)}
        title="Status"
      >
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All transactions' },
            { id: 'success', label: 'Completed' },
            { id: 'pending', label: 'Pending' },
            { id: 'failed', label: 'Failed' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStatusFilter(item.id as StatusFilter);
                setActiveChipSheet(null);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
                statusFilter === item.id
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'hover:bg-[var(--sp-surface)] text-[var(--sp-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Payment Method Chip Sheet */}
      <BottomSheet
        open={activeChipSheet === 'method'}
        onClose={() => setActiveChipSheet(null)}
        title="Payment method"
      >
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All payment methods' },
            { id: 'bank', label: `${primaryBank?.bankName || 'HSBC Bank'} ${primaryBank?.maskedAccount || '••••5366'}` },
            { id: 'upi_lite', label: 'UPI Lite' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMethodFilter(item.id as MethodFilter);
                setActiveChipSheet(null);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
                methodFilter === item.id
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'hover:bg-[var(--sp-surface)] text-[var(--sp-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Date Range Chip Sheet */}
      <BottomSheet
        open={activeChipSheet === 'date'}
        onClose={() => setActiveChipSheet(null)}
        title="Date"
      >
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All time' },
            { id: 'this_month', label: 'This month' },
            { id: '30d', label: 'Last 30 days' },
            { id: '90d', label: 'Last 90 days' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDateRange(item.id as DateRange);
                setActiveChipSheet(null);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
                dateRange === item.id
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'hover:bg-[var(--sp-surface)] text-[var(--sp-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Direction / Type Chip Sheet */}
      <BottomSheet
        open={activeChipSheet === 'type'}
        onClose={() => setActiveChipSheet(null)}
        title="Payment type"
      >
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All (Paid & Received)' },
            { id: 'sent', label: 'Paid' },
            { id: 'received', label: 'Received' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDirectionFilter(item.id as DirectionFilter);
                setActiveChipSheet(null);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
                directionFilter === item.id
                  ? 'bg-[#D3E3FD] text-[#041E49]'
                  : 'hover:bg-[var(--sp-surface)] text-[var(--sp-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Full Filter Sheet (Sliders icon) */}
      <BottomSheet
        open={activeChipSheet === 'all'}
        onClose={() => setActiveChipSheet(null)}
        title="Filter transactions"
      >
        <div className="space-y-5">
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
              onClick={resetAllFilters}
              className="flex-1 rounded-full border border-[var(--sp-border)] py-2.5 text-sm font-medium text-[var(--sp-text)]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setActiveChipSheet(null)}
              className="flex-1 rounded-full bg-[#0B57D0] text-white py-2.5 text-sm font-semibold"
            >
              Show ({filtered.length})
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Overflow 3-dot Menu Sheet */}
      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Options">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              showToast(`Exported statement (${filtered.length} transactions)`, 'success');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Get statement
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              resetAllFilters();
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Clear all filters
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/help');
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            Get help
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
