import {
  MALAY_MONTHS_LONG,
  MALAY_MONTHS_SHORT,
  SAVINGS_SOURCES,
} from '../constants/defaults';
import type {
  DashboardMetrics,
  MonthlyRow,
  SavingsEntry,
  SavingsSettings,
  SourceBreakdownItem,
  WeeklyAffiliateRow,
} from '../types/savings';

const MS_PER_DAY = 86_400_000;

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y || 2027, (m || 1) - 1, d || 1);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatRM(value: number, showDecimals = false): string {
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat('ms-MY', {
    minimumFractionDigits: showDecimals ? 2 : Number.isInteger(abs) ? 0 : 2,
    maximumFractionDigits: showDecimals ? 2 : Number.isInteger(abs) ? 0 : 2,
  }).format(abs);
  return value < 0 ? `-RM${formatted}` : `RM${formatted}`;
}

export function formatRMExact(value: number): string {
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat('ms-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return value < 0 ? `-RM${formatted}` : `RM${formatted}`;
}

export function formatTarikhPendek(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return `${dt.getDate()} ${MALAY_MONTHS_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatTarikhPenuh(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return `${dt.getDate()} ${MALAY_MONTHS_LONG[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getMonthKeysInRange(startDate: string, endDate: string): string[] {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  const keys: string[] = [];

  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const limitDate = new Date(end.getFullYear(), end.getMonth(), 1);

  let guard = 0;
  while (cursor <= limitDate && guard < 120) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    keys.push(`${y}-${m}`);
    cursor = new Date(y, cursor.getMonth() + 1, 1);
    guard += 1;
  }

  return keys.length > 0 ? keys : ['2027-01'];
}

export function getMonthLabel(monthKey: string, style: 'short' | 'long' = 'long'): string {
  const [y, m] = monthKey.split('-').map(Number);
  const idx = Math.max(0, Math.min(11, (m || 1) - 1));
  if (style === 'short') {
    return `${MALAY_MONTHS_SHORT[idx]} ${String(y).slice(-2)}`;
  }
  return `${MALAY_MONTHS_LONG[idx]} ${y}`;
}

export function signedAmount(entry: SavingsEntry): number {
  return entry.type === 'pengeluaran' ? -entry.amount : entry.amount;
}

export function computeDashboardMetrics(
  settings: SavingsSettings,
  entries: SavingsEntry[],
  todayOverride?: Date,
): DashboardMetrics {
  const start = parseLocalDate(settings.startDate);
  const end = parseLocalDate(settings.endDate);
  const nowRaw = todayOverride ?? new Date();
  const today = new Date(nowRaw.getFullYear(), nowRaw.getMonth(), nowRaw.getDate());

  const totalDeposits = entries
    .filter((e) => e.type === 'simpanan')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalWithdrawals = entries
    .filter((e) => e.type === 'pengeluaran')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalCollected = Math.round((totalDeposits - totalWithdrawals) * 100) / 100;

  const remaining = Math.max(0, Math.round((settings.targetAmount - totalCollected) * 100) / 100);
  const progressPercent =
    settings.targetAmount > 0 ? (totalCollected / settings.targetAmount) * 100 : 0;
  const barPercent = Math.max(0, Math.min(100, progressPercent));

  const daysTotal = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1,
  );
  const hasStarted = today >= start;
  const hasEnded = today > end;

  let daysElapsed = 0;
  if (hasEnded) {
    daysElapsed = daysTotal;
  } else if (hasStarted) {
    daysElapsed = Math.min(
      daysTotal,
      Math.max(1, Math.round((today.getTime() - start.getTime()) / MS_PER_DAY) + 1),
    );
  }

  let daysRemaining = 0;
  if (hasEnded) {
    daysRemaining = 0;
  } else if (!hasStarted) {
    daysRemaining = daysTotal;
  } else {
    daysRemaining = Math.max(
      0,
      Math.round((end.getTime() - today.getTime()) / MS_PER_DAY),
    );
  }

  const totalMonths = getMonthKeysInRange(settings.startDate, settings.endDate).length;
  const monthsRemaining =
    daysRemaining <= 0 ? 0 : Math.max(0.1, Math.round((daysRemaining / 30.4375) * 10) / 10);
  const weeksRemaining = daysRemaining <= 0 ? 0 : Math.ceil(daysRemaining / 7);

  const effectiveMonthsForPace =
    daysRemaining <= 0 ? 1 : Math.max(1, daysRemaining / 30.4375);
  const requiredPerMonth =
    remaining <= 0
      ? 0
      : Math.round((remaining / effectiveMonthsForPace) * 100) / 100;

  const expectedToDate =
    !hasStarted
      ? 0
      : hasEnded
        ? settings.targetAmount
        : Math.round(((daysElapsed / daysTotal) * settings.targetAmount) * 100) / 100;

  const variance = Math.round((totalCollected - expectedToDate) * 100) / 100;

  let status: DashboardMetrics['status'] = 'on-track';
  if (totalCollected >= settings.targetAmount) {
    status = 'tercapai';
  } else if (variance < 0) {
    status = 'ketinggalan';
  } else {
    status = 'on-track';
  }

  const sourceBreakdown: SourceBreakdownItem[] = SAVINGS_SOURCES.map((source) => {
    const subset = entries.filter((e) => e.source === source);
    const deposits = subset
      .filter((e) => e.type === 'simpanan')
      .reduce((sum, e) => sum + e.amount, 0);
    const withdrawals = subset
      .filter((e) => e.type === 'pengeluaran')
      .reduce((sum, e) => sum + e.amount, 0);
    const net = Math.round((deposits - withdrawals) * 100) / 100;
    const sharePercent =
      totalCollected > 0 && net > 0
        ? Math.round((net / totalCollected) * 1000) / 10
        : 0;

    return {
      source,
      deposits: Math.round(deposits * 100) / 100,
      withdrawals: Math.round(withdrawals * 100) / 100,
      net,
      sharePercent,
      count: subset.length,
    };
  });

  return {
    totalCollected,
    totalDeposits: Math.round(totalDeposits * 100) / 100,
    totalWithdrawals: Math.round(totalWithdrawals * 100) / 100,
    remaining,
    progressPercent: Math.round(progressPercent * 10) / 10,
    barPercent,
    daysTotal,
    daysElapsed,
    daysRemaining,
    monthsRemaining,
    weeksRemaining,
    totalMonths,
    requiredPerMonth,
    expectedToDate,
    variance,
    status,
    hasStarted,
    hasEnded,
    sourceBreakdown,
  };
}

export function computeMonthlyBreakdown(
  settings: SavingsSettings,
  entries: SavingsEntry[],
): MonthlyRow[] {
  const monthKeys = getMonthKeysInRange(settings.startDate, settings.endDate);
  const perMonthTarget = Math.round(settings.targetAmount / monthKeys.length);
  const baseTarget = Math.round(
    settings.monthlySalaryTarget + settings.monthlyAffiliateTarget,
  );

  return monthKeys.map((monthKey) => {
    const monthEntries = entries.filter((e) => e.date.startsWith(`${monthKey}-`));
    const actualDeposits = monthEntries
      .filter((e) => e.type === 'simpanan')
      .reduce((sum, e) => sum + e.amount, 0);
    const actualWithdrawals = monthEntries
      .filter((e) => e.type === 'pengeluaran')
      .reduce((sum, e) => sum + e.amount, 0);
    const actualNet = Math.round((actualDeposits - actualWithdrawals) * 100) / 100;

    const sumBySource = (source: SavingsEntry['source']) =>
      Math.round(
        monthEntries
          .filter((e) => e.source === source)
          .reduce((sum, e) => sum + signedAmount(e), 0) * 100,
      ) / 100;

    const diff = Math.round((actualNet - perMonthTarget) * 100) / 100;

    return {
      monthKey,
      labelShort: getMonthLabel(monthKey, 'short'),
      labelLong: getMonthLabel(monthKey, 'long'),
      target: perMonthTarget,
      baseTarget,
      actualNet,
      actualDeposits: Math.round(actualDeposits * 100) / 100,
      actualWithdrawals: Math.round(actualWithdrawals * 100) / 100,
      affiliateNet: sumBySource('Affiliate'),
      salaryNet: sumBySource('Gaji'),
      bonusNet: sumBySource('Bonus'),
      otherNet: sumBySource('Lain-lain'),
      diff,
      achieved: actualNet >= perMonthTarget,
    };
  });
}

export function computeWeeklyAffiliate(
  settings: SavingsSettings,
  entries: SavingsEntry[],
  monthKey: string,
): WeeklyAffiliateRow[] {
  const [y, m] = monthKey.split('-').map(Number);
  const year = y || 2027;
  const monthIdx = (m || 1) - 1;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const shortMonth = MALAY_MONTHS_SHORT[monthIdx] ?? 'Jan';

  const affiliateEntries = entries.filter(
    (e) => e.source === 'Affiliate' && e.date.startsWith(`${monthKey}-`),
  );

  const ranges: Array<{ weekNumber: number; startDay: number; endDay: number }> = [
    { weekNumber: 1, startDay: 1, endDay: 7 },
    { weekNumber: 2, startDay: 8, endDay: 14 },
    { weekNumber: 3, startDay: 15, endDay: 21 },
    { weekNumber: 4, startDay: 22, endDay: 28 },
  ];

  // Include week 5 only if there are actual entries in days 29-31 or month has days > 28
  const hasWeek5Entries = affiliateEntries.some((e) => Number(e.date.slice(8, 10)) >= 29);
  if (hasWeek5Entries) {
    ranges.push({ weekNumber: 5, startDay: 29, endDay: daysInMonth });
  }

  return ranges.map((r) => {
    const startStr = `${monthKey}-${String(r.startDay).padStart(2, '0')}`;
    const endStr = `${monthKey}-${String(Math.min(r.endDay, daysInMonth)).padStart(2, '0')}`;

    const actual =
      Math.round(
        affiliateEntries
          .filter((e) => {
            const day = Number(e.date.slice(8, 10));
            return r.weekNumber === 4 && !hasWeek5Entries
              ? day >= r.startDay && day <= daysInMonth
              : day >= r.startDay && day <= r.endDay;
          })
          .reduce((sum, e) => sum + signedAmount(e), 0) * 100,
      ) / 100;

    const effectiveEndDay =
      r.weekNumber === 4 && !hasWeek5Entries ? daysInMonth : Math.min(r.endDay, daysInMonth);
    const target = settings.weeklyAffiliateTarget;
    const diff = Math.round((actual - target) * 100) / 100;

    return {
      weekNumber: r.weekNumber,
      label: `Minggu ${r.weekNumber}`,
      dateRange: `${r.startDay}–${effectiveEndDay} ${shortMonth}`,
      startDate: startStr,
      endDate: `${monthKey}-${String(effectiveEndDay).padStart(2, '0')}`,
      target,
      actual,
      diff,
      achieved: actual >= target,
    };
  });
}

export function getDefaultMonthKeyForView(
  settings: SavingsSettings,
  todayOverride?: Date,
): string {
  const monthKeys = getMonthKeysInRange(settings.startDate, settings.endDate);
  const now = todayOverride ?? new Date();
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  if (monthKeys.includes(currentKey)) {
    return currentKey;
  }
  return monthKeys[0] ?? '2027-01';
}

export function getDefaultEntryDate(settings: SavingsSettings): string {
  const todayIso = toIsoDate(new Date());
  if (todayIso >= settings.startDate && todayIso <= settings.endDate) {
    return todayIso;
  }
  if (todayIso < settings.startDate) {
    return todayIso;
  }
  return settings.endDate;
}
