import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, MinusCircle } from 'lucide-react';
import {
  MOTIVATION_BLOCKS_IMAGE,
  MOTIVATION_REMINDER,
} from '../constants/defaults';
import type {
  MonthlyRow,
  SavingsEntry,
  SavingsSettings,
} from '../types/savings';
import {
  computeWeeklyAffiliate,
  formatRM,
  getDefaultMonthKeyForView,
  toIsoDate,
} from '../utils/calculations';

interface ProgressScreenProps {
  settings: SavingsSettings;
  entries: SavingsEntry[];
  monthlyRows: MonthlyRow[];
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
  }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[#FFFDF9] border border-[#DDD1BE] rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-[#231C14] mb-1.5">{label}</p>
      {payload.map((entry, idx) => (
        <div
          key={`${entry.name}-${idx}`}
          className="flex items-center justify-between gap-4 py-0.5"
        >
          <span className="text-[#665B4D]">{entry.name}</span>
          <span className="font-mono-num font-semibold text-[#231C14]">
            {formatRM(Number(entry.value ?? 0))}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProgressScreen({
  settings,
  entries,
  monthlyRows,
}: ProgressScreenProps) {
  const defaultMonthKey = useMemo(
    () => getDefaultMonthKeyForView(settings),
    [settings],
  );
  const [selectedMonthKey, setSelectedMonthKey] = useState(defaultMonthKey);
  const [imageFailed, setImageFailed] = useState(false);

  const activeMonthKey = monthlyRows.some((m) => m.monthKey === selectedMonthKey)
    ? selectedMonthKey
    : monthlyRows[0]?.monthKey ?? defaultMonthKey;

  const weeklyRows = useMemo(
    () => computeWeeklyAffiliate(settings, entries, activeMonthKey),
    [settings, entries, activeMonthKey],
  );

  const selectedMonthRow = monthlyRows.find(
    (m) => m.monthKey === activeMonthKey,
  );
  const currentMonthKey = toIsoDate(new Date()).slice(0, 7);

  const chartData = useMemo(
    () =>
      monthlyRows.map((row) => ({
        bulan: row.labelShort,
        Sasaran: row.target,
        Sebenar: row.actualNet,
      })),
    [monthlyRows],
  );

  const monthlyAffiliateActual = selectedMonthRow?.affiliateNet ?? 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Chart Section */}
      <section className="bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E6DCCB]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#231C14]">
              Kemajuan Bulanan
            </h1>
            <p className="mt-1 text-sm text-[#665B4D] tabular-nums">
              Sasaran purata {formatRM(monthlyRows[0]?.target ?? 0)}/bulan ·
              Asas gaji {formatRM(settings.monthlySalaryTarget)} + affiliate{' '}
              {formatRM(settings.monthlyAffiliateTarget)} + bonus dijangka{' '}
              {formatRM(settings.expectedBonus)}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#665B4D] shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-[3px] bg-[#E2D6C1]"
                aria-hidden="true"
              />
              Sasaran
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-[3px] bg-[#A17421]"
                aria-hidden="true"
              />
              Sebenar
            </span>
          </div>
        </div>

        <div className="mt-6 h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#EFE7DA"
              />
              <XAxis
                dataKey="bulan"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#665B4D', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#665B4D', fontSize: 11 }}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val)
                }
              />
              <Tooltip
                cursor={{ fill: '#FAF6EF' }}
                content={<CustomTooltip />}
              />
              <Bar
                dataKey="Sasaran"
                fill="#E2D6C1"
                radius={[6, 6, 0, 0]}
                maxBarSize={24}
              />
              <Bar
                dataKey="Sebenar"
                fill="#A17421"
                radius={[6, 6, 0, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Monthly Table & Weekly Affiliate Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Monthly Table */}
        <section className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-7">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#231C14]">
            Jadual Sasaran vs Sebenar
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#665B4D]">
            Klik mana-mana bulan untuk menyemak rekod mingguan affiliate.
          </p>

          <div className="mt-5 overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse min-w-[440px]">
              <thead>
                <tr className="border-b border-[#E6DCCB] text-xs font-medium text-[#665B4D]">
                  <th className="py-2.5 pr-3">Bulan</th>
                  <th className="py-2.5 px-2 text-right">Sasaran</th>
                  <th className="py-2.5 px-2 text-right">Sebenar</th>
                  <th className="py-2.5 px-2 text-right">Beza</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE5D6] text-sm">
                {monthlyRows.map((row) => {
                  const isFuture = row.monthKey > currentMonthKey;
                  const isSelected = row.monthKey === activeMonthKey;
                  return (
                    <tr
                      key={row.monthKey}
                      onClick={() => setSelectedMonthKey(row.monthKey)}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F8F1E4]' : 'hover:bg-[#FAF6EF]'
                      }`}
                    >
                      <td className="py-3 pr-3 font-medium text-[#231C14] whitespace-nowrap">
                        {row.labelShort}
                      </td>
                      <td className="py-3 px-2 text-right font-mono-num text-[#665B4D]">
                        {formatRM(row.target)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono-num font-semibold text-[#231C14]">
                        {formatRM(row.actualNet)}
                      </td>
                      <td
                        className={`py-3 px-2 text-right font-mono-num ${
                          row.diff >= 0
                            ? 'text-[#24664B]'
                            : isFuture && row.actualNet === 0
                              ? 'text-[#665B4D]'
                              : 'text-[#A23B32]'
                        }`}
                      >
                        {row.diff > 0 ? '+' : ''}
                        {formatRM(row.diff)}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap text-xs font-medium">
                        {row.achieved ? (
                          <span className="text-[#24664B]">Capai</span>
                        ) : isFuture && row.actualNet === 0 ? (
                          <span className="text-[#665B4D]">Akan datang</span>
                        ) : (
                          <span className="text-[#A23B32]">
                            Kurang {formatRM(Math.abs(row.diff))}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Weekly Affiliate Check */}
        <section className="lg:col-span-5 bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-7">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#231C14]">
                Affiliate Mingguan
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#665B4D] tabular-nums">
                Semakan vs {formatRM(settings.weeklyAffiliateTarget)}/minggu
              </p>
            </div>
            <span className="text-xs font-semibold text-[#7C5613] tabular-nums whitespace-nowrap">
              {formatRM(monthlyAffiliateActual)} /{' '}
              {formatRM(settings.monthlyAffiliateTarget)}
            </span>
          </div>

          {/* Month selector chips (interactive buttons) */}
          <div
            className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1"
            role="group"
            aria-label="Pilih bulan untuk semakan affiliate"
          >
            {monthlyRows.map((row) => {
              const active = row.monthKey === activeMonthKey;
              return (
                <button
                  key={row.monthKey}
                  type="button"
                  onClick={() => setSelectedMonthKey(row.monthKey)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#231C14] text-[#FAF6EF]'
                      : 'bg-[#F2EAE0] text-[#665B4D] hover:text-[#231C14]'
                  }`}
                >
                  {row.labelShort}
                </button>
              );
            })}
          </div>

          <div className="mt-5 divide-y divide-[#EEE5D6]">
            {weeklyRows.map((week) => {
              const pct =
                week.target > 0
                  ? Math.max(0, Math.min(100, (week.actual / week.target) * 100))
                  : 0;
              return (
                <div key={week.weekNumber} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#231C14]">
                        {week.label}
                        <span className="ml-2 text-xs font-normal text-[#665B4D]">
                          {week.dateRange}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono-num text-sm font-semibold text-[#231C14]">
                        {formatRM(week.actual)}
                      </span>
                      <span className="text-xs text-[#665B4D] tabular-nums">
                        {' '}
                        / {formatRM(week.target)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 h-2 w-full rounded-full bg-[#EFE7DA] overflow-hidden">
                    <div
                      className={`h-full w-full rounded-full origin-left transition-transform duration-500 ease-out ${
                        week.achieved ? 'bg-[#24664B]' : 'bg-[#A17421]'
                      }`}
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-end gap-1.5 text-xs">
                    {week.achieved ? (
                      <>
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[#24664B]"
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#24664B]">
                          Capai sasaran
                        </span>
                      </>
                    ) : (
                      <>
                        <MinusCircle
                          className="w-3.5 h-3.5 text-[#665B4D]"
                          aria-hidden="true"
                        />
                        <span className="text-[#665B4D] tabular-nums">
                          Kurang {formatRM(Math.abs(week.diff))}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Simple Motivation Reminder Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E6DCCB] bg-[#EFE5D4] min-h-[168px] flex items-center">
        {!imageFailed && (
          <img
            src={MOTIVATION_BLOCKS_IMAGE}
            alt="Blok batu kapur dan emas tersusun naik melambangkan disiplin simpanan"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#231C14]/88 via-[#231C14]/72 to-[#231C14]/25"
          aria-hidden="true"
        />
        <div className="relative z-10 p-7 sm:p-9 max-w-2xl">
          <p className="text-xs font-medium text-[#EBD7AD] mb-2">
            Peringatan Tetap
          </p>
          <p className="font-display text-xl sm:text-2xl lg:text-[26px] leading-snug text-[#FAF6EF] text-balance">
            {MOTIVATION_REMINDER}
          </p>
        </div>
      </section>
    </div>
  );
}
