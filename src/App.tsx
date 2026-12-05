/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  LogOut,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { BankLogo } from './components/BankLogo';
import { LoginScreen } from './components/LoginScreen';
import { LogoStudio } from './components/LogoStudio';
import { TaskBoard } from './components/TaskBoard';
import { AppSection, TopBar } from './components/TopBar';
import { WhatsAppPreviewPanel } from './components/WhatsAppPreviewPanel';
import {
  DEFAULT_APPEARANCE_CONFIG,
  DEFAULT_AUTH_SESSION,
  DEFAULT_BRANCH_PROFILE,
  DEFAULT_LOGO_CONFIG,
  TODAY_ISO,
  computeDeskStats,
  createSeedWorkspaces,
  formatIsoDateDisplay,
  formatWhatsAppReport,
} from './data/defaultData';
import {
  AppearanceConfig,
  AuthSession,
  BranchProfile,
  DayWorkspace,
  DeskTemplate,
  LogoConfig,
  ReportStylePreset,
  TaskItem,
  ThemeMode,
  WhatsAppFormatOptions,
} from './types/banking';

const STORAGE_KEYS = {
  workspaces: 'camadesk_workspaces_v1',
  profile: 'camadesk_profile_v1',
  logo: 'camadesk_logo_v1',
  formats: 'camadesk_formats_v1',
  activeDesk: 'camadesk_active_desk_v1',
  appearance: 'camadesk_appearance_v1',
  auth: 'camadesk_auth_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('board');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);

  const [workspaces, setWorkspaces] = useState<Record<string, DayWorkspace>>(() =>
    loadStored(STORAGE_KEYS.workspaces, createSeedWorkspaces())
  );

  const [profile, setProfile] = useState<BranchProfile>(() =>
    loadStored(STORAGE_KEYS.profile, DEFAULT_BRANCH_PROFILE)
  );

  const [logoConfig, setLogoConfig] = useState<LogoConfig>(() =>
    loadStored(STORAGE_KEYS.logo, DEFAULT_LOGO_CONFIG)
  );

  const [appearance, setAppearance] = useState<AppearanceConfig>(() =>
    loadStored(STORAGE_KEYS.appearance, DEFAULT_APPEARANCE_CONFIG)
  );

  const [authSession, setAuthSession] = useState<AuthSession>(() =>
    loadStored(STORAGE_KEYS.auth, DEFAULT_AUTH_SESSION)
  );

  const [activeDeskId, setActiveDeskId] = useState<string>(() =>
    loadStored(STORAGE_KEYS.activeDesk, 'desk-digital')
  );

  const [formatOptionsMap, setFormatOptionsMap] = useState<
    Record<string, WhatsAppFormatOptions>
  >(() => {
    const initial: Record<string, WhatsAppFormatOptions> = {};
    const seed = createSeedWorkspaces()[TODAY_ISO];
    for (const d of seed.desks) {
      initial[d.id] = d.defaultFormat;
    }
    return loadStored(STORAGE_KEYS.formats, initial);
  });

  const [copiedTopBar, setCopiedTopBar] = useState(false);
  const [celebrationToast, setCelebrationToast] = useState<string | null>(null);

  // Sync theme classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', appearance.themeMode === 'dark');
    root.classList.toggle('theme-warm', appearance.themeMode === 'warm');
  }, [appearance.themeMode]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.workspaces, JSON.stringify(workspaces));
    } catch {
      // Ignore quota errors
    }
  }, [workspaces]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.logo, JSON.stringify(logoConfig));
    } catch {
      // Ignore
    }
  }, [logoConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.appearance, JSON.stringify(appearance));
    } catch {
      // Ignore
    }
  }, [appearance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(authSession));
    } catch {
      // Ignore
    }
  }, [authSession]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.formats,
        JSON.stringify(formatOptionsMap)
      );
    } catch {
      // Ignore
    }
  }, [formatOptionsMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeDesk, JSON.stringify(activeDeskId));
    } catch {
      // Ignore
    }
  }, [activeDeskId]);

  const currentDayDesks: DeskTemplate[] = useMemo(() => {
    if (workspaces[selectedDate]) {
      return workspaces[selectedDate].desks;
    }
    const templateSource =
      workspaces[TODAY_ISO] ?? Object.values(workspaces)[0];
    if (!templateSource) return [];
    return templateSource.desks.map((d) => ({
      ...d,
      tasks: d.tasks.map((t) => ({ ...t, count: 0, completed: false })),
    }));
  }, [workspaces, selectedDate]);

  const activeDesk =
    currentDayDesks.find((d) => d.id === activeDeskId) ?? currentDayDesks[0];

  const ensureDayExists = (
    prev: Record<string, DayWorkspace>,
    date: string
  ): DayWorkspace => {
    if (prev[date]) return prev[date];
    const source = prev[TODAY_ISO] ?? Object.values(prev)[0];
    return {
      date,
      desks: source.desks.map((d) => ({
        ...d,
        tasks: d.tasks.map((t) => ({ ...t, count: 0, completed: false })),
      })),
    };
  };

  const triggerCelebration = (title: string) => {
    if (!appearance.effectsEnabled) return;
    setCelebrationToast(`Target Met · ${title}`);
    window.setTimeout(() => {
      setCelebrationToast((prev) =>
        prev === `Target Met · ${title}` ? null : prev
      );
    }, 2600);
  };

  const handleChangeDate = (isoDate: string) => {
    setSelectedDate(isoDate);
    setWorkspaces((prev) => {
      if (prev[isoDate]) return prev;
      return {
        ...prev,
        [isoDate]: ensureDayExists(prev, isoDate),
      };
    });
  };

  const handleUpdateTask = (
    deskId: string,
    taskId: string,
    patch: Partial<TaskItem>
  ) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) =>
            d.id !== deskId
              ? d
              : {
                  ...d,
                  tasks: d.tasks.map((t) => {
                    if (t.id !== taskId) return t;
                    const updated = { ...t, ...patch };
                    const wasMet =
                      t.completed || (t.target > 0 && t.count >= t.target);
                    if (
                      patch.count !== undefined &&
                      patch.completed === undefined &&
                      updated.target > 0
                    ) {
                      updated.completed = updated.count >= updated.target;
                    }
                    const isNowMet =
                      updated.completed ||
                      (updated.target > 0 && updated.count >= updated.target);
                    if (!wasMet && isNowMet) {
                      triggerCelebration(updated.title);
                    }
                    return updated;
                  }),
                }
          ),
        },
      };
    });
  };

  const handleReorderTasks = (
    deskId: string,
    sourceTaskId: string,
    targetTaskId: string
  ) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) => {
            if (d.id !== deskId) return d;
            const ordered = [...d.tasks].sort((a, b) => a.priority - b.priority);
            const fromIndex = ordered.findIndex((t) => t.id === sourceTaskId);
            const toIndex = ordered.findIndex((t) => t.id === targetTaskId);
            if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
              return d;
            }
            const [moved] = ordered.splice(fromIndex, 1);
            ordered.splice(toIndex, 0, moved);
            return {
              ...d,
              tasks: ordered.map((t, i) => ({ ...t, priority: i + 1 })),
            };
          }),
        },
      };
    });
  };

  const handleMoveTaskStep = (
    deskId: string,
    taskId: string,
    direction: 'up' | 'down'
  ) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) => {
            if (d.id !== deskId) return d;
            const ordered = [...d.tasks].sort((a, b) => a.priority - b.priority);
            const idx = ordered.findIndex((t) => t.id === taskId);
            const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
            if (idx === -1 || swapIdx < 0 || swapIdx >= ordered.length) return d;
            const temp = ordered[idx];
            ordered[idx] = ordered[swapIdx];
            ordered[swapIdx] = temp;
            return {
              ...d,
              tasks: ordered.map((t, i) => ({ ...t, priority: i + 1 })),
            };
          }),
        },
      };
    });
  };

  const handleAddTask = (
    deskId: string,
    title: string,
    category: string,
    target: number
  ) => {
    const newId = `task-${Date.now()}`;
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) => {
            if (d.id !== deskId) return d;
            const nextPriority =
              d.tasks.reduce((max, t) => Math.max(max, t.priority), 0) + 1;
            return {
              ...d,
              tasks: [
                ...d.tasks,
                {
                  id: newId,
                  title,
                  category,
                  count: 0,
                  target,
                  completed: false,
                  priority: nextPriority,
                },
              ],
            };
          }),
        },
      };
    });
  };

  const handleDeleteTask = (deskId: string, taskId: string) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) => {
            if (d.id !== deskId) return d;
            const remaining = d.tasks
              .filter((t) => t.id !== taskId)
              .sort((a, b) => a.priority - b.priority)
              .map((t, idx) => ({ ...t, priority: idx + 1 }));
            return { ...d, tasks: remaining };
          }),
        },
      };
    });
  };

  const handleResetDeskCounts = (deskId: string) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: day.desks.map((d) =>
            d.id !== deskId
              ? d
              : {
                  ...d,
                  tasks: d.tasks.map((t) => ({
                    ...t,
                    count: 0,
                    completed: false,
                  })),
                }
          ),
        },
      };
    });
  };

  const handleCreateDesk = (
    name: string,
    shortLabel: string,
    stylePreset: ReportStylePreset
  ) => {
    const newId = `custom-${Date.now()}`;
    const defaultFormat: WhatsAppFormatOptions = {
      stylePreset,
      zeroPadSingleDigits: stylePreset === 'paren',
      includeZeroCounts: true,
      dateFormat: stylePreset === 'paren' ? 'DD/MM/YY*' : 'DD/MM/YYYY',
      useFullBranchName: stylePreset === 'paren',
    };

    const newDesk: DeskTemplate = {
      id: newId,
      name,
      shortLabel,
      description: 'Custom daily banking report template',
      defaultFormat,
      tasks: [
        {
          id: `task-${Date.now()}-1`,
          title: 'Daily Target Item 1',
          category: 'Branch Operations',
          count: 0,
          target: 5,
          completed: false,
          priority: 1,
        },
      ],
    };

    setFormatOptionsMap((prev) => ({ ...prev, [newId]: defaultFormat }));
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: [...day.desks, newDesk],
        },
      };
    });
    setActiveDeskId(newId);
  };

  const handleDeleteDesk = (deskId: string) => {
    setWorkspaces((prev) => {
      const day = ensureDayExists(prev, selectedDate);
      const filtered = day.desks.filter((d) => d.id !== deskId);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          desks: filtered,
        },
      };
    });
    if (activeDeskId === deskId && currentDayDesks[0]) {
      setActiveDeskId(currentDayDesks[0].id);
    }
  };

  const handleUpdateFormatOptions = (
    deskId: string,
    patch: Partial<WhatsAppFormatOptions>
  ) => {
    setFormatOptionsMap((prev) => {
      const base =
        prev[deskId] ??
        currentDayDesks.find((d) => d.id === deskId)?.defaultFormat ?? {
          stylePreset: 'dot',
          zeroPadSingleDigits: false,
          includeZeroCounts: true,
          dateFormat: 'DD/MM/YYYY',
          useFullBranchName: false,
        };
      return {
        ...prev,
        [deskId]: { ...base, ...patch },
      };
    });
  };

  const handleQuickCopyWhatsApp = async () => {
    if (!activeDesk) return;
    const opts = formatOptionsMap[activeDesk.id] ?? activeDesk.defaultFormat;
    const text = formatWhatsAppReport(activeDesk, profile, selectedDate, opts);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedTopBar(true);
    window.setTimeout(() => setCopiedTopBar(false), 2200);
  };

  if (!authSession.isAuthenticated) {
    return (
      <LoginScreen
        logoConfig={logoConfig}
        profile={profile}
        authSession={authSession}
        appearance={appearance}
        onUpdateAppearance={(patch) =>
          setAppearance((prev) => ({ ...prev, ...patch }))
        }
        onLoginSuccess={({ staffId, staffName, branchFull, branchShort }) => {
          setProfile((prev) => ({
            ...prev,
            staffName,
            branchFull,
            branchShort,
          }));
          setAuthSession((prev) => ({
            ...prev,
            isAuthenticated: true,
            staffId,
            lastLoginAt: new Date().toISOString(),
          }));
        }}
      />
    );
  }

  const activeDeskStats = activeDesk ? computeDeskStats(activeDesk) : null;
  const combinedTotalLogged = currentDayDesks.reduce(
    (sum, d) => sum + d.tasks.reduce((s, t) => s + t.count, 0),
    0
  );

  const canvasClass =
    appearance.themeMode === 'dark'
      ? 'bg-slate-950 text-slate-100'
      : appearance.themeMode === 'warm'
      ? 'bg-[#F6F5F1] text-slate-900'
      : 'bg-slate-50 text-slate-900';

  return (
    <div
      className={`app-canvas min-h-screen transition-colors duration-200 ${canvasClass}`}
    >
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        logoConfig={logoConfig}
        copiedTopBar={copiedTopBar}
        onQuickCopyWhatsApp={handleQuickCopyWhatsApp}
      />

      {/* Target Met Effect Toast */}
      <AnimatePresence>
        {celebrationToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className="no-print fixed bottom-20 right-4 md:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{celebrationToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-[1360px] px-3.5 pt-4 pb-24 sm:px-6 sm:py-6 md:pb-8 lg:px-8">
        {/* Workspace Utility Strip: Theme, Effects, Officer Session */}
        <div className="no-print mb-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {profile.staffName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{authSession.staffId}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{profile.branchShort}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Switcher */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
              {(['light', 'warm', 'dark'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setAppearance((prev) => ({ ...prev, themeMode: mode }))
                  }
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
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

            {/* Visual Effects Toggle */}
            <button
              type="button"
              onClick={() =>
                setAppearance((prev) => ({
                  ...prev,
                  effectsEnabled: !prev.effectsEnabled,
                }))
              }
              title="Toggle motion and target celebration effects"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 sm:py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                appearance.effectsEnabled
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Effects: {appearance.effectsEnabled ? 'On' : 'Off'}</span>
            </button>

            {/* Sign Out / Lock */}
            <button
              type="button"
              onClick={() =>
                setAuthSession((prev) => ({ ...prev, isAuthenticated: false }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Branch & Daily Progress Context Bar (visible on Daily Board) */}
        {activeSection === 'board' && activeDesk && activeDeskStats && (
          <div className="mb-5 sm:mb-6 overflow-hidden rounded-2xl sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-200">
            <div className="flex flex-col gap-3.5 border-b border-slate-100 dark:border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <BankLogo config={logoConfig} size="md" />
                <div className="min-w-0">
                  <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                    Daily Banking Target Tracker
                  </h1>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {profile.branchFull}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{profile.staffName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatIsoDateDisplay(selectedDate, 'DD/MM/YYYY')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('logo')}
                className="inline-flex items-center justify-center gap-1.5 self-stretch sm:self-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] sm:min-h-0"
              >
                <ImageIcon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                <span>Customize Logo &amp; Theme</span>
              </button>
            </div>

            {/* 4-Column Hairline KPI Summary Strip */}
            <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 sm:grid-cols-4">
              <div className="bg-white dark:bg-slate-900 px-4 py-3 sm:px-5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {activeDesk.shortLabel} Total
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {activeDeskStats.totalLogged}
                  <span className="ml-1 text-xs font-normal text-slate-400 dark:text-slate-500">
                    / {activeDeskStats.totalTarget}
                  </span>
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 px-4 py-3 sm:px-5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Avg Item Attainment
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {activeDeskStats.avgItemAttainmentPct}%
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 px-4 py-3 sm:px-5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Targets Completed
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {activeDeskStats.completedCount}
                  <span className="ml-1 text-xs font-normal text-slate-400 dark:text-slate-500">
                    of {activeDeskStats.totalTasks}
                  </span>
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 px-4 py-3 sm:px-5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  All Desks Combined
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {combinedTotalLogged}{' '}
                  <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                    entries
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Animated Section Router */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={
              appearance.effectsEnabled ? { opacity: 0, y: 6 } : false
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              appearance.effectsEnabled ? { opacity: 0, y: -4 } : undefined
            }
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeSection === 'board' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                <div className="lg:col-span-8">
                  <TaskBoard
                    selectedDate={selectedDate}
                    onChangeDate={handleChangeDate}
                    desks={currentDayDesks}
                    activeDeskId={activeDesk?.id ?? ''}
                    onSelectDesk={setActiveDeskId}
                    onUpdateTask={handleUpdateTask}
                    onReorderTasks={handleReorderTasks}
                    onMoveTaskStep={handleMoveTaskStep}
                    onAddTask={handleAddTask}
                    onDeleteTask={handleDeleteTask}
                    onResetDeskCounts={handleResetDeskCounts}
                    onCreateDesk={handleCreateDesk}
                    onDeleteDesk={handleDeleteDesk}
                    accentId={logoConfig.accentId}
                    effectsEnabled={appearance.effectsEnabled}
                  />
                </div>

                <div className="lg:col-span-4 lg:sticky lg:top-20">
                  <WhatsAppPreviewPanel
                    selectedDate={selectedDate}
                    desks={currentDayDesks}
                    activeDeskId={activeDesk?.id ?? ''}
                    profile={profile}
                    formatOptionsMap={formatOptionsMap}
                    onUpdateFormatOptions={handleUpdateFormatOptions}
                    accentId={logoConfig.accentId}
                  />
                </div>
              </div>
            )}

            {activeSection === 'analytics' && (
              <AnalyticsView
                selectedDate={selectedDate}
                workspaces={workspaces}
                desks={currentDayDesks}
                activeDeskId={activeDesk?.id ?? ''}
                accentId={logoConfig.accentId}
                effectsEnabled={appearance.effectsEnabled}
              />
            )}

            {activeSection === 'whatsapp' && (
              <section className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    WhatsApp Daily Report Center
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Inspect, customize, and copy both daily banking report formats ready for your branch WhatsApp group.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <WhatsAppPreviewPanel
                      selectedDate={selectedDate}
                      desks={currentDayDesks}
                      activeDeskId={activeDesk?.id ?? ''}
                      profile={profile}
                      formatOptionsMap={formatOptionsMap}
                      onUpdateFormatOptions={handleUpdateFormatOptions}
                      accentId={logoConfig.accentId}
                      expandedView
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7 content-start">
                    {currentDayDesks.map((desk) => (
                      <QuickReportCard
                        key={desk.id}
                        desk={desk}
                        profile={profile}
                        selectedDate={selectedDate}
                        options={formatOptionsMap[desk.id] ?? desk.defaultFormat}
                        onSelectForEdit={() => {
                          setActiveDeskId(desk.id);
                        }}
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'logo' && (
              <LogoStudio
                logoConfig={logoConfig}
                onUpdateLogo={(patch) =>
                  setLogoConfig((prev) => ({ ...prev, ...patch }))
                }
                profile={profile}
                onUpdateProfile={(patch) =>
                  setProfile((prev) => ({ ...prev, ...patch }))
                }
                appearance={appearance}
                onUpdateAppearance={(patch) =>
                  setAppearance((prev) => ({ ...prev, ...patch }))
                }
                authSession={authSession}
                onUpdateAuth={(patch) =>
                  setAuthSession((prev) => ({ ...prev, ...patch }))
                }
                selectedDate={selectedDate}
                desks={currentDayDesks}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

interface QuickReportCardProps {
  desk: DeskTemplate;
  profile: BranchProfile;
  selectedDate: string;
  options: WhatsAppFormatOptions;
  onSelectForEdit: () => void;
}

function QuickReportCard({
  desk,
  profile,
  selectedDate,
  options,
  onSelectForEdit,
}: QuickReportCardProps) {
  const [copied, setCopied] = useState(false);
  const formatted = formatWhatsAppReport(desk, profile, selectedDate, options);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = formatted;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              {desk.name}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {options.stylePreset === 'paren' ? '1) Format' : '1. Format'} ·{' '}
              {options.dateFormat}
            </p>
          </div>
          <button
            type="button"
            onClick={onSelectForEdit}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            Configure
          </button>
        </div>

        <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800">
          {formatted}
        </pre>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors min-h-[38px] cursor-pointer ${
          copied
            ? 'bg-emerald-600 text-white'
            : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>Copied {desk.shortLabel}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy {desk.shortLabel} Format</span>
          </>
        )}
      </button>
    </div>
  );
}
