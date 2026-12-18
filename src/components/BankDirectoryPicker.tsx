import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, MoreVertical, X } from 'lucide-react';
import { BankCatalogEntry } from '../data/mockData';
import { BankLogo } from './BankLogo';
import { BottomSheet } from './BottomSheet';
import { UpiOfficialLogo } from './UpiOfficialLogo';

const INDEX_ITEMS = [
  '☆',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

const RupayUpiFooterMark: React.FC = () => (
  <div className="flex flex-col items-center justify-center leading-none select-none" aria-label="RuPay UPI">
    <div className="inline-flex items-center gap-0.5">
      <span className="text-[12.5px] font-extrabold italic tracking-tight text-[#1B2A6B] dark:text-[#C2E7FF]">
        RuPay
      </span>
      <svg viewBox="0 0 14 14" className="w-3 h-3" fill="none" aria-hidden="true">
        <path d="M1.5 1.5L7.5 7L1.5 12.5L4 7L1.5 1.5Z" fill="#F27B1A" />
        <path d="M5.5 1.5L11.5 7L5.5 12.5L8 7L5.5 1.5Z" fill="#097A3E" />
      </svg>
    </div>
    <div className="inline-flex items-center gap-0.5 mt-0.5">
      <span className="text-[12px] font-extrabold italic tracking-tight text-[#5F6368] dark:text-[#C4C7C5]">
        UPI
      </span>
      <svg viewBox="0 0 14 14" className="w-2.5 h-2.5" fill="none" aria-hidden="true">
        <path d="M1.5 1.5L7.5 7L1.5 12.5L4 7L1.5 1.5Z" fill="#F27B1A" />
        <path d="M5.5 1.5L11.5 7L5.5 12.5L8 7L5.5 1.5Z" fill="#097A3E" />
      </svg>
    </div>
  </div>
);

interface BankDirectoryPickerProps {
  titleLine1: string;
  titleLine2?: string;
  searchPlaceholder: string;
  featuredBanks: BankCatalogEntry[];
  allBanks: BankCatalogEntry[];
  rowSuffix?: string;
  footerMode?: 'rupay-upi' | 'upi';
  menuTitle?: string;
  menuFaqLabel?: string;
  onSelectBank: (bank: BankCatalogEntry) => void;
  onBack: () => void;
  onOpenHelp: () => void;
}

export const BankDirectoryPicker: React.FC<BankDirectoryPickerProps> = ({
  titleLine1,
  titleLine2,
  searchPlaceholder,
  featuredBanks,
  allBanks,
  rowSuffix,
  footerMode = 'rupay-upi',
  menuTitle = 'Options',
  menuFaqLabel = 'Bank linking FAQs',
  onSelectBank,
  onBack,
  onOpenHelp,
}) => {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<string | null>(null);
  const isDraggingRef = useRef(false);
  const clearBubbleTimer = useRef<number | null>(null);

  const sortedBanks = useMemo(
    () => [...allBanks].sort((a, b) => a.name.localeCompare(b.name)),
    [allBanks]
  );

  const filteredBanks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedBanks;
    return sortedBanks.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q)
    );
  }, [query, sortedBanks]);

  // Map each starting letter A-Z to the first matching bank index in filteredBanks
  const letterToFirstBankName = useMemo(() => {
    const map = new Map<string, string>();
    for (const bank of filteredBanks) {
      const letter = bank.name.charAt(0).toUpperCase();
      if (/^[A-Z]$/.test(letter) && !map.has(letter)) {
        map.set(letter, bank.name);
      }
    }
    return map;
  }, [filteredBanks]);

  const jumpToIndex = (symbol: string) => {
    setActiveIndex(symbol);
    if (clearBubbleTimer.current) window.clearTimeout(clearBubbleTimer.current);
    clearBubbleTimer.current = window.setTimeout(() => setActiveIndex(null), 700);

    if (symbol === '☆') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Find target letter, or nearest following/preceding available letter
    const startCode = symbol.charCodeAt(0);
    let targetLetter: string | null = letterToFirstBankName.has(symbol) ? symbol : null;
    if (!targetLetter) {
      for (let offset = 1; offset < 26; offset++) {
        const up = String.fromCharCode(startCode + offset);
        if (startCode + offset <= 90 && letterToFirstBankName.has(up)) {
          targetLetter = up;
          break;
        }
        const down = String.fromCharCode(startCode - offset);
        if (startCode - offset >= 65 && letterToFirstBankName.has(down)) {
          targetLetter = down;
          break;
        }
      }
    }

    if (targetLetter) {
      const el = document.getElementById(`bank-letter-${targetLetter}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRailPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDraggingRef.current) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const letter = hit?.getAttribute('data-rail-letter');
    if (letter) {
      jumpToIndex(letter);
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--sp-bg)] relative pb-20">
      {/* Top Sticky Pill Search Header matching Google Pay screenshot */}
      <header className="sticky top-0 z-30 bg-[var(--sp-bg)] px-4 pt-3 pb-2.5">
        <search>
          <div className="h-[50px] rounded-full border border-[#747775]/80 dark:border-[var(--sp-border)] bg-[var(--sp-bg)] flex items-center px-1.5 gap-0.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="h-9.5 w-9.5 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <ChevronLeft className="h-5.5 w-5.5 stroke-[1.9]" />
            </button>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="flex-1 min-w-0 h-full bg-transparent px-1 text-[16px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] placeholder:text-[#444746] dark:placeholder:text-[#C4C7C5] focus:outline-none"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="h-8.5 w-8.5 rounded-full flex items-center justify-center text-[#444746] dark:text-[#C4C7C5] hover:bg-black/5 shrink-0"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="More options"
              className="h-9.5 w-9.5 rounded-full flex items-center justify-center text-[#1F1F1F] dark:text-[var(--sp-text)] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </search>
      </header>

      {/* Main Column with right gutter reserved for A-Z index rail */}
      <div className="pl-6 pr-10 pt-4">
        <h1 className="text-[26px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-[1.24] tracking-[-0.01em] mb-5">
          {titleLine1}
          {titleLine2 && (
            <>
              <br />
              {titleLine2}
            </>
          )}
        </h1>

        {/* 2x3 Featured Bank Grid */}
        {!query.trim() && featuredBanks.length > 0 && (
          <section aria-label="Popular banks" className="mb-6">
            <div className="grid grid-cols-2 gap-2.5">
              {featuredBanks.map((bank) => (
                <button
                  key={bank.name}
                  type="button"
                  onClick={() => onSelectBank(bank)}
                  className="rounded-2xl bg-[#F4F6FA] dark:bg-[var(--sp-surface)] hover:bg-[#EAF0F9] dark:hover:bg-[var(--sp-surface-2)] px-3.5 py-3 min-h-[76px] flex items-center gap-3 text-left sp-press"
                >
                  <BankLogo bank={bank} size={34} />
                  <span className="text-[14px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-[1.25]">
                    {bank.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* All Banks Alphabetical List */}
        <section aria-labelledby="all-banks-heading">
          <h2
            id="all-banks-heading"
            className="text-[15.5px] font-medium text-[#1F1F1F] dark:text-[var(--sp-text)] mb-2"
          >
            All banks
          </h2>

          {filteredBanks.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--sp-text-muted)]">
              No banks found matching “{query}”
            </p>
          ) : (
            <div className="space-y-0.5">
              {filteredBanks.map((bank) => {
                const firstLetter = bank.name.charAt(0).toUpperCase();
                const isFirstForLetter = letterToFirstBankName.get(firstLetter) === bank.name;
                return (
                  <button
                    key={bank.name}
                    id={isFirstForLetter ? `bank-letter-${firstLetter}` : undefined}
                    type="button"
                    onClick={() => onSelectBank(bank)}
                    className="w-full py-3 px-1 flex items-center gap-3.5 text-left hover:bg-[#F4F6FA] dark:hover:bg-[var(--sp-surface)] rounded-xl transition-colors scroll-mt-[74px]"
                  >
                    <BankLogo bank={bank} size={34} />
                    <span className="text-[15.5px] font-normal text-[#1F1F1F] dark:text-[var(--sp-text)] leading-[1.3]">
                      {rowSuffix ? `${bank.name} ${rowSuffix}` : bank.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right-Edge A-Z Fast-Scroll Rail matching Google Pay screenshot */}
      {filteredBanks.length > 6 && (
        <div className="fixed top-[140px] bottom-5 inset-x-0 mx-auto w-full max-w-[430px] pointer-events-none z-20 flex justify-end items-stretch pr-1.5">
          {activeIndex && (
            <div className="self-center mr-3 h-10 w-10 rounded-full bg-[#0B57D0] text-white text-base font-semibold flex items-center justify-center shadow-md">
              {activeIndex}
            </div>
          )}
          <nav
            aria-label="Alphabetical bank index"
            onPointerUp={() => {
              isDraggingRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingRef.current = false;
            }}
            onPointerMove={handleRailPointerMove}
            className="pointer-events-auto w-[22px] rounded-full bg-[#F4F6FA]/95 dark:bg-[var(--sp-surface)]/95 py-1.5 flex flex-col items-center justify-between select-none touch-none"
          >
            {INDEX_ITEMS.map((item) => {
              const isAvailable = item === '☆' || letterToFirstBankName.has(item);
              return (
                <button
                  key={item}
                  type="button"
                  data-rail-letter={item}
                  aria-label={item === '☆' ? 'Jump to popular banks' : `Jump to banks starting with ${item}`}
                  onPointerDown={(e) => {
                    isDraggingRef.current = true;
                    e.currentTarget.releasePointerCapture?.(e.pointerId);
                    jumpToIndex(item);
                  }}
                  onClick={() => jumpToIndex(item)}
                  className={`w-full flex-1 flex items-center justify-center text-[10.5px] leading-none font-medium transition-colors ${
                    activeIndex === item
                      ? 'text-[#0B57D0] font-bold'
                      : isAvailable
                        ? 'text-[#444746] dark:text-[#C4C7C5]'
                        : 'text-[#8E918F]/70 dark:text-[#747775]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Bottom Sticky Gradient Footer matching RuPay / UPI badge in screenshot */}
      <footer className="fixed bottom-0 inset-x-0 mx-auto w-full max-w-[430px] pointer-events-none z-20 bg-gradient-to-t from-[var(--sp-bg)] via-[var(--sp-bg)]/92 to-transparent pt-7 pb-3 flex items-center justify-center">
        {footerMode === 'rupay-upi' ? (
          <RupayUpiFooterMark />
        ) : (
          <div className="flex flex-col items-center leading-none">
            <span className="text-[7px] font-semibold tracking-wider text-[var(--sp-text-muted)] uppercase mb-0.5">
              POWERED BY
            </span>
            <UpiOfficialLogo className="w-[54px] h-auto" />
          </div>
        )}
      </footer>

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={menuTitle}>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenHelp();
            }}
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-[var(--sp-surface)] text-sm font-medium text-[var(--sp-text)]"
          >
            {menuFaqLabel}
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
