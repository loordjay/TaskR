import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  ACCENT_PALETTES,
  formatCombinedWhatsAppReport,
  formatWhatsAppReport,
} from '../data/defaultData';
import {
  BrandAccentId,
  BranchProfile,
  DeskTemplate,
  WhatsAppFormatOptions,
} from '../types/banking';

interface WhatsAppPreviewPanelProps {
  selectedDate: string;
  desks: DeskTemplate[];
  activeDeskId: string;
  profile: BranchProfile;
  formatOptionsMap: Record<string, WhatsAppFormatOptions>;
  onUpdateFormatOptions: (
    deskId: string,
    patch: Partial<WhatsAppFormatOptions>
  ) => void;
  accentId: BrandAccentId;
  onCopySuccess?: () => void;
  expandedView?: boolean;
}

export const WhatsAppPreviewPanel: React.FC<WhatsAppPreviewPanelProps> = ({
  selectedDate,
  desks,
  activeDeskId,
  profile,
  formatOptionsMap,
  onUpdateFormatOptions,
  accentId,
  onCopySuccess,
  expandedView = false,
}) => {
  const palette = ACCENT_PALETTES[accentId] ?? ACCENT_PALETTES.cobalt;
  const activeDesk = desks.find((d) => d.id === activeDeskId) ?? desks[0];
  const activeFormat =
    formatOptionsMap[activeDesk?.id] ?? activeDesk?.defaultFormat;

  const [scope, setScope] = useState<'active' | 'combined'>('active');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [manualDraft, setManualDraft] = useState<string | null>(null);

  const generatedText =
    scope === 'combined'
      ? formatCombinedWhatsAppReport(desks, profile, selectedDate, formatOptionsMap)
      : activeDesk && activeFormat
      ? formatWhatsAppReport(activeDesk, profile, selectedDate, activeFormat)
      : '';

  const displayText = manualDraft !== null ? manualDraft : generatedText;

  useEffect(() => {
    setManualDraft(null);
  }, [generatedText]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    onCopySuccess?.();
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([displayText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `branch-report-${selectedDate}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!activeDesk || !activeFormat) return null;

  return (
    <aside
      aria-label="WhatsApp report generator"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 transition-colors duration-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            WhatsApp Report Output
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Live formatted text synced with your priority order.
          </p>
        </div>

        {/* Scope Segmented Switch */}
        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
          <button
            type="button"
            onClick={() => setScope('active')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              scope === 'active'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {activeDesk.shortLabel}
          </button>
          <button
            type="button"
            onClick={() => setScope('combined')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              scope === 'combined'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            All Desks
          </button>
        </div>
      </div>

      {/* Format Customization Controls */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 border-y border-slate-100 dark:border-slate-800 py-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>List Style</span>
          <select
            value={activeFormat.stylePreset}
            onChange={(e) =>
              onUpdateFormatOptions(activeDesk.id, {
                stylePreset: e.target.value as 'dot' | 'paren',
              })
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-600 focus:outline-none"
          >
            <option value="dot">1. Item:- 4</option>
            <option value="paren">1) Item :- 10</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>Date &amp; Branch Header</span>
          <select
            value={`${activeFormat.dateFormat}|${activeFormat.useFullBranchName}`}
            onChange={(e) => {
              const [df, full] = e.target.value.split('|');
              onUpdateFormatOptions(activeDesk.id, {
                dateFormat: df as 'DD/MM/YYYY' | 'DD/MM/YY*',
                useFullBranchName: full === 'true',
              });
            }}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-600 focus:outline-none"
          >
            <option value="DD/MM/YYYY|false">DD/MM/YYYY · Short Branch</option>
            <option value="DD/MM/YY*|true">DD/MM/YY* · Full Branch</option>
            <option value="DD/MM/YYYY|true">DD/MM/YYYY · Full Branch</option>
            <option value="DD/MM/YY*|false">DD/MM/YY* · Short Branch</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={activeFormat.zeroPadSingleDigits}
            onChange={(e) =>
              onUpdateFormatOptions(activeDesk.id, {
                zeroPadSingleDigits: e.target.checked,
              })
            }
            className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-700 focus:ring-blue-600"
          />
          <span>Two-digit zero pad (01, 02)</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={activeFormat.includeZeroCounts}
            onChange={(e) =>
              onUpdateFormatOptions(activeDesk.id, {
                includeZeroCounts: e.target.checked,
              })
            }
            className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-700 focus:ring-blue-600"
          />
          <span>Include zero-count items (0)</span>
        </label>
      </div>

      {/* WhatsApp Message Preview Area */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Message Preview {manualDraft !== null ? '(Edited)' : '(Auto-Synced)'}
          </span>
          {manualDraft !== null && (
            <button
              type="button"
              onClick={() => setManualDraft(null)}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Resync</span>
            </button>
          )}
        </div>

        <textarea
          value={displayText}
          onChange={(e) => setManualDraft(e.target.value)}
          rows={expandedView ? 15 : 12}
          aria-label="WhatsApp formatted text"
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
        />
      </div>

      {/* Copy & Export Actions */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => copyText(displayText, 'main')}
          className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition-colors min-h-[44px] whitespace-nowrap cursor-pointer ${
            copiedKey === 'main'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : `${palette.bgClass} ${palette.bgHoverClass}`
          }`}
        >
          {copiedKey === 'main' ? (
            <>
              <Check className="h-4 w-4" />
              <span>Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copy WhatsApp Text</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadTxt}
          title="Download report as text file"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>.TXT</span>
        </button>
      </div>

      {/* Quick Per-Desk One-Click Copy Strip */}
      {desks.length > 1 && (
        <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Quick Copy Individual Formats
          </p>
          <div className="flex flex-wrap gap-2">
            {desks.map((desk) => {
              const opts = formatOptionsMap[desk.id] ?? desk.defaultFormat;
              const text = formatWhatsAppReport(desk, profile, selectedDate, opts);
              const isCopied = copiedKey === desk.id;
              return (
                <button
                  key={desk.id}
                  type="button"
                  onClick={() => copyText(text, desk.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCopied
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>{isCopied ? `Copied ${desk.shortLabel}` : `Copy ${desk.shortLabel}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
