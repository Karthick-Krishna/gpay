import React from 'react';
import { BankAccount } from '../types';

export const HomePromoIllustration: React.FC = () => (
  <svg viewBox="0 0 180 120" className="w-36 h-24 shrink-0" fill="none" aria-hidden="true">
    <ellipse cx="105" cy="98" rx="68" ry="12" fill="#E6F2FF" />
    <circle cx="48" cy="24" r="6" fill="#FBC02D" />
    <circle cx="48" cy="24" r="3.5" fill="#FDD835" />
    <circle cx="42" cy="40" r="8" fill="#FBC02D" />
    <circle cx="42" cy="40" r="5" fill="#FDD835" />
    <path d="M114 8L116 14L122 16L116 18L114 24L112 18L106 16L112 14Z" fill="#FDD835" />
    <rect x="68" y="14" width="60" height="86" rx="10" fill="#B6D4FE" />
    <rect x="72" y="19" width="52" height="76" rx="7" fill="#FFFFFF" />
    <path d="M98 29L85 36H111L98 29Z" fill="#1A73E8" />
    <rect x="88" y="38" width="3.5" height="10" rx="1" fill="#1A73E8" />
    <rect x="96.2" y="38" width="3.5" height="10" rx="1" fill="#1A73E8" />
    <rect x="104.5" y="38" width="3.5" height="10" rx="1" fill="#1A73E8" />
    <rect x="85" y="49" width="26" height="3" rx="1" fill="#1A73E8" />
    <rect x="84" y="61" width="28" height="34" rx="3" fill="#34A853" />
    <circle cx="98" cy="76" r="6" fill="#81C995" />
    <rect x="14" y="83" width="32" height="12" rx="4" fill="#4285F4" />
    <path d="M20 83L24 75H36L41 83Z" fill="#669DF6" />
    <circle cx="22" cy="95" r="4" fill="#1F1F1F" />
    <circle cx="39" cy="95" r="4" fill="#1F1F1F" />
    <rect x="46" y="70" width="28" height="26" rx="3" fill="#FBC02D" />
    <rect x="44" y="65" width="32" height="7" rx="2" fill="#FDD835" />
    <rect x="57" y="65" width="6" height="31" fill="#EA4335" />
    <path d="M60 65C55 58 48 61 52 65H60ZM60 65C65 58 72 61 68 65H60Z" fill="#EA4335" />
    <rect x="128" y="57" width="22" height="18" rx="2" fill="#FFFFFF" stroke="#D2E3FC" />
    <path d="M126 57L139 46L152 57Z" fill="#EA4335" />
    <rect x="136" y="65" width="6" height="10" fill="#8AB4F8" />
    <rect x="126" y="74" width="34" height="22" rx="4" fill="#FBC02D" />
    <rect x="126" y="74" width="34" height="5" rx="2.5" fill="#FDD835" />
    <rect x="126" y="82" width="34" height="4" rx="2" fill="#F9AB00" />
    <rect x="126" y="89" width="34" height="4" rx="2" fill="#F9AB00" />
  </svg>
);

export const MoneyBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 400 130" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="moneySky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E6F4FA" />
        <stop offset="100%" stopColor="#F5FBFE" />
      </linearGradient>
    </defs>
    <rect width="400" height="130" fill="url(#moneySky)" />
    <circle cx="110" cy="40" r="8" fill="#FDE293" />
    <rect x="134" y="32" width="38" height="12" rx="6" fill="#D2EBF7" />
    <path d="M0 95 Q80 55 180 95 T360 88 L400 88 L400 130 L0 130 Z" fill="#D5EDD9" />
    <path d="M160 110 Q240 65 340 105 L400 95 L400 130 L160 130 Z" fill="#C4E7CB" />
    <rect x="225" y="42" width="12" height="54" fill="#B8E0D2" />
    <rect x="242" y="34" width="14" height="62" fill="#A6D9C8" />
    <rect x="262" y="52" width="12" height="44" fill="#CBEBD6" />
    <path d="M295 100 L330 22 L400 22 L400 100 Z" fill="#BCE1F2" opacity="0.7" />
    <path d="M0 115 Q180 96 400 112 L400 130 L0 130 Z" fill="var(--sp-bg)" />
    <circle cx="362" cy="84" r="5" fill="#E0A96D" />
    <path d="M356 90 L368 90 L364 108 L354 108 Z" fill="#F9AB00" />
    <path d="M354 108 L348 124 L354 124 L360 110 L368 124 L373 124 L365 108 Z" fill="#4A6572" />
  </svg>
);

export const YouBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 400 160" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="youSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FDF4DC" />
        <stop offset="100%" stopColor="#FFFDF7" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#youSky)" />
    <circle cx="285" cy="95" r="42" fill="#FDEAB8" opacity="0.7" />
    <path d="M0 120 Q110 85 240 115 T400 105 L400 160 L0 160 Z" fill="#E8F3E8" />
    <path d="M180 135 Q290 95 400 125 L400 160 L180 160 Z" fill="#DCEFD9" />
    <rect x="373" y="92" width="4" height="18" fill="#8D6E63" />
    <circle cx="375" cy="84" r="11" fill="#81C784" />
    <path d="M0 145 Q200 132 400 148 L400 160 L0 160 Z" fill="var(--sp-bg)" />
  </svg>
);

export const TelecomBadge: React.FC<{ brand: 'Jio' | 'BSNL' | 'Vi' | 'Airtel' }> = ({ brand }) => {
  if (brand === 'Jio') {
    return (
      <div className="h-13 w-13 rounded-full bg-[#0A4DA2] text-white flex items-center justify-center font-bold text-base shadow-xs border border-[#0A4DA2]">
        Jio
      </div>
    );
  }
  if (brand === 'Vi') {
    return (
      <div className="h-13 w-13 rounded-full bg-[#E60000] text-white flex items-center justify-center font-extrabold text-xl tracking-tight relative shadow-xs">
        Vi
        <span className="absolute top-3 right-3.5 h-2 w-2 rounded-full bg-[#FFD500]" />
      </div>
    );
  }
  if (brand === 'Airtel') {
    return (
      <div className="h-13 w-13 rounded-full bg-[#E40000] text-white flex flex-col items-center justify-center shadow-xs">
        <svg viewBox="0 0 24 16" className="w-6 h-4" fill="none">
          <path d="M5 12C5 6 12 2 17 5C20 7 18 12 13 11C10 10.5 11 7 14 7" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <span className="text-[10px] font-bold leading-none -mt-0.5">airtel</span>
      </div>
    );
  }
  return (
    <div className="h-13 w-13 rounded-full bg-white border border-[#E0E2E0] flex items-center justify-center shadow-xs">
      <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none">
        <circle cx="18" cy="18" r="14" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M9 22 L23 11 L19 19 L27 14 L13 25 L17 17 Z" fill="#0066B2" />
        <path d="M8 14 C12 9 23 9 27 14" stroke="#E40000" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 22 C24 27 13 27 9 22" stroke="#E40000" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
};

/* Official HSBC Bank Hexagonal Bowtie Logo */
export const HsbcEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div
    style={{ width: size, height: size }}
    className="rounded-full bg-white border border-[var(--sp-border)] flex items-center justify-center shrink-0 p-2"
  >
    <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
      <path
        fill="#DB0011"
        d="m24 12.007-5.996 5.997V5.996L24 12.007zm-5.996-6.01H6.01l5.996 6.01 5.997-6.01zM0 12.006l6.01 5.997V5.996L0 12.007zm6.01 5.997h11.994l-5.997-5.997-5.996 5.997z"
      />
    </svg>
  </div>
);

export const IobEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div
    style={{ width: size, height: size }}
    className="rounded-full bg-white border border-[var(--sp-border)] flex items-center justify-center shrink-0"
  >
    <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
      <path d="M11 8L16 13L11 18L6 13L11 8Z" stroke="#0089D0" strokeWidth="2.2" />
      <path d="M21 8L26 13L21 18L16 13L21 8Z" stroke="#0089D0" strokeWidth="2.2" />
      <path d="M11 16L16 21L11 26L6 21L11 16Z" stroke="#0089D0" strokeWidth="2.2" />
      <path d="M21 16L26 21L21 26L16 21L21 16Z" stroke="#0089D0" strokeWidth="2.2" />
    </svg>
  </div>
);

export const BankEmblem: React.FC<{ bank?: Pick<BankAccount, 'shortName' | 'accentColor'>; size?: number }> = ({
  bank,
  size = 40,
}) => {
  if (bank?.shortName === 'HSBC') return <HsbcEmblem size={size} />;
  if (bank?.shortName === 'IOB') return <IobEmblem size={size} />;
  return (
    <div
      style={{ width: size, height: size, backgroundColor: bank?.accentColor ?? '#0B57D0' }}
      className="rounded-full text-white flex items-center justify-center text-xs font-bold shrink-0"
    >
      {bank?.shortName ?? 'BK'}
    </div>
  );
};

/* Accurate Google Pay India Material-style SVG Icons matching screenshots */

export const IconScanQr: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 8V6a2 2 0 0 1 2-2h2" />
    <path d="M16 4h2a2 2 0 0 1 2 2v2" />
    <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
    <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
    <rect x="7.5" y="7.5" width="3.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="13" y="7.5" width="3.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="7.5" y="13" width="3.5" height="3.5" rx="0.5" fill="currentColor" stroke="none" />
    <path d="M13.5 13.5h1.5v1.5h-1.5z M15.5 15.5h1v1h-1z M13.5 16h1v1h-1z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPayAnyone: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="4" width="11" height="16" rx="2" />
    <path d="M8.5 9.5h4.5 M8.5 12h4.5 M10.5 9.5c1.5 0 2.2.8 2.2 1.8s-.9 1.7-2.2 1.7h-2l3.5 3.5" />
    <path d="M18 3v5m0-5h-5m5 0-4.5 4.5" strokeWidth="2" />
  </svg>
);

export const IconBankTemple: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 2.5L3 7.2V9h18V7.2L12 2.5ZM5.5 10.5v6.5h2.3v-6.5H5.5Zm5.35 0v6.5h2.3v-6.5h-2.3Zm5.35 0v6.5h2.3v-6.5h-2.3ZM3 18.5V20.5h18v-2H3Z" />
  </svg>
);

export const IconMobileBolt: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
    <path d="M10.5 6h3" strokeWidth="1.5" />
    <path d="M12.5 8.5l-2.5 4h2.5l-1 4 3-4.5h-2.5l.5-3.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconUpiLiteArrows: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none">
    <path d="M16 4L9 16h5.5l-1.5 9 9.5-13h-5.5L16 4Z" stroke="#0B57D0" strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M22.5 7L17 16h4.5l-1 7 6.5-9.5h-4.5L22.5 7Z" fill="#0B57D0" opacity="0.22" stroke="#0B57D0" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const IconRupayCard: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="5.5" width="15" height="11" rx="2" />
    <path d="M2.5 9.5h15" />
    <path d="M5.5 13h4" />
    <path d="M19.5 10l2.5 2-2.5 2" strokeWidth="2" />
  </svg>
);

export const IconFastagCar: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 5.2a6.5 6.5 0 0 1 8 0" />
    <path d="M9.8 7.4a3.6 3.6 0 0 1 4.4 0" />
    <path d="M6.5 13.5l1.3-3.5a1.5 1.5 0 0 1 1.4-1h5.6a1.5 1.5 0 0 1 1.4 1l1.3 3.5" />
    <rect x="5" y="13.5" width="14" height="5" rx="1.5" />
    <circle cx="8" cy="16" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="16" cy="16" r="0.9" fill="currentColor" stroke="none" />
    <path d="M6.5 18.5v1.5M17.5 18.5v1.5" />
  </svg>
);

export const IconRewardsTicket: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="6" width="14" height="14" rx="2.5" />
    <path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h10A1.5 1.5 0 0 1 20 4.5v10a1.5 1.5 0 0 1-1.5 1.5H17" />
    <path d="M10 9.5l1 2.1 2.3.3-1.6 1.6.4 2.2-2.1-1.1-2.1 1.1.4-2.2-1.6-1.6 2.3-.3 1-2.1Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconReferFriends: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="8.5" r="3" />
    <path d="M3.5 18.5c0-3 2.5-4.5 5.5-4.5s5.5 1.5 5.5 4.5" />
    <circle cx="16.5" cy="9.5" r="2.2" />
    <path d="M16.5 14.5c2.2 0 4 1.2 4 3.5" />
  </svg>
);

export const IconUpiChevron: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path d="M10 5L16.5 12L10 19L12.8 12L10 5Z" fill="#097A3E" />
    <path d="M6 5L12.5 12L6 19L8.8 12L6 5Z" fill="#F27B1A" />
  </svg>
);

export const IconTrophyCup: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" fill="#F9AB00" />
    <path d="M7 5.5H4.5a1.5 1.5 0 0 0-1.5 1.5v1a3 3 0 0 0 3 3H7" stroke="#F9AB00" strokeWidth="1.8" />
    <path d="M17 5.5h2.5A1.5 1.5 0 0 1 21 7v1a3 3 0 0 1-3 3h-1" stroke="#F9AB00" strokeWidth="1.8" />
    <path d="M12 14v4M8.5 20h7" stroke="#E37400" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const IconRocketLite: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path d="M14.5 3.5c3.5 0 6 2.5 6 6-3 3.5-6.5 6-10 7.5L7 13.5c1.5-3.5 4-7 7.5-10Z" fill="#4285F4" />
    <circle cx="14.5" cy="9.5" r="1.8" fill="#FFFFFF" />
    <path d="M7 13.5l-3.5 1 2.5 2.5-1 2.5 3.5-1" fill="#F9AB00" />
    <path d="M6.5 17.5L4 20" stroke="#EA4335" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
