import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Pencil,
  Trash2,
} from 'lucide-react';
import { SAVINGS_SOURCES, VALIDATION_LIMITS } from '../constants/defaults';
import type {
  EntryType,
  SavingsEntry,
  SavingsEntryInput,
  SavingsSettings,
  SavingsSource,
} from '../types/savings';
import {
  formatRM,
  formatTarikhPendek,
  getDefaultEntryDate,
  signedAmount,
} from '../utils/calculations';

interface RecordsScreenProps {
  settings: SavingsSettings;
  entries: SavingsEntry[];
  onCreate: (input: SavingsEntryInput) => Promise<void>;
  onUpdate: (entryId: string, input: SavingsEntryInput) => Promise<void>;
  onDelete: (entryId: string) => Promise<void>;
}

type ListFilter = 'semua' | 'simpanan' | 'pengeluaran';

export function RecordsScreen({
  settings,
  entries,
  onCreate,
  onUpdate,
  onDelete,
}: RecordsScreenProps) {
  const defaultDate = useMemo(
    () => getDefaultEntryDate(settings),
    [settings.startDate, settings.endDate],
  );

  const [type, setType] = useState<EntryType>('simpanan');
  const [date, setDate] = useState(defaultDate);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<SavingsSource>('Gaji');
  const [note, setNote] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ListFilter>('semua');

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    if (filter === 'semua') return entries;
    return entries.filter((e) => e.type === filter);
  }, [entries, filter]);

  const filteredNet = useMemo(
    () =>
      Math.round(
        filteredEntries.reduce((sum, e) => sum + signedAmount(e), 0) * 100,
      ) / 100,
    [filteredEntries],
  );

  const resetForm = () => {
    setEditingId(null);
    setType('simpanan');
    setDate(defaultDate);
    setAmount('');
    setSource('Gaji');
    setNote('');
    setError(null);
  };

  const handleEditStart = (entry: SavingsEntry) => {
    setEditingId(entry.id);
    setType(entry.type);
    setDate(entry.date);
    setAmount(String(entry.amount));
    setSource(entry.source);
    setNote(entry.note);
    setError(null);
    setFeedback(null);
    setConfirmDeleteId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Sila masukkan jumlah RM yang lebih daripada 0.');
      return;
    }
    if (type === 'pengeluaran' && note.trim().length === 0) {
      setError('Sila nyatakan sebab pengeluaran supaya rekod kekal jujur.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: SavingsEntryInput = {
        type,
        date,
        amount: parsedAmount,
        source,
        note: note.trim(),
      };
      if (editingId) {
        await onUpdate(editingId, payload);
        setFeedback('Rekod berjaya dikemas kini.');
      } else {
        await onCreate(payload);
        setFeedback(
          type === 'simpanan'
            ? 'Simpanan baharu berjaya direkodkan.'
            : 'Pengeluaran berjaya direkodkan.',
        );
      }
      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan rekod. Sila cuba semula.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (entryId: string) => {
    setDeletingId(entryId);
    setError(null);
    setFeedback(null);
    try {
      await onDelete(entryId);
      if (editingId === entryId) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setFeedback('Rekod telah dipadam.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memadam rekod. Sila cuba semula.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EF] border border-[#DDD1BE] text-sm text-[#231C14] focus:outline-none focus:border-[#A17421] focus:ring-2 focus:ring-[#A17421]/20 transition-colors';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Quick Entry Form */}
      <section className="lg:col-span-5 bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-7">
        <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[#E6DCCB]">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#231C14]">
              {editingId ? 'Sunting Rekod' : 'Borang Cepat'}
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[#665B4D]">
              Rekod simpanan masuk atau pengeluaran keluar dengan jujur.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#7C5613] hover:text-[#231C14] whitespace-nowrap cursor-pointer"
            >
              Batal sunting
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Interactive Type Segmented Control */}
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EAE0]"
            role="group"
            aria-label="Jenis rekod"
          >
            <button
              type="button"
              onClick={() => setType('simpanan')}
              className={`min-h-[44px] px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                type === 'simpanan'
                  ? 'bg-[#FFFDF9] text-[#24664B] shadow-sm'
                  : 'text-[#665B4D] hover:text-[#231C14]'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Simpanan</span>
            </button>
            <button
              type="button"
              onClick={() => setType('pengeluaran')}
              className={`min-h-[44px] px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                type === 'pengeluaran'
                  ? 'bg-[#FFFDF9] text-[#A23B32] shadow-sm'
                  : 'text-[#665B4D] hover:text-[#231C14]'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pengeluaran</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="entry-date"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Tarikh
              </label>
              <input
                id="entry-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="entry-amount"
                className="block text-xs font-medium text-[#4A4035] mb-1.5"
              >
                Jumlah (RM)
              </label>
              <input
                id="entry-amount"
                type="number"
                inputMode="decimal"
                placeholder="Contoh: 450"
                min="0.01"
                step="0.01"
                max={VALIDATION_LIMITS.MAX_ENTRY_AMOUNT}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputClass} font-mono-num`}
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#4A4035] mb-1.5">
              Sumber
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SAVINGS_SOURCES.map((item) => {
                const active = source === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSource(item)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#231C14] border-[#231C14] text-[#FAF6EF]'
                        : 'bg-[#FAF6EF] border-[#DDD1BE] text-[#4A4035] hover:bg-[#F2EAE0]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="entry-note"
                className="text-xs font-medium text-[#4A4035]"
              >
                {type === 'pengeluaran' ? 'Sebab Pengeluaran (Wajib)' : 'Nota'}
              </label>
              <span className="text-[11px] text-[#665B4D] tabular-nums">
                {note.length}/{VALIDATION_LIMITS.NOTE_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="entry-note"
              rows={2}
              maxLength={VALIDATION_LIMITS.NOTE_MAX_LENGTH}
              required={type === 'pengeluaran'}
              placeholder={
                type === 'pengeluaran'
                  ? 'Contoh: Baiki tayar kereta kecemasan'
                  : 'Contoh: Gaji bulan Januari / komisen minggu 1'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#F6E6E4] border border-[#E6C3BF] px-4 py-3 text-sm text-[#862B24]"
            >
              {error}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className="rounded-xl bg-[#E4EFE9] border border-[#C1DDD0] px-4 py-3 text-sm text-[#1E563F] flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium text-[#FAF6EF] transition-colors disabled:opacity-60 cursor-pointer ${
              type === 'pengeluaran'
                ? 'bg-[#A23B32] hover:bg-[#872E26]'
                : 'bg-[#231C14] hover:bg-[#3A2F22]'
            }`}
          >
            {submitting
              ? 'Menyimpan...'
              : editingId
                ? 'Kemas Kini Rekod'
                : type === 'pengeluaran'
                  ? 'Rekod Pengeluaran'
                  : 'Simpan Rekod'}
          </button>
        </form>
      </section>

      {/* Ledger List */}
      <section className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DCCB]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#231C14]">
              Senarai Rekod
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#665B4D] tabular-nums">
              {filteredEntries.length} rekod
              <span aria-hidden="true"> · </span>
              Bersih {formatRM(filteredNet)}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2EAE0] self-start sm:self-auto"
            role="group"
            aria-label="Tapis rekod"
          >
            {(
              [
                ['semua', 'Semua'],
                ['simpanan', 'Masuk'],
                ['pengeluaran', 'Keluar'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-[#FFFDF9] text-[#231C14] shadow-sm'
                    : 'text-[#665B4D] hover:text-[#231C14]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-display text-xl text-[#231C14]">
              Belum ada rekod lagi
            </p>
            <p className="mt-2 text-sm text-[#665B4D] max-w-sm mx-auto">
              Mulakan dengan satu rekod kecil hari ini. Setiap ringgit yang
              dicatat membina disiplin tabung kahwin anda.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EEE5D6]">
            {filteredEntries.map((entry) => {
              const isWithdraw = entry.type === 'pengeluaran';
              const isConfirming = confirmDeleteId === entry.id;
              return (
                <li
                  key={entry.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#665B4D]">
                      <span className="tabular-nums">
                        {formatTarikhPendek(entry.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#4A4035]">
                        {entry.source}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          isWithdraw
                            ? 'font-medium text-[#A23B32]'
                            : 'font-medium text-[#24664B]'
                        }
                      >
                        {isWithdraw ? 'Pengeluaran' : 'Simpanan'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#231C14] break-words">
                      {entry.note ||
                        (isWithdraw ? 'Tiada sebab dinyatakan' : 'Tiada nota')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span
                      className={`font-mono-num text-base sm:text-lg font-semibold ${
                        isWithdraw ? 'text-[#A23B32]' : 'text-[#24664B]'
                      }`}
                    >
                      {isWithdraw ? '-' : '+'}
                      {formatRM(entry.amount)}
                    </span>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === entry.id}
                          onClick={() => handleConfirmDelete(entry.id)}
                          className="min-h-[38px] px-3 rounded-lg bg-[#A23B32] text-[#FAF6EF] text-xs font-medium hover:bg-[#872E26] transition-colors cursor-pointer"
                        >
                          {deletingId === entry.id ? '...' : 'Padam'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 rounded-lg border border-[#DDD1BE] text-xs font-medium text-[#665B4D] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditStart(entry)}
                          aria-label={`Sunting rekod ${entry.source} ${formatRM(entry.amount)}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#665B4D] hover:bg-[#F2EAE0] hover:text-[#231C14] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          aria-label={`Padam rekod ${entry.source} ${formatRM(entry.amount)}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#665B4D] hover:bg-[#F6E6E4] hover:text-[#A23B32] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
