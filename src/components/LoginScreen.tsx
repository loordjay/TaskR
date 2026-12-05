import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { ACCENT_PALETTES } from '../data/defaultData';
import {
  AppearanceConfig,
  AuthSession,
  BranchProfile,
  LogoConfig,
  ThemeMode,
} from '../types/banking';
import { BankLogo } from './BankLogo';

interface LoginScreenProps {
  logoConfig: LogoConfig;
  profile: BranchProfile;
  authSession: AuthSession;
  appearance: AppearanceConfig;
  onUpdateAppearance: (patch: Partial<AppearanceConfig>) => void;
  onLoginSuccess: (updates: {
    staffId: string;
    staffName: string;
    branchFull: string;
    branchShort: string;
  }) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  logoConfig,
  profile,
  authSession,
  appearance,
  onUpdateAppearance,
  onLoginSuccess,
}) => {
  const palette = ACCENT_PALETTES[logoConfig.accentId] ?? ACCENT_PALETTES.cobalt;
  const [staffId, setStaffId] = useState(authSession.staffId || 'MCB-1042');
  const [staffName, setStaffName] = useState(profile.staffName || 'Jayesh Koli');
  const [branchName, setBranchName] = useState(
    profile.branchFull || 'Madame Cama Branch'
  );
  const [pin, setPin] = useState('1234');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffId.trim() || !staffName.trim()) {
      setError('Please enter your Staff ID and Name.');
      return;
    }
    if (pin.trim() !== authSession.passcode) {
      setError(`Invalid PIN. Current branch PIN is ${authSession.passcode}.`);
      return;
    }
    setError(null);
    const cleanedBranch = branchName.trim() || 'Madame Cama Branch';
    const shortBranch = cleanedBranch.replace(/\s+Branch$/i, '').trim() || cleanedBranch;
    onLoginSuccess({
      staffId: staffId.trim(),
      staffName: staffName.trim(),
      branchFull: cleanedBranch,
      branchShort: shortBranch,
    });
  };

  const handleQuickSignIn = () => {
    setError(null);
    const cleanedBranch = branchName.trim() || profile.branchFull;
    const shortBranch = cleanedBranch.replace(/\s+Branch$/i, '').trim() || cleanedBranch;
    onLoginSuccess({
      staffId: staffId.trim() || authSession.staffId,
      staffName: staffName.trim() || profile.staffName,
      branchFull: cleanedBranch,
      branchShort: shortBranch,
    });
  };

  const containerBg =
    appearance.themeMode === 'dark'
      ? 'bg-slate-950 text-slate-100'
      : appearance.themeMode === 'warm'
      ? 'bg-[#F6F5F1] text-slate-900'
      : 'bg-slate-50 text-slate-900';

  return (
    <div
      className={`min-h-screen flex flex-col justify-between px-4 py-8 sm:px-6 transition-colors duration-200 ${containerBg}`}
    >
      {/* Top Minimal Utility Row */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BankLogo config={logoConfig} size="sm" />
          <span className="font-display text-base font-bold tracking-tight">
            {logoConfig.brandTitle || 'CamaDesk'}
          </span>
        </div>

        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          {(['light', 'warm', 'dark'] as ThemeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateAppearance({ themeMode: mode })}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                appearance.themeMode === mode
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {mode === 'dark' ? (
                <Moon className="h-3 w-3" />
              ) : (
                <Sun className="h-3 w-3" />
              )}
              <span>{mode}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Centered Login Card */}
      <motion.div
        initial={appearance.effectsEnabled ? { opacity: 0, y: 12 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto my-8 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs"
      >
        <div className="flex items-center gap-3.5 border-b border-slate-100 dark:border-slate-800 pb-5">
          <BankLogo config={logoConfig} size="lg" />
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Branch Officer Sign In
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {profile.branchFull} · Daily Targets &amp; WhatsApp Desk
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Staff ID
              <input
                type="text"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="MCB-1042"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                required
              />
            </label>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Officer Name
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Jayesh Koli"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                required
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Branch Name
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              placeholder="Madame Cama Branch"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              required
            />
          </label>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="branch-pin"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Desk Access PIN
              </label>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                Default PIN: {authSession.passcode}
              </span>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="branch-pin"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 py-2 pl-9 pr-10 font-mono text-sm tracking-widest text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px] cursor-pointer ${palette.bgClass} ${palette.bgHoverClass}`}
            >
              <span>Open Daily Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleQuickSignIn}
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] cursor-pointer"
            >
              Quick Sign In as {staffName || profile.staffName}
            </button>
          </div>
        </form>
      </motion.div>

      <p className="text-center text-xs text-slate-500 dark:text-slate-500">
        {profile.branchFull} · Branch Activity &amp; Target Tracking
      </p>
    </div>
  );
};
