import React, { useState } from 'react';
import { ACCENT_PALETTES } from '../data/defaultData';
import { LogoConfig } from '../types/banking';

interface BankLogoProps {
  config: LogoConfig;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BankLogo: React.FC<BankLogoProps> = ({
  config,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const palette = ACCENT_PALETTES[config.accentId] ?? ACCENT_PALETTES.cobalt;

  const sizeClasses = {
    sm: config.frameShape === 'wide' ? 'h-8 w-14' : 'h-8 w-8',
    md: config.frameShape === 'wide' ? 'h-10 w-20' : 'h-10 w-10',
    lg: config.frameShape === 'wide' ? 'h-14 w-28' : 'h-14 w-14',
  }[size];

  const radiusClass = {
    square: 'rounded-lg',
    circle: 'rounded-full',
    wide: 'rounded-lg',
  }[config.frameShape];

  if (config.mode === 'custom' && config.customImageUrl && !imgError) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0 ${sizeClasses} ${radiusClass} ${className}`}
      >
        <img
          src={config.customImageUrl}
          alt={`${config.brandTitle} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain p-1"
        />
      </div>
    );
  }

  const iconSize = size === 'sm' ? 18 : size === 'md' ? 22 : 30;

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 text-white transition-colors duration-200 ${palette.bgClass} ${sizeClasses} ${radiusClass} ${className}`}
      aria-hidden="true"
    >
      {config.presetId === 'keyhole' && (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
          <path d="M10.5 11.5L9.5 17H14.5L13.5 11.5H10.5Z" fill="currentColor" />
        </svg>
      )}
      {config.presetId === 'vault' && (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
          <path d="M12 8.5V6.5M12 17.5V15.5M8.5 12H6.5M17.5 12H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      {config.presetId === 'shield' && (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3L4.5 6.2V11.8C4.5 16.4 7.7 20.5 12 21.8C16.3 20.5 19.5 16.4 19.5 11.8V6.2L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M9 12.2L11 14.2L15.2 9.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {config.presetId === 'meridian' && (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <path d="M4 18.5H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 18.5V10.5M12 18.5V7.5M17.5 18.5V10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M4.5 8.5L12 4L19.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {config.presetId === 'pulse' && (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="13" width="3.5" height="6" rx="1" fill="currentColor" />
          <rect x="10.25" y="9" width="3.5" height="10" rx="1" fill="currentColor" />
          <rect x="16.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
        </svg>
      )}
    </div>
  );
};
