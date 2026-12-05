import React from 'react';
import {
  BarChart3,
  Check,
  CheckSquare,
  Copy,
  MessageSquareText,
  Palette,
} from 'lucide-react';
import { ACCENT_PALETTES } from '../data/defaultData';
import { LogoConfig } from '../types/banking';
import { BankLogo } from './BankLogo';

export type AppSection = 'board' | 'analytics' | 'whatsapp' | 'logo';

interface TopBarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  logoConfig: LogoConfig;
  copiedTopBar: boolean;
  onQuickCopyWhatsApp: () => void;
}

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'board', label: 'Daily Board', mobileLabel: 'Board', icon: CheckSquare },
  { id: 'analytics', label: 'Analytics', mobileLabel: 'Analytics', icon: BarChart3 },
  { id: 'whatsapp', label: 'WhatsApp Report', mobileLabel: 'WhatsApp', icon: MessageSquareText },
  { id: 'logo', label: 'Logo & Theme', mobileLabel: 'Logo', icon: Palette },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  logoConfig,
  copiedTopBar,
  onQuickCopyWhatsApp,
}) => {
  const palette = ACCENT_PALETTES[logoConfig.accentId] ?? ACCENT_PALETTES.cobalt;

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors duration-200">
        <div className="mx-auto flex h-14 md:h-auto max-w-[1360px] items-center justify-between gap-4 md:gap-8 px-4 md:py-3 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Title + Optional Custom Logo */}
          <button
            type="button"
            onClick={() => onSelectSection('board')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-h-[44px] md:min-h-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md cursor-pointer"
          >
            {logoConfig.showLogoInHeader && (
              <BankLogo config={logoConfig} size="sm" />
            )}
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              {logoConfig.brandTitle.trim() || 'CamaDesk'}
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute inset-x-0 -bottom-[13px] h-0.5 ${palette.bgClass}`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onQuickCopyWhatsApp}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 sm:px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                copiedTopBar
                  ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-600'
                  : `${palette.bgClass} ${palette.bgHoverClass} ${palette.ringClass}`
              }`}
            >
              {copiedTopBar ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy WhatsApp</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 items-center border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`flex h-full flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive
                  ? palette.textClass
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-semibold tracking-tight leading-none whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
