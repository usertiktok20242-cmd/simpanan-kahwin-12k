import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_SETTINGS,
  SAVINGS_SOURCES,
  VALIDATION_LIMITS,
} from '../constants/defaults';
import type {
  SavingsEntry,
  SavingsEntryInput,
  SavingsSettings,
  SavingsSettingsInput,
} from '../types/savings';
import { db, handleFirestoreError, OperationType } from './firebase';

const PLAN_DOC_ID = 'plan';

function settingsDocRef(uid: string) {
  return doc(db, 'users', uid, 'settings', PLAN_DOC_ID);
}

function entriesColRef(uid: string) {
  return collection(db, 'users', uid, 'entries');
}

function generateSafeEntryId(): string {
  const ts = Date.now().toString(36);
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `ent_${ts}_${rand}`;
}

export function sanitizeSettingsInput(
  input: SavingsSettingsInput,
): SavingsSettingsInput {
  const targetAmount = Number(input.targetAmount);
  const monthlySalaryTarget = Number(input.monthlySalaryTarget);
  const expectedBonus = Number(input.expectedBonus);
  const monthlyAffiliateTarget = Number(input.monthlyAffiliateTarget);
  const weeklyAffiliateTarget = Number(input.weeklyAffiliateTarget);

  if (!Number.isFinite(targetAmount) || targetAmount <= 0 || targetAmount > VALIDATION_LIMITS.MAX_TARGET_AMOUNT) {
    throw new Error('Sasaran jumlah mestilah antara RM1 hingga RM10,000,000.');
  }
  if (!VALIDATION_LIMITS.DATE_PATTERN.test(input.startDate)) {
    throw new Error('Format tarikh mula tidak sah.');
  }
  if (!VALIDATION_LIMITS.DATE_PATTERN.test(input.endDate)) {
    throw new Error('Format tarikh sasaran tidak sah.');
  }
  if (input.endDate < input.startDate) {
    throw new Error('Tarikh sasaran mestilah selepas atau sama dengan tarikh mula.');
  }
  if (
    !Number.isFinite(monthlySalaryTarget) ||
    monthlySalaryTarget < 0 ||
    monthlySalaryTarget > VALIDATION_LIMITS.MAX_COMPONENT_AMOUNT
  ) {
    throw new Error('Sasaran gaji bulanan tidak sah.');
  }
  if (
    !Number.isFinite(expectedBonus) ||
    expectedBonus < 0 ||
    expectedBonus > VALIDATION_LIMITS.MAX_TARGET_AMOUNT
  ) {
    throw new Error('Bonus dijangka tidak sah.');
  }
  if (
    !Number.isFinite(monthlyAffiliateTarget) ||
    monthlyAffiliateTarget < 0 ||
    monthlyAffiliateTarget > VALIDATION_LIMITS.MAX_COMPONENT_AMOUNT
  ) {
    throw new Error('Sasaran affiliate bulanan tidak sah.');
  }
  if (
    !Number.isFinite(weeklyAffiliateTarget) ||
    weeklyAffiliateTarget < 0 ||
    weeklyAffiliateTarget > VALIDATION_LIMITS.MAX_COMPONENT_AMOUNT
  ) {
    throw new Error('Sasaran affiliate mingguan tidak sah.');
  }

  return {
    targetAmount: Math.round(targetAmount * 100) / 100,
    startDate: input.startDate,
    endDate: input.endDate,
    monthlySalaryTarget: Math.round(monthlySalaryTarget * 100) / 100,
    expectedBonus: Math.round(expectedBonus * 100) / 100,
    monthlyAffiliateTarget: Math.round(monthlyAffiliateTarget * 100) / 100,
    weeklyAffiliateTarget: Math.round(weeklyAffiliateTarget * 100) / 100,
  };
}

export function sanitizeEntryInput(
  input: SavingsEntryInput,
): SavingsEntryInput {
  const amount = Number(input.amount);
  const note = input.note.trim().slice(0, VALIDATION_LIMITS.NOTE_MAX_LENGTH);

  if (input.type !== 'simpanan' && input.type !== 'pengeluaran') {
    throw new Error('Jenis rekod tidak sah.');
  }
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > VALIDATION_LIMITS.MAX_ENTRY_AMOUNT
  ) {
    throw new Error('Jumlah mestilah lebih daripada RM0 dan maksimum RM1,000,000.');
  }
  if (!VALIDATION_LIMITS.DATE_PATTERN.test(input.date)) {
    throw new Error('Sila pilih tarikh yang sah.');
  }
  if (!SAVINGS_SOURCES.includes(input.source)) {
    throw new Error('Sila pilih sumber yang sah.');
  }
  if (input.type === 'pengeluaran' && note.length === 0) {
    throw new Error('Sila nyatakan sebab pengeluaran supaya rekod kekal jujur.');
  }

  return {
    type: input.type,
    amount: Math.round(amount * 100) / 100,
    date: input.date,
    source: input.source,
    note,
  };
}

export function createDefaultSettingsObject(uid: string): SavingsSettings {
  return {
    ownerId: uid,
    ...DEFAULT_SETTINGS,
  };
}

export function subscribeSettings(
  uid: string,
  onData: (settings: SavingsSettings, existsInDb: boolean) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/settings/${PLAN_DOC_ID}`;
  const ref = settingsDocRef(uid);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(createDefaultSettingsObject(uid), false);
        return;
      }
      const data = snapshot.data();
      onData(
        {
          ownerId: String(data.ownerId ?? uid),
          targetAmount: Number(data.targetAmount ?? DEFAULT_SETTINGS.targetAmount),
          startDate: String(data.startDate ?? DEFAULT_SETTINGS.startDate),
          endDate: String(data.endDate ?? DEFAULT_SETTINGS.endDate),
          monthlySalaryTarget: Number(
            data.monthlySalaryTarget ?? DEFAULT_SETTINGS.monthlySalaryTarget,
          ),
          expectedBonus: Number(data.expectedBonus ?? DEFAULT_SETTINGS.expectedBonus),
          monthlyAffiliateTarget: Number(
            data.monthlyAffiliateTarget ?? DEFAULT_SETTINGS.monthlyAffiliateTarget,
          ),
          weeklyAffiliateTarget: Number(
            data.weeklyAffiliateTarget ?? DEFAULT_SETTINGS.weeklyAffiliateTarget,
          ),
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        },
        true,
      );
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function saveSettings(
  uid: string,
  input: SavingsSettingsInput,
  existsInDb: boolean,
): Promise<void> {
  const clean = sanitizeSettingsInput(input);
  const path = `users/${uid}/settings/${PLAN_DOC_ID}`;
  const ref = settingsDocRef(uid);

  try {
    if (existsInDb) {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInDb ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export function subscribeEntries(
  uid: string,
  onData: (entries: SavingsEntry[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/entries`;
  const q = query(
    entriesColRef(uid),
    where('ownerId', '==', uid),
    limit(VALIDATION_LIMITS.QUERY_LIMIT),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavingsEntry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const type = data.type === 'pengeluaran' ? 'pengeluaran' : 'simpanan';
        const source = SAVINGS_SOURCES.includes(data.source)
          ? data.source
          : 'Lain-lain';
        return {
          id: docSnap.id,
          ownerId: String(data.ownerId ?? uid),
          type,
          amount: Number(data.amount ?? 0),
          date: String(data.date ?? DEFAULT_SETTINGS.startDate),
          source,
          note: String(data.note ?? ''),
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });

      // Sort locally (newest date first, then newest createdAt) to avoid requiring a composite index.
      items.sort((a, b) => {
        if (b.date !== a.date) {
          return b.date.localeCompare(a.date);
        }
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });

      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createEntry(
  uid: string,
  input: SavingsEntryInput,
): Promise<string> {
  const clean = sanitizeEntryInput(input);
  const entryId = generateSafeEntryId();
  const path = `users/${uid}/entries/${entryId}`;
  const ref = doc(db, 'users', uid, 'entries', entryId);

  try {
    await setDoc(ref, {
      ownerId: uid,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEntry(
  uid: string,
  entryId: string,
  input: SavingsEntryInput,
): Promise<void> {
  if (!VALIDATION_LIMITS.ID_PATTERN.test(entryId)) {
    throw new Error('ID rekod tidak sah.');
  }
  const clean = sanitizeEntryInput(input);
  const path = `users/${uid}/entries/${entryId}`;
  const ref = doc(db, 'users', uid, 'entries', entryId);

  try {
    await updateDoc(ref, {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEntry(uid: string, entryId: string): Promise<void> {
  if (!VALIDATION_LIMITS.ID_PATTERN.test(entryId)) {
    throw new Error('ID rekod tidak sah.');
  }
  const path = `users/${uid}/entries/${entryId}`;
  const ref = doc(db, 'users', uid, 'entries', entryId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
