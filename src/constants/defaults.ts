import { SavingsSettingsInput, SavingsSource } from '../types/savings';

export const APP_NAME = 'Simpanan Kahwin 12K';

export const DEFAULT_SETTINGS: SavingsSettingsInput = {
  targetAmount: 12000,
  startDate: '2027-01-01',
  endDate: '2027-09-30',
  monthlySalaryTarget: 450,
  expectedBonus: 2000,
  monthlyAffiliateTarget: 662,
  weeklyAffiliateTarget: 166,
};

export const SAVINGS_SOURCES: SavingsSource[] = [
  'Gaji',
  'Bonus',
  'Affiliate',
  'Lain-lain',
];

export const MOTIVATION_REMINDER =
  'Jangan sentuh duit kahwin untuk trading. Tiada hutang baru. Batu bata satu demi satu.';

export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  NOTE_MAX_LENGTH: 240,
  MAX_ENTRY_AMOUNT: 1000000,
  MAX_TARGET_AMOUNT: 10000000,
  MAX_COMPONENT_AMOUNT: 1000000,
  QUERY_LIMIT: 500,
} as const;

export const MALAY_MONTHS_LONG = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

export const MALAY_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogo',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
];

export const LOGIN_HERO_IMAGE =
  '/src/assets/images/login_hero_ledger_1798713263051.jpg';

export const MOTIVATION_BLOCKS_IMAGE =
  '/src/assets/images/motivation_quiet_blocks_1798713262603.jpg';
