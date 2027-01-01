import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  DashboardMetrics,
  SavingsSettings,
  SavingsSource,
} from '../types/savings';
import { formatRM, formatTarikhPenuh } from '../utils/calculations';

interface DashboardScreenProps {
  settings: SavingsSettings;
  metrics: DashboardMetrics;
  entryCount: number;
  onOpenSettings: () => void;
  onNavigateToRecords: () => void;
}

const SOURCE_BAR_COLORS: Record<SavingsSource, string> = {
  Gaji: 'bg-[#231C14]',
  Bonus: 'bg-[#A17421]',
  Affiliate: 'bg-[#24664B]',
  'Lain-lain': 'bg-[#8D7F6B]',
};

export function DashboardScreen({
  settings,
  metrics,
  entryCount,
  onOpenSettings,
  onNavigateToRecords,
}: DashboardScreenProps) {
  const sourceTargetHint: Record<SavingsSource, string> = {
    Gaji: `Sasaran ${formatRM(settings.monthlySalaryTarget)}/bulan`,
    Bonus: `Dijangka ${formatRM(settings.expectedBonus)}`,
    Affiliate: `Sasaran ${formatRM(settings.monthlyAffiliateTarget)}/bulan`,
    'Lain-lain': 'Simpanan tambahan',
  };

  const renderStatus = () => {
    if (metrics.status === 'tercapai') {
      return (
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#24664B]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sasaran tercapai</span>
        </div>
      );
    }

    if (metrics.status === 'ketinggalan') {
      return (
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#A23B32]">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            Ketinggalan {formatRM(Math.abs(metrics.variance))}
          </span>
        </div>
      );
    }

    return (
      <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-[#24664B]">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>On track</span>
        {!metrics.hasStarted ? (
          <span className="text-xs font-normal text-[#665B4D]">
            · Bermula {formatTarikhPenuh(settings.startDate)}
          </span>
        ) : metrics.variance > 0 ? (
          <span className="text-xs font-normal text-[#665B4D] tabular-nums">
            · Mendahului {formatRM(metrics.variance)}
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Primary Hero Progress Card */}
      <section className="bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_12px_36px_-28px_rgba(35,28,20,0.28)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm text-[#665B4D]">
              {formatTarikhPenuh(settings.startDate)} –{' '}
              {formatTarikhPenuh(settings.endDate)}
            </p>
            <h1 className="mt-1 text-sm font-medium text-[#7C5613]">
              Jumlah Terkumpul
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DDD1BE] bg-[#FAF6EF] text-xs sm:text-sm font-medium text-[#231C14] hover:bg-[#EFE7DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#7C5613]" aria-hidden="true" />
            <span>Tetapan</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <p className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-[#231C14] tabular-nums leading-none">
            {formatRM(metrics.totalCollected)}
          </p>
          <div className="sm:text-right">{renderStatus()}</div>
        </div>

        {/* Large Prominent Progress Bar */}
        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4 mb-2.5">
            <span className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#7C5613]">
              {metrics.progressPercent.toFixed(1)}%
            </span>
            <span className="text-xs sm:text-sm text-[#665B4D] tabular-nums">
              Sasaran {formatRM(settings.targetAmount)}
            </span>
          </div>

          <div
            className="relative h-6 sm:h-7 w-full rounded-full bg-[#EFE7DA] overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(metrics.barPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Kemajuan simpanan kahwin"
          >
            <div
              className="h-full w-full rounded-full bg-gradient-to-r from-[#8E6519] via-[#B6842D] to-[#CFA048] origin-left transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${metrics.barPercent / 100})` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs sm:text-sm text-[#665B4D]">
            <span className="tabular-nums">
              Baki ke {formatRM(settings.targetAmount)}:{' '}
              <strong className="font-semibold text-[#231C14]">
                {formatRM(metrics.remaining)}
              </strong>
            </span>
            <span className="tabular-nums">
              {entryCount} rekod · Masuk {formatRM(metrics.totalDeposits)}
              {metrics.totalWithdrawals > 0
                ? ` · Keluar ${formatRM(metrics.totalWithdrawals)}`
                : ''}
            </span>
          </div>
        </div>

        {/* 4-column Key Metrics Strip inside hairline boundary */}
        <div className="mt-8 pt-6 border-t border-[#E6DCCB] grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
          <div>
            <p className="text-xs text-[#665B4D]">Baki Sasaran</p>
            <p className="mt-1 text-xl sm:text-2xl font-semibold text-[#231C14] tabular-nums">
              {formatRM(metrics.remaining)}
            </p>
            <p className="mt-0.5 text-xs text-[#665B4D] tabular-nums">
              Daripada {formatRM(settings.targetAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#665B4D]">Tempoh Berbaki</p>
            <p className="mt-1 text-xl sm:text-2xl font-semibold text-[#231C14] tabular-nums">
              {metrics.daysRemaining <= 0
                ? 'Tamat'
                : `${metrics.monthsRemaining} bulan`}
            </p>
            <p className="mt-0.5 text-xs text-[#665B4D] tabular-nums">
              {metrics.daysRemaining <= 0
                ? 'Tarikh sasaran telah tiba'
                : `${metrics.weeksRemaining} minggu lagi`}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#665B4D]">Perlu Sebulan</p>
            <p className="mt-1 text-xl sm:text-2xl font-semibold text-[#7C5613] tabular-nums">
              {metrics.remaining <= 0
                ? 'RM0'
                : formatRM(Math.ceil(metrics.requiredPerMonth))}
            </p>
            <p className="mt-0.5 text-xs text-[#665B4D]">
              Untuk capai tepat masa
            </p>
          </div>

          <div>
            <p className="text-xs text-[#665B4D]">Jangkaan Semasa</p>
            <p className="mt-1 text-xl sm:text-2xl font-semibold text-[#231C14] tabular-nums">
              {formatRM(Math.round(metrics.expectedToDate))}
            </p>
            <p className="mt-0.5 text-xs text-[#665B4D] tabular-nums">
              {metrics.hasStarted
                ? `Hari ${metrics.daysElapsed} / ${metrics.daysTotal}`
                : 'Belum bermula'}
            </p>
          </div>
        </div>
      </section>

      {/* Source Breakdown */}
      <section className="bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6DCCB]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#231C14]">
              Pecahan Ikut Sumber
            </h2>
            <p className="mt-1 text-sm text-[#665B4D]">
              Ringkasan bersih simpanan masuk tolak pengeluaran bagi setiap
              sumber.
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateToRecords}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#231C14] text-[#FAF6EF] text-sm font-medium hover:bg-[#3A2F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Tambah Rekod</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 pt-6">
          {metrics.sourceBreakdown.map((item) => {
            const barWidth =
              metrics.totalCollected > 0 && item.net > 0
                ? Math.min(100, (item.net / metrics.totalCollected) * 100)
                : 0;

            return (
              <div
                key={item.source}
                className="pb-5 border-b border-[#EEE5D6] last:border-b-0 md:[&:nth-last-child(2)]:border-b-0"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#231C14]">
                      {item.source}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#665B4D]">
                      {sourceTargetHint[item.source]}
                      <span aria-hidden="true"> · </span>
                      {item.count} rekod
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-lg font-semibold tabular-nums ${
                        item.net < 0 ? 'text-[#A23B32]' : 'text-[#231C14]'
                      }`}
                    >
                      {formatRM(item.net)}
                    </p>
                    <p className="text-xs text-[#665B4D] tabular-nums">
                      {item.sharePercent.toFixed(1)}% daripada jumlah
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full rounded-full bg-[#EFE7DA] overflow-hidden">
                  <div
                    className={`h-full w-full rounded-full origin-left transition-transform duration-500 ease-out ${SOURCE_BAR_COLORS[item.source]}`}
                    style={{ transform: `scaleX(${barWidth / 100})` }}
                  />
                </div>

                {item.withdrawals > 0 && (
                  <p className="mt-2 text-xs text-[#665B4D] tabular-nums">
                    Masuk {formatRM(item.deposits)}
                    <span aria-hidden="true"> · </span>
                    <span className="text-[#A23B32]">
                      Keluar {formatRM(item.withdrawals)}
                    </span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
