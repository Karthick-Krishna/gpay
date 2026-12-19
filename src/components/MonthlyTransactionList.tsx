import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Transaction } from '../types';
import { TransactionItem } from './TransactionItem';
import { formatINR } from '../utils/format';

export interface MonthlyTransactionGroup {
  key: string;
  year: string;
  month: string;
  totalSpent: number;
  items: Transaction[];
}

export function groupTransactionsByMonth(transactions: Transaction[]): MonthlyTransactionGroup[] {
  const sorted = [...transactions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const groups: MonthlyTransactionGroup[] = [];
  for (const tx of sorted) {
    const d = new Date(tx.timestamp);
    const year = String(d.getFullYear());
    const month = d.toLocaleDateString('en-IN', { month: 'long' });
    const key = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, year, month, totalSpent: 0, items: [] };
      groups.push(group);
    }
    group.items.push(tx);
    if (tx.direction === 'sent' && tx.status === 'success') {
      group.totalSpent += tx.amount;
    }
  }
  return groups;
}

interface MonthlyTransactionListProps {
  transactions: Transaction[];
  stickyHeaderTopClass?: string;
}

const BATCH_SIZE = 100;

/**
 * Renders transactions grouped by month using Google Pay India's full-bleed
 * soft slate month band (`year` above `Month`, monthly debit total on right).
 * Uses progressive scroll loading so large histories (1,500+ items) stay instant
 * while monthly totals always reflect all matching transactions.
 */
export const MonthlyTransactionList: React.FC<MonthlyTransactionListProps> = ({
  transactions,
  stickyHeaderTopClass = 'top-0',
}) => {
  const groups = useMemo(() => groupTransactionsByMonth(transactions), [transactions]);
  const [visibleLimit, setVisibleLimit] = useState(BATCH_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleLimit(BATCH_SIZE);
  }, [transactions.length]);

  useEffect(() => {
    if (visibleLimit >= transactions.length) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => Math.min(transactions.length, prev + BATCH_SIZE));
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleLimit, transactions.length]);

  let remaining = visibleLimit;

  return (
    <div className="space-y-1">
      {groups.map((group) => {
        if (remaining <= 0) return null;
        const visibleItems = group.items.slice(0, remaining);
        remaining -= visibleItems.length;

        return (
          <section key={group.key} aria-label={`${group.month} ${group.year}`}>
            <div
              className={`sticky ${stickyHeaderTopClass} z-10 -mx-4 px-5 py-3.5 bg-[#F8F9FC] dark:bg-[var(--sp-surface)] flex items-center justify-between`}
            >
              <div>
                <p className="text-[13px] font-normal text-[#444746] dark:text-[var(--sp-text-muted)] leading-none">
                  {group.year}
                </p>
                <h3 className="text-[23px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-tight mt-0.5">
                  {group.month}
                </h3>
              </div>
              <span className="text-[20px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] tabular-nums">
                {formatINR(group.totalSpent, true)}
              </span>
            </div>

            <div className="-mx-4 py-1">
              {visibleItems.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))}
            </div>
          </section>
        );
      })}

      {visibleLimit < transactions.length && (
        <div ref={sentinelRef} className="py-4 text-center">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => Math.min(transactions.length, prev + BATCH_SIZE))}
            className="rounded-full border border-[var(--sp-border)] px-5 py-2 text-xs font-medium text-[#0B57D0] dark:text-[#A8C7FA] hover:bg-[var(--sp-surface)]"
          >
            Load more ({transactions.length - visibleLimit} remaining)
          </button>
        </div>
      )}
    </div>
  );
};
