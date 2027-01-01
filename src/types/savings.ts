import { Timestamp } from 'firebase/firestore';

export type SavingsSource = 'Gaji' | 'Bonus' | 'Affiliate' | 'Lain-lain';

export type EntryType = 'simpanan' | 'pengeluaran';

export type AppScreen = 'papan-utama' | 'rekod' | 'kemajuan';

export interface SavingsSettings {
  ownerId: string;
  targetAmount: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  monthlySalaryTarget: number;
  expectedBonus: number;
  monthlyAffiliateTarget: number;
  weeklyAffiliateTarget: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type SavingsSettingsInput = Omit<
  SavingsSettings,
  'ownerId' | 'createdAt' | 'updatedAt'
>;

export interface SavingsEntry {
  id: string;
  ownerId: string;
  type: EntryType;
  amount: number;
  date: string; // YYYY-MM-DD
  source: SavingsSource;
  note: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type SavingsEntryInput = Omit<
  SavingsEntry,
  'id' | 'ownerId' | 'createdAt' | 'updatedAt'
>;

export interface SourceBreakdownItem {
  source: SavingsSource;
  deposits: number;
  withdrawals: number;
  net: number;
  sharePercent: number;
  count: number;
}

export type PaceStatus = 'on-track' | 'ketinggalan' | 'tercapai';

export interface DashboardMetrics {
  totalCollected: number;
  totalDeposits: number;
  totalWithdrawals: number;
  remaining: number;
  progressPercent: number;
  barPercent: number;
  daysTotal: number;
  daysElapsed: number;
  daysRemaining: number;
  monthsRemaining: number;
  weeksRemaining: number;
  totalMonths: number;
  requiredPerMonth: number;
  expectedToDate: number;
  variance: number; // totalCollected - expectedToDate
  status: PaceStatus;
  hasStarted: boolean;
  hasEnded: boolean;
  sourceBreakdown: SourceBreakdownItem[];
}

export interface MonthlyRow {
  monthKey: string; // YYYY-MM
  labelShort: string; // Jan 27
  labelLong: string; // Januari 2027
  target: number;
  baseTarget: number; // Gaji + Affiliate
  actualNet: number;
  actualDeposits: number;
  actualWithdrawals: number;
  affiliateNet: number;
  salaryNet: number;
  bonusNet: number;
  otherNet: number;
  diff: number;
  achieved: boolean;
}

export interface WeeklyAffiliateRow {
  weekNumber: number;
  label: string;
  dateRange: string;
  startDate: string;
  endDate: string;
  target: number;
  actual: number;
  diff: number;
  achieved: boolean;
}
