import React, { useState } from 'react';
import { INDIAN_BANKS_CATALOG } from '../data/mockData';

export interface BankLogoSubject {
  name?: string;
  bankName?: string;
  shortName?: string;
  logoPath?: string;
  color?: string;
  accentColor?: string;
}

export function resolveBankLogoPath(bank?: BankLogoSubject): string | undefined {
  if (!bank) return undefined;
  if (bank.logoPath) return bank.logoPath;
  const targetName = (bank.name ?? bank.bankName ?? '').toLowerCase().trim();
  const targetShort = (bank.shortName ?? '').toLowerCase().trim();
  const found = INDIAN_BANKS_CATALOG.find(
    (entry) =>
      (targetName && entry.name.toLowerCase() === targetName) ||
      (targetShort && entry.shortName.toLowerCase() === targetShort)
  );
  return found?.logoPath;
}

interface BankLogoProps {
  bank?: BankLogoSubject;
  size?: number;
  variant?: 'circle' | 'card-chip' | 'plain';
  className?: string;
}

export const BankLogo: React.FC<BankLogoProps> = ({
  bank,
  size = 38,
  variant = 'circle',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const logoPath = resolveBankLogoPath(bank);
  const accent = bank?.color ?? bank?.accentColor ?? '#0B57D0';
  const shortLabel = (bank?.shortName ?? bank?.name ?? bank?.bankName ?? 'BK').slice(0, 4);
  const label = bank?.name ?? bank?.bankName ?? bank?.shortName ?? 'Bank';

  if (variant === 'card-chip') {
    return (
      <div
        className={`rounded-lg border border-[#E0E2E0] bg-white flex items-center justify-center shrink-0 p-2 ${className}`}
      >
        {logoPath && !imgError ? (
          <img
            src={logoPath}
            alt={label}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="text-xs font-bold" style={{ color: accent }}>
            {shortLabel}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'plain') {
    return logoPath && !imgError ? (
      <img
        src={logoPath}
        alt={label}
        loading="lazy"
        decoding="async"
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 ${className}`}
      />
    ) : (
      <div
        style={{ width: size, height: size, backgroundColor: accent }}
        className={`rounded-full text-white flex items-center justify-center text-[10px] font-bold shrink-0 ${className}`}
      >
        {shortLabel}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full bg-white border border-[#E3E5E8] flex items-center justify-center shrink-0 overflow-hidden p-1.5 ${className}`}
    >
      {logoPath && !imgError ? (
        <img
          src={logoPath}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain"
        />
      ) : (
        <span
          className="w-full h-full rounded-full text-white flex items-center justify-center text-[10px] font-bold"
          style={{ backgroundColor: accent }}
        >
          {shortLabel}
        </span>
      )}
    </div>
  );
};
