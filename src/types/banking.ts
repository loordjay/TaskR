export type LogoPresetId = 'keyhole' | 'vault' | 'shield' | 'meridian' | 'pulse';

export type BrandAccentId = 'cobalt' | 'navy' | 'emerald' | 'crimson';

export type LogoFrameShape = 'square' | 'circle' | 'wide';

export type ReportStylePreset = 'dot' | 'paren';

export type ThemeMode = 'light' | 'dark' | 'warm';

export interface AppearanceConfig {
  themeMode: ThemeMode;
  effectsEnabled: boolean;
}

export interface AuthSession {
  isAuthenticated: boolean;
  staffId: string;
  passcode: string;
  lastLoginAt: string | null;
}

export interface LogoConfig {
  mode: 'preset' | 'custom';
  presetId: LogoPresetId;
  customImageUrl: string | null;
  accentId: BrandAccentId;
  frameShape: LogoFrameShape;
  brandTitle: string;
  showLogoInHeader: boolean;
}

export interface BranchProfile {
  staffName: string;
  branchShort: string;
  branchFull: string;
  roleTitle: string;
}

export interface WhatsAppFormatOptions {
  stylePreset: ReportStylePreset;
  zeroPadSingleDigits: boolean;
  includeZeroCounts: boolean;
  dateFormat: 'DD/MM/YYYY' | 'DD/MM/YY*';
  useFullBranchName: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  category: string;
  count: number;
  target: number;
  completed: boolean;
  priority: number; // 1-based rank controlled via drag-and-drop
  zeroPadOverride?: boolean;
}

export interface DeskTemplate {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  defaultFormat: WhatsAppFormatOptions;
  tasks: TaskItem[];
}

export interface DayWorkspace {
  date: string; // YYYY-MM-DD
  desks: DeskTemplate[];
}

export interface AccentPalette {
  id: BrandAccentId;
  label: string;
  primaryHex: string;
  bgClass: string;
  bgHoverClass: string;
  textClass: string;
  softBgClass: string;
  borderClass: string;
  ringClass: string;
}
