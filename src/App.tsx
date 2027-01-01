import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  NotebookPen,
} from 'lucide-react';
import { DashboardScreen } from './components/DashboardScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { ProgressScreen } from './components/ProgressScreen';
import { RecordsScreen } from './components/RecordsScreen';
import { SettingsDrawer } from './components/SettingsDrawer';
import { APP_NAME, DEFAULT_SETTINGS } from './constants/defaults';
import {
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './services/authService';
import {
  createEntry,
  deleteEntry,
  saveSettings,
  subscribeEntries,
  subscribeSettings,
  updateEntry,
} from './services/firestoreService';
import type {
  AppScreen,
  SavingsEntry,
  SavingsEntryInput,
  SavingsSettings,
  SavingsSettingsInput,
} from './types/savings';
import {
  computeDashboardMetrics,
  computeMonthlyBreakdown,
} from './utils/calculations';

const NAV_ITEMS: Array<{
  id: AppScreen;
  label: string;
  shortLabel: string;
  Icon: typeof LayoutDashboard;
}> = [
  {
    id: 'papan-utama',
    label: 'Papan Utama',
    shortLabel: 'Utama',
    Icon: LayoutDashboard,
  },
  {
    id: 'rekod',
    label: 'Rekod Simpanan',
    shortLabel: 'Rekod',
    Icon: NotebookPen,
  },
  {
    id: 'kemajuan',
    label: 'Kemajuan Bulanan',
    shortLabel: 'Kemajuan',
    Icon: BarChart3,
  },
];

function SimpananKahwinApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeScreen, setActiveScreen] = useState<AppScreen>('papan-utama');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [settings, setSettings] = useState<SavingsSettings | null>(null);
  const [settingsExistsInDb, setSettingsExistsInDb] = useState(false);
  const [entries, setEntries] = useState<SavingsEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [runtimeError, setRuntimeError] = useState<Error | null>(null);

  // Throw structured Firestore errors to ErrorBoundary cleanly
  if (runtimeError) {
    throw runtimeError;
  }

  useEffect(() => {
    const unsubscribe = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSettings(null);
        setSettingsExistsInDb(false);
        setEntries([]);
        setDataLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) return;
    setDataLoading(true);
    let settingsLoaded = false;
    let entriesLoaded = false;

    const markLoaded = () => {
      if (settingsLoaded && entriesLoaded) {
        setDataLoading(false);
      }
    };

    const unsubSettings = subscribeSettings(
      uid,
      (nextSettings, exists) => {
        setSettings(nextSettings);
        setSettingsExistsInDb(exists);
        settingsLoaded = true;
        markLoaded();
      },
      (err) => {
        setRuntimeError(err);
      },
    );

    const unsubEntries = subscribeEntries(
      uid,
      (nextEntries) => {
        setEntries(nextEntries);
        entriesLoaded = true;
        markLoaded();
      },
      (err) => {
        setRuntimeError(err);
      },
    );

    return () => {
      unsubSettings();
      unsubEntries();
    };
  }, [authReady, uid]);

  const effectiveSettings: SavingsSettings = useMemo(() => {
    if (settings) return settings;
    return {
      ownerId: uid ?? '',
      ...DEFAULT_SETTINGS,
    };
  }, [settings, uid]);

  const metrics = useMemo(
    () => computeDashboardMetrics(effectiveSettings, entries),
    [effectiveSettings, entries],
  );

  const monthlyRows = useMemo(
    () => computeMonthlyBreakdown(effectiveSettings, entries),
    [effectiveSettings, entries],
  );

  const handleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Log masuk gagal. Sila cuba semula.',
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setActiveScreen('papan-utama');
    setSettingsOpen(false);
  };

  const handleSaveSettings = async (input: SavingsSettingsInput) => {
    if (!uid) return;
    await saveSettings(uid, input, settingsExistsInDb);
  };

  const handleCreateEntry = async (input: SavingsEntryInput) => {
    if (!uid) return;
    await createEntry(uid, input);
  };

  const handleUpdateEntry = async (entryId: string, input: SavingsEntryInput) => {
    if (!uid) return;
    await updateEntry(uid, entryId, input);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!uid) return;
    await deleteEntry(uid, entryId);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF6EF] flex items-center justify-center p-6">
        <p className="font-display text-lg text-[#665B4D]">
          Memuatkan {APP_NAME}...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        onSignIn={handleSignIn}
        errorMessage={authError}
        isSigningIn={isSigningIn}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EF] text-[#231C14] flex flex-col">
      {/* Top Bar: strict 3-zone contract on desktop, compact <= 48px on mobile */}
      <header className="sticky top-0 z-30 bg-[#FAF6EF]/92 backdrop-blur-md border-b border-[#E6DCCB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-12 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveScreen('papan-utama')}
            className="font-display text-base sm:text-xl font-semibold tracking-tight text-[#231C14] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {APP_NAME}
          </button>

          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Navigasi utama"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  className={`py-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#A17421] text-[#231C14]'
                      : 'border-transparent text-[#665B4D] hover:text-[#231C14]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Log keluar"
            className="inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium text-[#665B4D] hover:text-[#231C14] hover:bg-[#EFE7DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:py-9">
        {dataLoading ? (
          <div className="py-16 text-center">
            <p className="font-display text-lg text-[#665B4D]">
              Menyegerakkan rekod simpanan anda...
            </p>
          </div>
        ) : activeScreen === 'papan-utama' ? (
          <DashboardScreen
            settings={effectiveSettings}
            metrics={metrics}
            entryCount={entries.length}
            onOpenSettings={() => setSettingsOpen(true)}
            onNavigateToRecords={() => setActiveScreen('rekod')}
          />
        ) : activeScreen === 'rekod' ? (
          <RecordsScreen
            settings={effectiveSettings}
            entries={entries}
            onCreate={handleCreateEntry}
            onUpdate={handleUpdateEntry}
            onDelete={handleDeleteEntry}
          />
        ) : (
          <ProgressScreen
            settings={effectiveSettings}
            entries={entries}
            monthlyRows={monthlyRows}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (3 screens only, h-14 = 56px) */}
      <nav
        aria-label="Navigasi mudah alih"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E6DCCB] pb-safe"
      >
        <div className="grid grid-cols-3 h-14 items-center">
          {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
            const active = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveScreen(id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#7C5613]' : 'text-[#665B4D]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings Drawer inside Papan Utama */}
      <SettingsDrawer
        isOpen={settingsOpen}
        settings={effectiveSettings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SimpananKahwinApp />
    </ErrorBoundary>
  );
}
