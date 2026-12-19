import React, { useEffect } from 'react';
import { Delete } from 'lucide-react';

interface PaymentKeypadProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit?: () => void;
  maxAmount?: number;
}

const KEY_DEFS: { key: string; letters?: string }[] = [
  { key: '1' },
  { key: '2', letters: 'ABC' },
  { key: '3', letters: 'DEF' },
  { key: '4', letters: 'GHI' },
  { key: '5', letters: 'JKL' },
  { key: '6', letters: 'MNO' },
  { key: '7', letters: 'PQRS' },
  { key: '8', letters: 'TUV' },
  { key: '9', letters: 'WXYZ' },
  { key: '.' },
  { key: '0' },
  { key: 'del' },
];

export const PaymentKeypad: React.FC<PaymentKeypadProps> = ({
  value,
  onChange,
  onSubmit,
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
      } else if (e.key === 'Enter' && onSubmit) {
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="w-full select-none bg-[#D4D7DC] dark:bg-[#1E1F22] px-[6px] pt-[7px] pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="grid grid-cols-3 gap-x-[6px] gap-y-[7px]">
        {KEY_DEFS.map(({ key, letters }) => {
          const isTransparent = key === '.' || key === 'del';

          if (isTransparent) {
            return (
              <button
                key={key}
                type="button"
                onClick={() => applyChar(key)}
                aria-label={key === 'del' ? 'Backspace' : 'Decimal point'}
                className="h-[52px] rounded-[6px] flex items-center justify-center text-[#1F1F1F] dark:text-[#E8EAED] active:bg-black/5 dark:active:bg-white/10 transition-colors"
              >
                {key === 'del' ? (
                  <Delete className="h-[24px] w-[24px] stroke-[1.7]" />
                ) : (
                  <span className="text-[28px] leading-none font-medium pb-1">.</span>
                )}
              </button>
            );
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => applyChar(key)}
              aria-label={key}
              className="h-[52px] rounded-[6px] bg-white dark:bg-[#32353A] shadow-[0_1px_0_rgba(0,0,0,0.28)] active:bg-[#EBEDF0] dark:active:bg-[#3F4349] flex flex-col items-center justify-center leading-none transition-colors"
            >
              <span
                className={`text-[25px] font-normal text-[#1F1F1F] dark:text-white leading-none ${
                  key === '1' ? '-mt-2' : ''
                }`}
              >
                {key}
              </span>
              {letters && (
                <span className="text-[10px] font-bold tracking-[0.12em] text-[#1F1F1F] dark:text-[#DADCE0] mt-[3px] leading-none">
                  {letters}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
