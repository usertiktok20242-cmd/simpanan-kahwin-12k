import { useEffect, useState, type FormEvent } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../constants/defaults';
import type { SavingsSettings, SavingsSettingsInput } from '../types/savings';

interface SettingsDrawerProps {
  isOpen: boolean;
  settings: SavingsSettings;
  onClose: () => void;
  onSave: (input: SavingsSettingsInput) => Promise<void>;
}

export function SettingsDrawer({
  isOpen,
  settings,
  onClose,
  onSave,
}: SettingsDrawerProps) {
  const [targetAmount, setTargetAmount] = useState(String(settings.targetAmount));
  const [startDate, setStartDate] = useState(settings.startDate);
  const [endDate, setEndDate] = useState(settings.endDate);
  const [monthlySalaryTarget, setMonthlySalaryTarget] = useState(
    String(settings.monthlySalaryTarget),
  );
  const [expectedBonus, setExpectedBonus] = useState(
    String(settings.expectedBonus),
  );
  const [monthlyAffiliateTarget, setMonthlyAffiliateTarget] = useState(
    String(settings.monthlyAffiliateTarget),
  );
  const [weeklyAffiliateTarget, setWeeklyAffiliateTarget] = useState(
    String(settings.weeklyAffiliateTarget),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTargetAmount(String(settings.targetAmount));
    setStartDate(settings.startDate);
    setEndDate(settings.endDate);
    setMonthlySalaryTarget(String(settings.monthlySalaryTarget));
    setExpectedBonus(String(settings.expectedBonus));
    setMonthlyAffiliateTarget(String(settings.monthlyAffiliateTarget));
    setWeeklyAffiliateTarget(String(settings.weeklyAffiliateTarget));
    setError(null);
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleResetDefaults = () => {
    setTargetAmount(String(DEFAULT_SETTINGS.targetAmount));
    setStartDate(DEFAULT_SETTINGS.startDate);
    setEndDate(DEFAULT_SETTINGS.endDate);
    setMonthlySalaryTarget(String(DEFAULT_SETTINGS.monthlySalaryTarget));
    setExpectedBonus(String(DEFAULT_SETTINGS.expectedBonus));
    setMonthlyAffiliateTarget(String(DEFAULT_SETTINGS.monthlyAffiliateTarget));
    setWeeklyAffiliateTarget(String(DEFAULT_SETTINGS.weeklyAffiliateTarget));
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({
        targetAmount: Number(targetAmount),
        startDate,
        endDate,
        monthlySalaryTarget: Number(monthlySalaryTarget),
        expectedBonus: Number(expectedBonus),
        monthlyAffiliateTarget: Number(monthlyAffiliateTarget),
        weeklyAffiliateTarget: Number(weeklyAffiliateTarget),
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan tetapan. Sila cuba semula.',
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EF] border border-[#DDD1BE] text-sm text-[#231C14] tabular-nums focus:outline-none focus:border-[#A17421] focus:ring-2 focus:ring-[#A17421]/20 transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#231C14]/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tetapan-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-[#FFFDF9] border border-[#E6DCCB] rounded-t-3xl sm:rounded-3xl p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(35,28,20,0.35)]">
        <div
          className="w-10 h-1 bg-[#D8CCB7] rounded-full mx-auto mb-4 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6DCCB]">
          <div>
            <h2
              id="tetapan-title"
              className="font-display text-2xl font-semibold text-[#231C14]"
            >
              Tetapan Sasaran
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#665B4D]">
              Sunting pelan simpanan kahwin anda. Semua perubahan disimpan ke
              Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tetapan"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-[#665B4D] hover:bg-[#F2EAE0] hover:text-[#231C14] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#F6E6E4] border border-[#E6C3BF] px-4 py-3 text-sm text-[#862B24]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="setting-target"
              className="block text-xs font-medium text-[#4A4035] mb-1.5"
            >
              Sasaran Keseluruhan (RM)
            </label>
            <input
              id="setting-target"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="setting-start"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Tarikh Mula
              </label>
              <input
                id="setting-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="setting-end"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Tarikh Sasaran
              </label>
              <input
                id="setting-end"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="setting-salary"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Sasaran Gaji Bulanan (RM)
              </label>
              <input
                id="setting-salary"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                value={monthlySalaryTarget}
                onChange={(e) => setMonthlySalaryTarget(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="setting-bonus"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Bonus Dijangka (RM)
              </label>
              <input
                id="setting-bonus"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                value={expectedBonus}
                onChange={(e) => setExpectedBonus(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="setting-aff-month"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Sasaran Affiliate Sebulan (RM)
              </label>
              <input
                id="setting-aff-month"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                value={monthlyAffiliateTarget}
                onChange={(e) => setMonthlyAffiliateTarget(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="setting-aff-week"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Sasaran Affiliate Seminggu (RM)
              </label>
              <input
                id="setting-aff-week"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                value={weeklyAffiliateTarget}
                onChange={(e) => setWeeklyAffiliateTarget(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6DCCB] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-[#665B4D] hover:text-[#231C14] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Guna nilai lalai
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl border border-[#DDD1BE] text-sm font-medium text-[#4A4035] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-none min-h-[44px] px-5 py-2 rounded-xl bg-[#231C14] text-[#FAF6EF] text-sm font-medium hover:bg-[#3A2F22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Tetapan'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
