import React from 'react';
import { BankAccount } from '../types';
import { BankLogo } from './BankLogo';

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
      <div className="h-13 w-13 rounded-full bg-white border border-[#E0E2E0] p-0.5 flex items-center justify-center shrink-0 shadow-xs">
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="12" r="12" fill="#0F4C9C" />
          <path
            fill="#FFFFFF"
            d="M17.587 14.559c-.883 0-1.49-.648-1.49-1.574 0-.912.62-1.56 1.49-1.56s1.491.648 1.491 1.573c0 .897-.634 1.56-1.49 1.56zm.03-5.152c-2.265 0-3.772 1.437-3.772 3.576 0 2.195 1.451 3.604 3.729 3.604 2.264 0 3.755-1.409 3.755-3.59 0-2.153-1.475-3.59-3.713-3.59zM11.78 6.272c-.856 0-1.395.483-1.395 1.243 0 .774.552 1.257 1.435 1.257.857 0 1.395-.483 1.395-1.257 0-.773-.552-1.243-1.435-1.243zm.152 3.204h-.277c-.675 0-1.187.317-1.187 1.285v4.42c0 .98.496 1.284 1.216 1.284h.275c.677 0 1.16-.33 1.16-1.285v-4.419c0-.995-.47-1.285-1.187-1.285zM8.316 7.392h-.4c-.76 0-1.174.43-1.174 1.285v4.13c0 1.063-.36 1.436-1.2 1.436-.662 0-1.201-.29-1.63-.816C3.87 13.373 3 13.786 3 14.81c0 1.104 1.035 1.781 2.955 1.781 2.334 0 3.563-1.173 3.563-3.742V8.675c0-.856-.413-1.283-1.202-1.283z"
          />
        </svg>
      </div>
    );
  }
  if (brand === 'Vi') {
    return (
      <div className="h-13 w-13 rounded-full bg-[#E60000] flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-label="Vi">
          <path
            d="M12.5 14.5L19.2 33.5h4.2l6.7-19h-4.7l-4.1 12.6-4.1-12.6h-4.7Z"
            fill="#FFFFFF"
          />
          <rect x="31.3" y="21" width="4.2" height="12.5" rx="0.9" fill="#FFFFFF" />
          <circle cx="33.4" cy="15.8" r="2.7" fill="#FFD500" />
        </svg>
      </div>
    );
  }
  if (brand === 'Airtel') {
    return (
      <div className="h-13 w-13 rounded-full bg-[#E40000] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <path
            fill="#FFFFFF"
            d="M7.137 23.862c.79 0 1.708-.19 2.751-.554 1.55-.538 2.784-1.281 3.986-2.009l.316-.205a30 30 0 0 0 3.764-2.72 16.57 16.57 0 0 0 5.457-7.529c.395-1.138.949-3.384.268-5.487a7.12 7.12 0 0 0-2.862-3.749c-.158-.126-1.898-1.47-5.203-1.47-3.005 0-6.31 1.107-9.806 3.32l-.11.08-.317.205a20 20 0 0 0-2.309 1.693C1.585 6.813-.091 9.106.004 11.067c.031.79.427 1.534 1.075 2.008a3.47 3.47 0 0 0 2.214.68c1.803 0 3.765-.948 5.109-1.74l.253-.157.696-.443.237-.158c1.898-1.234 3.875-2.515 6.105-3.258a5.3 5.3 0 0 1 1.55-.285 3 3 0 0 1 .664.08 2.11 2.11 0 0 1 1.47 1.106c.523 1.012.396 2.61-.316 4.08a17.9 17.9 0 0 1-4.887 5.836 19.5 19.5 0 0 1-3.194 2.215l-.095.031a9.6 9.6 0 0 1-1.471.696l-.08.032-.41.158c-2.23.57-.87-1.329-.87-1.329.474-.537.98-1.028 1.518-1.502.316-.269.633-.554.933-.854l.064-.063c.395-.38.933-.902.901-1.645-.047-.98-1.075-1.582-2.056-1.613h-.063c-.95 0-1.819.522-2.404.98a7.3 7.3 0 0 0-1.598 1.74c-.6.901-1.85 3.226-.632 5.077.49.743 1.313 1.123 2.42 1.123"
          />
        </svg>
        <span className="text-[10px] font-bold leading-none -mt-0.5 tracking-tight">airtel</span>
      </div>
    );
  }
  return (
    <div className="h-13 w-13 rounded-full bg-white border border-[#D8DCE0] flex items-center justify-center shrink-0 shadow-xs">
      <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="14.5" fill="#D5D8DC" />
        {/* Top-left to bottom-right red arc */}
        <path
          d="M9 28C8.5 18 16 10 26 10.5C30 10.7 33.5 12.2 36 14.5"
          stroke="#ED1C24"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Bottom-right to top-left blue arc */}
        <path
          d="M39 20C39.5 30 32 38 22 37.5C18 37.3 14.5 35.8 12 33.5"
          stroke="#005BAA"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Red diagonal arrow pointing up-right */}
        <path
          d="M11.5 31L26 16.5L23.2 13.7L33 12L31.3 21.8L28.5 19L14 33.5L11.5 31Z"
          fill="#ED1C24"
        />
        {/* Blue diagonal arrow pointing down-left */}
        <path
          d="M36.5 17L22 31.5L24.8 34.3L15 36L16.7 26.2L19.5 29L34 14.5L36.5 17Z"
          fill="#005BAA"
        />
      </svg>
    </div>
  );
};

export const BankEmblem: React.FC<{
  bank?: Pick<BankAccount, 'shortName' | 'accentColor'> & { bankName?: string };
  size?: number;
}> = ({ bank, size = 40 }) => <BankLogo bank={bank} size={size} variant="circle" />;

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
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {/* Open-corner phone outline so the outgoing arrow never collides */}
    <path d="M11.5 4H7a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V13" />
    {/* Clean centered Rupee symbol inside phone */}
    <path d="M8.5 11.2h4 M8.5 13.4h4 M10.2 11.2c1 0 1.6.5 1.6 1.1s-.6 1.1-1.6 1.1H8.5l2.8 3.1" strokeWidth="1.65" />
    {/* Outgoing arrow neatly in top-right quadrant */}
    <path d="M14.5 9.5L20 4M15.5 4H20v4.5" strokeWidth="1.95" />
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

/* Home Page — "Gift cards & more" & "Offers & rewards" Artwork */

export const IconSubscriptionsOutline: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 4.5h12" />
    <path d="M4.5 8h15" />
    <rect x="3" y="11" width="18" height="9.5" rx="2" />
    <path d="M10.2 13.7l4.2 2.05-4.2 2.05v-4.1Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconGiftCardOutline: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    <path d="M12 8v13" />
    <path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8Z" />
    <path d="M12 8h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8Z" />
  </svg>
);

export const SubscriptionLogosCluster: React.FC = () => (
  <div className="flex items-center -space-x-1.5" aria-hidden="true">
    {/* Dark badge with golden emblem */}
    <span className="h-6.5 w-6.5 rounded-full bg-[#1F1A14] border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex items-center justify-center relative overflow-hidden">
      <span className="h-4.5 w-4.5 rounded-full border border-[#FBC02D]/80 flex items-center justify-center text-[6px] font-bold text-[#FDE293] tracking-tighter">
        SC
      </span>
    </span>
    {/* JioHotstar gradient starburst */}
    <span className="h-6.5 w-6.5 rounded-full bg-gradient-to-br from-[#0F2A9C] via-[#4A1C9E] to-[#E11D74] border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex items-center justify-center">
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none">
        <path
          d="M8 1.5l1.3 4.3 4.4-1.4-2.8 3.6 2.8 3.6-4.4-1.4L8 14.5l-1.3-4.3-4.4 1.4 2.8-3.6-2.8-3.6 4.4 1.4L8 1.5Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
    {/* Prime Video blue badge */}
    <span className="h-6.5 w-6.5 rounded-full bg-[#1A98FF] border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex flex-col items-center justify-center leading-none">
      <span className="text-[5.8px] font-bold text-white tracking-tight">prime</span>
      <span className="text-[4.2px] text-white/90 -mt-[0.5px]">video</span>
    </span>
  </div>
);

export const GiftCardLogosCluster: React.FC = () => (
  <div className="flex items-center -space-x-1.5" aria-hidden="true">
    {/* Flipkart yellow/blue badge */}
    <span className="h-6.5 w-6.5 rounded-full bg-[#FFE11B] border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex items-center justify-center">
      <span className="text-[11px] font-extrabold italic text-[#2874F0] leading-none">F</span>
    </span>
    {/* White dark-A badge */}
    <span className="h-6.5 w-6.5 rounded-full bg-white border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex items-center justify-center shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)]">
      <span className="text-[11px] font-extrabold text-[#1F2937] leading-none">A</span>
    </span>
    {/* Myntra pink/orange M badge */}
    <span className="h-6.5 w-6.5 rounded-full bg-white border-2 border-[#F4F6FA] dark:border-[var(--sp-surface)] flex items-center justify-center shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)]">
      <svg viewBox="0 0 18 14" className="w-3.5 h-3" fill="none">
        <path d="M1.5 12L5 2.5l4 6 4-6L16.5 12" stroke="#FF3F6C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 2.5l4 6" stroke="#FF905A" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  </div>
);

export const RewardsCircleBadge: React.FC = () => (
  <img
    src="/gpay-icons/rewards.png"
    alt=""
    width={56}
    height={56}
    draggable={false}
    className="h-14 w-14 rounded-full object-cover block select-none"
  />
);

export const OffersCircleBadge: React.FC = () => (
  <img
    src="/gpay-icons/offers.png"
    alt=""
    width={56}
    height={56}
    draggable={false}
    className="h-14 w-14 rounded-full object-cover block select-none"
  />
);

export const ReferralsCircleBadge: React.FC = () => (
  <img
    src="/gpay-icons/referrals.png"
    alt=""
    width={56}
    height={56}
    draggable={false}
    className="h-14 w-14 rounded-full object-cover block select-none"
  />
);

export const PocketMoneyCircleBadge: React.FC = () => (
  <img
    src="/gpay-icons/pocket-money.png"
    alt=""
    width={56}
    height={56}
    draggable={false}
    className="h-14 w-14 rounded-full object-cover block select-none"
  />
);

export const WatchPromoBanner: React.FC = () => (
  <svg viewBox="0 0 380 128" className="w-full h-[126px] block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {/* Left warm neutral panel with diagonal straps */}
    <rect x="0" y="0" width="128" height="128" fill="#FAF9F5" />
    {/* Top diagonal woven tan band */}
    <g transform="rotate(-48 40 30)">
      <rect x="-20" y="18" width="150" height="22" rx="11" fill="#A99C7C" />
      <rect x="-20" y="21" width="150" height="16" rx="8" fill="#B9AD8F" />
      <path d="M-10 25H120M-10 29H120M-10 33H120" stroke="#968869" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.65" />
    </g>
    {/* Bottom diagonal cream sport band with pin holes */}
    <g transform="rotate(-48 80 104)">
      <rect x="10" y="88" width="150" height="24" rx="12" fill="#ECEAE2" stroke="#DCD8CE" strokeWidth="1" />
      <circle cx="52" cy="100" r="2.1" fill="#B4B0A6" />
      <circle cx="62" cy="100" r="2.1" fill="#B4B0A6" />
      <circle cx="72" cy="100" r="2.1" fill="#B4B0A6" />
      <circle cx="82" cy="100" r="2.1" fill="#B4B0A6" />
      <circle cx="92" cy="100" r="2.1" fill="#B4B0A6" />
      <circle cx="102" cy="100" r="2.1" fill="#B4B0A6" />
    </g>
    {/* Lower tan strap tip */}
    <g transform="rotate(-48 118 124)">
      <rect x="70" y="114" width="100" height="22" rx="10" fill="#A89B7D" />
    </g>

    {/* Right solid olive-green panel */}
    <rect x="128" y="0" width="252" height="128" fill="#558435" />

    {/* Centered Smartwatch */}
    {/* Top band */}
    <path d="M214 0h78l-6 14h-66L214 0Z" fill="#EFECE4" />
    {/* Bottom band */}
    <path d="M220 114h66l6 14h-78l6-14Z" fill="#EFECE4" />
    {/* Watch side crown & button */}
    <rect x="303" y="34" width="5" height="18" rx="2.5" fill="#D5D2C9" />
    <rect x="303" y="62" width="3.5" height="26" rx="1.5" fill="#CFCCC3" />
    {/* Watch starlight body */}
    <rect x="200" y="10" width="104" height="108" rx="28" fill="#E6E3DA" stroke="#CBC7BC" strokeWidth="1.5" />
    {/* Inner dark glass bezel */}
    <rect x="207" y="17" width="90" height="94" rx="22" fill="#0B0E0A" />
    {/* Neon lime screen artwork matching 10 / 09 */}
    <g clipPath="url(#watchClip)">
      <defs>
        <clipPath id="watchClip">
          <rect x="212" y="22" width="80" height="84" rx="18" />
        </clipPath>
      </defs>
      {/* Top yellow-lime block for 10 */}
      <rect x="212" y="22" width="80" height="44" rx="8" fill="#DFF52A" />
      {/* Stylized bold '1' */}
      <path d="M223 30h13v34h-9V38h-4v-8Z" fill="#0B0E0A" />
      {/* Stylized bold '0' */}
      <rect x="242" y="29" width="38" height="35" rx="13" fill="none" stroke="#0B0E0A" strokeWidth="7.5" />
      {/* Bottom outlined '09' */}
      <rect x="218" y="67" width="30" height="32" rx="11" fill="none" stroke="#D7E690" strokeWidth="5.5" />
      <path d="M254 78c0-6 4.8-10.5 11.5-10.5S277 72 277 78v10c0 6-4.8 10.5-11.5 10.5S254 94 254 88" stroke="#D7E690" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <rect x="254" y="68" width="23" height="17" rx="8" fill="none" stroke="#D7E690" strokeWidth="5.5" />
    </g>
  </svg>
);
