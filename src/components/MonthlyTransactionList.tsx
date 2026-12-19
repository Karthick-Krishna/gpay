import React, { useMemo } from 'react';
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

/**
 * Renders transactions grouped by month using Google Pay India's full-bleed
 * soft slate month band (`year` above `Month`, monthly debit total on right).
 */
export const MonthlyTransactionList: React.FC<MonthlyTransactionListProps> = ({
  transactions,
  stickyHeaderTopClass = 'top-0',
}) => {
  const groups = useMemo(() => groupTransactionsByMonth(transactions), [transactions]);

  return (
    <div className="space-y-1">
      {groups.map((group) => (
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
            {group.items.map((tx) => (
              <TransactionItem key={tx.id} transaction={tx} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
