import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface ContactAvatarProps {
  initials: string;
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  image?: string;
  verified?: boolean;
  className?: string;
  circleClassName?: string;
}

const SIZE_MAP = {
  xs: 'h-8 w-8 text-xs font-semibold',
  sm: 'h-10 w-10 text-sm font-medium',
  md: 'h-12 w-12 text-lg font-normal',
  lg: 'h-14 w-14 text-[26px] font-normal',
  xl: 'h-16 w-16 text-[30px] font-normal',
};

export const ContactAvatar: React.FC<ContactAvatarProps> = ({
  initials,
  color,
  size = 'md',
  image,
  verified = false,
  className = '',
  circleClassName = '',
}) => {
  return (
    <div className="relative inline-flex shrink-0">
      {image ? (
        <img
          src={image}
          alt={initials}
          className={`${SIZE_MAP[size]} rounded-full object-cover border border-[var(--sp-border)] ${className} ${circleClassName}`}
        />
      ) : (
        <div
          className={`${SIZE_MAP[size]} rounded-full flex items-center justify-center text-white select-none shadow-xs leading-none ${className} ${circleClassName}`}
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
      )}
      {verified && (
        <span
          className="absolute -bottom-0.5 -right-0.5 rounded-full bg-[var(--sp-bg)] p-0.5"
          title="Verified Business"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--sp-primary)] fill-[var(--sp-primary-container)]" />
        </span>
      )}
    </div>
  );
};
