import {
  AccentPalette,
  AppearanceConfig,
  AuthSession,
  BrandAccentId,
  BranchProfile,
  DayWorkspace,
  DeskTemplate,
  LogoConfig,
  TaskItem,
  WhatsAppFormatOptions,
} from '../types/banking';

export const TODAY_ISO = '2026-12-05';

export const ACCENT_PALETTES: Record<BrandAccentId, AccentPalette> = {
  cobalt: {
    id: 'cobalt',
    label: 'Banking Cobalt',
    primaryHex: '#1D4ED8',
    bgClass: 'bg-blue-700 dark:bg-blue-600',
    bgHoverClass: 'hover:bg-blue-800 dark:hover:bg-blue-500',
    textClass: 'text-blue-700 dark:text-blue-400',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/50',
    borderClass: 'border-blue-200 dark:border-blue-800',
    ringClass: 'focus-visible:ring-blue-600',
  },
  navy: {
    id: 'navy',
    label: 'Executive Indigo',
    primaryHex: '#4338CA',
    bgClass: 'bg-slate-900 dark:bg-indigo-600',
    bgHoverClass: 'hover:bg-slate-800 dark:hover:bg-indigo-500',
    textClass: 'text-slate-900 dark:text-indigo-400',
    softBgClass: 'bg-slate-100 dark:bg-indigo-950/50',
    borderClass: 'border-slate-300 dark:border-indigo-800',
    ringClass: 'focus-visible:ring-indigo-600',
  },
  emerald: {
    id: 'emerald',
    label: 'Reserve Emerald',
    primaryHex: '#047857',
    bgClass: 'bg-emerald-700 dark:bg-emerald-600',
    bgHoverClass: 'hover:bg-emerald-800 dark:hover:bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    softBgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
    borderClass: 'border-emerald-200 dark:border-emerald-800',
    ringClass: 'focus-visible:ring-emerald-600',
  },
  crimson: {
    id: 'crimson',
    label: 'Heritage Crimson',
    primaryHex: '#B91C1C',
    bgClass: 'bg-red-700 dark:bg-red-600',
    bgHoverClass: 'hover:bg-red-800 dark:hover:bg-red-500',
    textClass: 'text-red-700 dark:text-red-400',
    softBgClass: 'bg-red-50 dark:bg-red-950/50',
    borderClass: 'border-red-200 dark:border-red-800',
    ringClass: 'focus-visible:ring-red-600',
  },
};

export const DEFAULT_BRANCH_PROFILE: BranchProfile = {
  staffName: 'Jayesh Koli',
  branchShort: 'Madame Cama',
  branchFull: 'Madame Cama Branch',
  roleTitle: 'Branch Operations & Digital Services',
};

export const DEFAULT_LOGO_CONFIG: LogoConfig = {
  mode: 'preset',
  presetId: 'keyhole',
  customImageUrl: null,
  accentId: 'cobalt',
  frameShape: 'square',
  brandTitle: 'CamaDesk',
  showLogoInHeader: true,
};

export const DEFAULT_APPEARANCE_CONFIG: AppearanceConfig = {
  themeMode: 'light',
  effectsEnabled: true,
};

export const DEFAULT_AUTH_SESSION: AuthSession = {
  isAuthenticated: false,
  staffId: 'MCB-1042',
  passcode: '1234',
  lastLoginAt: null,
};

export function createDefaultDesks(multiplier = 1, isToday = true): DeskTemplate[] {
  const scale = (n: number) => (isToday ? n : Math.max(0, Math.round(n * multiplier)));

  const digitalTasks: TaskItem[] = [
    {
      id: 'dig-yono',
      title: 'Yono Registration',
      category: 'Digital Onboarding',
      count: scale(4),
      target: 5,
      completed: isToday ? false : scale(4) >= 5,
      priority: 1,
    },
    {
      id: 'dig-whatsapp',
      title: 'Whatsapp',
      category: 'Digital Banking',
      count: scale(7),
      target: 8,
      completed: isToday ? false : scale(7) >= 8,
      priority: 2,
    },
    {
      id: 'dig-kyc',
      title: 'Web base kyc',
      category: 'KYC Compliance',
      count: scale(2),
      target: 3,
      completed: isToday ? false : scale(2) >= 3,
      priority: 3,
    },
    {
      id: 'dig-cbdc',
      title: 'CBDC',
      category: 'Digital Rupee',
      count: scale(1),
      target: 2,
      completed: isToday ? false : scale(1) >= 2,
      priority: 4,
    },
    {
      id: 'dig-atm',
      title: 'ATM',
      category: 'Card Services',
      count: isToday ? 0 : scale(2),
      target: 3,
      completed: false,
      priority: 5,
    },
    {
      id: 'dig-cheque',
      title: 'Cheque book',
      category: 'Branch Desk',
      count: isToday ? 0 : scale(1),
      target: 2,
      completed: false,
      priority: 6,
    },
    {
      id: 'dig-15gh',
      title: '15G/15H',
      category: 'Tax & Forms',
      count: isToday ? 0 : scale(1),
      target: 2,
      completed: false,
      priority: 7,
    },
    {
      id: 'dig-nomination',
      title: 'Nomination',
      category: 'Account Maintenance',
      count: isToday ? 0 : scale(2),
      target: 3,
      completed: false,
      priority: 8,
    },
    {
      id: 'dig-statement',
      title: 'Statement',
      category: 'Branch Desk',
      count: scale(1),
      target: 2,
      completed: false,
      priority: 9,
      zeroPadOverride: true,
    },
  ];

  const callingQmsTasks: TaskItem[] = [
    {
      id: 'ops-contact-center',
      title: 'Contact Center Calling',
      category: 'Outreach Calling',
      count: scale(10),
      target: 15,
      completed: isToday ? false : scale(10) >= 15,
      priority: 1,
    },
    {
      id: 'ops-nps',
      title: 'NPS feedback',
      category: 'Customer Experience',
      count: scale(15),
      target: 20,
      completed: isToday ? false : scale(15) >= 20,
      priority: 2,
    },
    {
      id: 'ops-central-calling',
      title: 'Centralised Calling System',
      category: 'Outreach Calling',
      count: scale(2),
      target: 5,
      completed: false,
      priority: 3,
    },
    {
      id: 'ops-qms',
      title: 'QMS machine tokens',
      category: 'Floor Queue',
      count: scale(70),
      target: 80,
      completed: isToday ? false : scale(70) >= 80,
      priority: 4,
    },
    {
      id: 'ops-web-kyc',
      title: 'Web based kyc',
      category: 'KYC Compliance',
      count: scale(2),
      target: 4,
      completed: false,
      priority: 5,
    },
  ];

  return [
    {
      id: 'desk-digital',
      name: 'Digital & Branch Services',
      shortLabel: 'Digital & Desk',
      description: 'YONO, WhatsApp Banking, Web KYC, CBDC, ATM, Cheque Book, 15G/15H, Nomination & Statement',
      defaultFormat: {
        stylePreset: 'dot',
        zeroPadSingleDigits: false,
        includeZeroCounts: true,
        dateFormat: 'DD/MM/YYYY',
        useFullBranchName: false,
      },
      tasks: digitalTasks,
    },
    {
      id: 'desk-calling-qms',
      name: 'Calling & QMS Operations',
      shortLabel: 'Calling & QMS',
      description: 'Contact Center Calling, NPS Feedback, Centralised Calling System, QMS Tokens & Web KYC',
      defaultFormat: {
        stylePreset: 'paren',
        zeroPadSingleDigits: true,
        includeZeroCounts: true,
        dateFormat: 'DD/MM/YY*',
        useFullBranchName: true,
      },
      tasks: callingQmsTasks,
    },
  ];
}

export function createSeedWorkspaces(): Record<string, DayWorkspace> {
  const historyOffsets: Array<{ date: string; mult: number }> = [
    { date: '2026-11-30', mult: 0.8 },
    { date: '2026-12-01', mult: 0.92 },
    { date: '2026-12-02', mult: 1.08 },
    { date: '2026-12-03', mult: 0.88 },
    { date: '2026-12-04', mult: 1.15 },
  ];

  const map: Record<string, DayWorkspace> = {};
  for (const h of historyOffsets) {
    map[h.date] = {
      date: h.date,
      desks: createDefaultDesks(h.mult, false),
    };
  }

  map[TODAY_ISO] = {
    date: TODAY_ISO,
    desks: createDefaultDesks(1, true),
  };

  return map;
}

export function formatIsoDateDisplay(isoDate: string, format: 'DD/MM/YYYY' | 'DD/MM/YY*' = 'DD/MM/YYYY'): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  if (format === 'DD/MM/YY*') {
    return `${d}/${m}/${y.slice(-2)}*`;
  }
  return `${d}/${m}/${y}`;
}

export function formatTaskCount(
  count: number,
  zeroPad: boolean,
  zeroPadOverride?: boolean
): string {
  const shouldPad = zeroPad || Boolean(zeroPadOverride);
  if (shouldPad && count > 0 && count < 10) {
    return `0${count}`;
  }
  return String(count);
}

export function formatWhatsAppReport(
  desk: DeskTemplate,
  profile: BranchProfile,
  isoDate: string,
  options: WhatsAppFormatOptions
): string {
  const dateStr = formatIsoDateDisplay(isoDate, options.dateFormat);
  const branchStr = options.useFullBranchName ? profile.branchFull : profile.branchShort;

  const sortedTasks = [...desk.tasks].sort((a, b) => a.priority - b.priority);
  const filteredTasks = options.includeZeroCounts
    ? sortedTasks
    : sortedTasks.filter((t) => t.count > 0);

  const lines: string[] = [];

  if (options.stylePreset === 'paren') {
    lines.push(`Date :- ${dateStr}`);
    lines.push(`Name :- ${profile.staffName}`);
    lines.push(`Branch:- ${branchStr}`);
    lines.push('');
    filteredTasks.forEach((task, idx) => {
      const val = formatTaskCount(task.count, options.zeroPadSingleDigits, task.zeroPadOverride);
      lines.push(`${idx + 1}) ${task.title} :- ${val}`);
    });
  } else {
    lines.push(`Date:- ${dateStr}`);
    lines.push(`Name:- ${profile.staffName}`);
    lines.push(`Branch:- ${branchStr}`);
    lines.push('');
    filteredTasks.forEach((task, idx) => {
      const val = formatTaskCount(task.count, options.zeroPadSingleDigits, task.zeroPadOverride);
      lines.push(`${idx + 1}. ${task.title}:- ${val}`);
    });
  }

  return lines.join('\n');
}

export function formatCombinedWhatsAppReport(
  desks: DeskTemplate[],
  profile: BranchProfile,
  isoDate: string,
  optionsMap: Record<string, WhatsAppFormatOptions>
): string {
  return desks
    .map((desk) => {
      const opts = optionsMap[desk.id] ?? desk.defaultFormat;
      return formatWhatsAppReport(desk, profile, isoDate, opts);
    })
    .join('\n\n────────────────────\n\n');
}

export function computeDeskStats(desk: DeskTemplate) {
  const totalLogged = desk.tasks.reduce((sum, t) => sum + t.count, 0);
  const totalTarget = desk.tasks.reduce((sum, t) => sum + Math.max(1, t.target), 0);
  const attainmentPct =
    totalTarget > 0 ? Math.min(100, Math.round((totalLogged / totalTarget) * 100)) : 0;

  // Per-task average attainment gives balanced credit to low-volume high-value items like CBDC/KYC
  const avgItemAttainmentPct =
    desk.tasks.length > 0
      ? Math.round(
          desk.tasks.reduce((sum, t) => {
            const pct = t.target > 0 ? Math.min(100, (t.count / t.target) * 100) : t.count > 0 ? 100 : 0;
            return sum + pct;
          }, 0) / desk.tasks.length
        )
      : 0;

  const completedCount = desk.tasks.filter((t) => t.completed || (t.target > 0 && t.count >= t.target)).length;
  const activeCount = desk.tasks.filter((t) => t.count > 0).length;

  const topTask = [...desk.tasks].sort((a, b) => {
    const pctA = a.target > 0 ? a.count / a.target : a.count;
    const pctB = b.target > 0 ? b.count / b.target : b.count;
    return pctB - pctA;
  })[0];

  return {
    totalLogged,
    totalTarget,
    attainmentPct,
    avgItemAttainmentPct,
    completedCount,
    totalTasks: desk.tasks.length,
    activeCount,
    topTask,
  };
}
