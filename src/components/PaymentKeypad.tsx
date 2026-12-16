import React, { useEffect } from 'react';
import { Delete } from 'lucide-react';

interface PaymentKeypadProps {
  value: string;
  onChange: (next: string) => void;
  maxAmount?: number;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'] as const;

export const PaymentKeypad: React.FC<PaymentKeypadProps> = ({
  value,
  onChange,
  maxAmount = 100000,
}) => {
  const applyChar = (key: string) => {
    if (key === 'del') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === '.') {
      if (value.includes('.')) return;
      onChange(value === '' ? '0.' : `${value}.`);
      return;
    }
    const next = value === '0' ? key : `${value}${key}`;
    if (next.includes('.')) {
      const [, dec] = next.split('.');
      if (dec && dec.length > 2) return;
    }
    const num = Number(next);
    if (!Number.isNaN(num) && num <= maxAmount) {
      onChange(next);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (/^[0-9]$/.test(e.key)) {
        applyChar(e.key);
      } else if (e.key === '.') {
        applyChar('.');
      } else if (e.key === 'Backspace') {
        applyChar('del');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const addQuick = (delta: number) => {
    const current = Number(value || '0');
    const next = Math.min(maxAmount, current + delta);
    onChange(String(next));
  };

  return (
    <div className="w-full select-none">
      <div className="flex items-center justify-center gap-2 mb-3">
        {[100, 500, 1000, 2000].map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => addQuick(amt)}
            className="rounded-full border border-[var(--sp-border)] bg-[var(--sp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] sp-press"
          >
            +₹{amt}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5 max-w-[340px] mx-auto">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => applyChar(key)}
            aria-label={key === 'del' ? 'Backspace' : key}
            className="h-13 rounded-2xl flex items-center justify-center text-xl font-medium text-[var(--sp-text)] hover:bg-[var(--sp-surface-2)] active:bg-[var(--sp-surface-3)] transition-colors sp-press"
          >
            {key === 'del' ? <Delete className="h-5 w-5" /> : key}
          </button>
        ))}
      </div>
    </div>
  );
};
