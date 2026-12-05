import React, { useRef, useState } from 'react';
import { Moon, Printer, RotateCcw, Sparkles, Sun, Trash2, Upload } from 'lucide-react';
import {
  ACCENT_PALETTES,
  DEFAULT_APPEARANCE_CONFIG,
  DEFAULT_BRANCH_PROFILE,
  DEFAULT_LOGO_CONFIG,
  computeDeskStats,
  formatIsoDateDisplay,
} from '../data/defaultData';
import {
  AppearanceConfig,
  AuthSession,
  BrandAccentId,
  BranchProfile,
  DeskTemplate,
  LogoConfig,
  LogoFrameShape,
  LogoPresetId,
  ThemeMode,
} from '../types/banking';
import { BankLogo } from './BankLogo';

interface LogoStudioProps {
  logoConfig: LogoConfig;
  onUpdateLogo: (patch: Partial<LogoConfig>) => void;
  profile: BranchProfile;
  onUpdateProfile: (patch: Partial<BranchProfile>) => void;
  appearance: AppearanceConfig;
  onUpdateAppearance: (patch: Partial<AppearanceConfig>) => void;
  authSession: AuthSession;
  onUpdateAuth: (patch: Partial<AuthSession>) => void;
  selectedDate: string;
  desks: DeskTemplate[];
}

const PRESETS: Array<{ id: LogoPresetId; label: string }> = [
  { id: 'keyhole', label: 'Keyhole Mark' },
  { id: 'vault', label: 'Vault Seal' },
  { id: 'shield', label: 'Trust Shield' },
  { id: 'meridian', label: 'Branch Pillars' },
  { id: 'pulse', label: 'Growth Bars' },
];

export const LogoStudio: React.FC<LogoStudioProps> = ({
  logoConfig,
  onUpdateLogo,
  profile,
  onUpdateProfile,
  appearance,
  onUpdateAppearance,
  authSession,
  onUpdateAuth,
  selectedDate,
  desks,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, SVG, or WebP image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Logo file must be under 2 MB.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateLogo({
          mode: 'custom',
          customImageUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section aria-label="Logo, theme, and branch identity studio" className="space-y-6">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Logo, Theme &amp; Branch Identity
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Customize your branch logo, switch visual themes and motion effects, and manage officer login settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onUpdateLogo(DEFAULT_LOGO_CONFIG);
            onUpdateProfile(DEFAULT_BRANCH_PROFILE);
            onUpdateAppearance(DEFAULT_APPEARANCE_CONFIG);
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Theme & Effects + Logo Uploader + Profile & PIN */}
        <div className="no-print space-y-6 lg:col-span-6">
          {/* Theme & Effects Controls */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Theme &amp; Visual Effects
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose surface contrast and toggle interactive motion effects.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Surface Theme
                </p>
                <div className="inline-flex w-full rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {(
                    [
                      { id: 'light', label: 'Light' },
                      { id: 'warm', label: 'Warm' },
                      { id: 'dark', label: 'Dark' },
                    ] as Array<{ id: ThemeMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateAppearance({ themeMode: m.id })}
                      className={`flex-1 inline-flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                        appearance.themeMode === m.id
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {m.id === 'dark' ? (
                        <Moon className="h-3 w-3" />
                      ) : (
                        <Sun className="h-3 w-3" />
                      )}
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Interactive Effects Add-On
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAppearance({
                      effectsEnabled: !appearance.effectsEnabled,
                    })
                  }
                  className={`inline-flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    appearance.effectsEnabled
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Motion &amp; Target Alerts</span>
                  </span>
                  <span>{appearance.effectsEnabled ? 'Enabled' : 'Reduced'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Logo Interface Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Website &amp; Report Logo
              </h3>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={logoConfig.showLogoInHeader}
                  onChange={(e) =>
                    onUpdateLogo({ showLogoInHeader: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-700"
                />
                <span>Show in Top Bar</span>
              </label>
            </div>

            {/* Upload Custom Logo Dropzone */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="hidden"
              />
              <div className="flex flex-col gap-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <BankLogo config={logoConfig} size="md" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {logoConfig.mode === 'custom' && logoConfig.customImageUrl
                        ? 'Custom Branch Logo Active'
                        : 'Upload Custom Bank / Branch Logo'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      PNG, SVG, JPG or WebP up to 2 MB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload File</span>
                  </button>
                  {logoConfig.mode === 'custom' && logoConfig.customImageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLogo({ mode: 'preset', customImageUrl: null })
                      }
                      aria-label="Remove custom logo"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {uploadError && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {uploadError}
                </p>
              )}
            </div>

            {/* Built-In Banking Emblem Presets */}
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                Or Choose Built-In Banking Emblem
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {PRESETS.map((preset) => {
                  const isActive =
                    logoConfig.mode === 'preset' &&
                    logoConfig.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdateLogo({ mode: 'preset', presetId: preset.id })
                      }
                      className={`flex flex-col items-center gap-2 rounded-lg border p-2.5 text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <BankLogo
                        config={{
                          ...logoConfig,
                          mode: 'preset',
                          presetId: preset.id,
                        }}
                        size="sm"
                      />
                      <span className="text-[11px] font-medium leading-tight">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Shape & Accent Color */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Logo Frame Shape
                </p>
                <div className="inline-flex w-full rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {(['square', 'circle', 'wide'] as LogoFrameShape[]).map(
                    (shape) => (
                      <button
                        key={shape}
                        type="button"
                        onClick={() => onUpdateLogo({ frameShape: shape })}
                        className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          logoConfig.frameShape === shape
                            ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {shape}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Brand Theme Color
                </p>
                <div className="flex items-center gap-2">
                  {(Object.keys(ACCENT_PALETTES) as BrandAccentId[]).map(
                    (id) => {
                      const pal = ACCENT_PALETTES[id];
                      const selected = logoConfig.accentId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onUpdateLogo({ accentId: id })}
                          aria-label={pal.label}
                          title={pal.label}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-transform cursor-pointer ${
                            selected
                              ? 'border-slate-900 dark:border-white scale-105 ring-2 ring-slate-300 dark:ring-slate-600'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span
                            className={`h-5 w-5 rounded-md ${pal.bgClass}`}
                          />
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            {/* Workspace Title */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Website Brand Title
                <input
                  type="text"
                  value={logoConfig.brandTitle}
                  onChange={(e) => onUpdateLogo({ brandTitle: e.target.value })}
                  placeholder="CamaDesk"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Branch & Officer Profile + Access PIN Form */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Officer Profile &amp; Login PIN
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatically updates your WhatsApp headers and desk login credentials.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Officer Name
                <input
                  type="text"
                  value={profile.staffName}
                  onChange={(e) =>
                    onUpdateProfile({ staffName: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Role / Desk Title
                <input
                  type="text"
                  value={profile.roleTitle}
                  onChange={(e) =>
                    onUpdateProfile({ roleTitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Branch Name (Short)
                <input
                  type="text"
                  value={profile.branchShort}
                  onChange={(e) =>
                    onUpdateProfile({ branchShort: e.target.value })
                  }
                  placeholder="Madame Cama"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Branch Name (Full)
                <input
                  type="text"
                  value={profile.branchFull}
                  onChange={(e) =>
                    onUpdateProfile({ branchFull: e.target.value })
                  }
                  placeholder="Madame Cama Branch"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Staff ID
                <input
                  type="text"
                  value={authSession.staffId}
                  onChange={(e) => onUpdateAuth({ staffId: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Desk Access PIN
                <input
                  type="text"
                  maxLength={8}
                  value={authSession.passcode}
                  onChange={(e) =>
                    onUpdateAuth({ passcode: e.target.value || '1234' })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Live Branded Summary Card & Print Sheet */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="no-print flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Live Branded Daily Sheet Preview
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Printable summary featuring your selected logo and branch details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Sheet</span>
              </button>
            </div>

            {/* Branded Summary Document */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/50 p-5">
              <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <BankLogo config={logoConfig} size="lg" />
                  <div>
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                      {logoConfig.brandTitle || 'CamaDesk'}
                    </h4>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {profile.branchFull} · {profile.roleTitle}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatIsoDateDisplay(selectedDate, 'DD/MM/YYYY')}
                  </div>
                  <div>
                    {profile.staffName} · {authSession.staffId}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-5">
                {desks.map((desk) => {
                  const st = computeDeskStats(desk);
                  const sorted = [...desk.tasks].sort(
                    (a, b) => a.priority - b.priority
                  );
                  return (
                    <div key={desk.id}>
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-display font-bold text-slate-900 dark:text-slate-100">
                          {desk.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          Total: {st.totalLogged} · {st.avgItemAttainmentPct}% avg
                        </span>
                      </div>
                      <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <table className="w-full text-xs">
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {sorted.map((t, i) => (
                              <tr key={t.id}>
                                <td className="w-8 px-3 py-2 font-mono tabular-nums text-slate-400 dark:text-slate-500">
                                  {String(i + 1).padStart(2, '0')}
                                </td>
                                <td className="px-2 py-2 font-medium text-slate-800 dark:text-slate-200">
                                  {t.title}
                                </td>
                                <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                                  {t.count}{' '}
                                  <span className="font-normal text-slate-400 dark:text-slate-500">
                                    / {t.target}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
