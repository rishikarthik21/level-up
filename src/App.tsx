import { useState } from 'react'
import { AlertCircle, Loader2, RefreshCw, Sparkles, X } from 'lucide-react'
import type { AuthUser } from './api/types'
import { AnalyticsView } from './components/analytics/AnalyticsView'
import { AuthView } from './components/auth/AuthView'
import { DashboardView } from './components/dashboard/DashboardView'
import { FitnessView } from './components/fitness/FitnessView'
import { HabitsView } from './components/habits/HabitsView'
import { JournalView } from './components/journal/JournalView'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { LearningView } from './components/learning/LearningView'
import { LocalImportBanner } from './components/migration/LocalImportBanner'
import { useAuth } from './hooks/useAuth'
import { useFitnessTracker } from './hooks/useFitnessTracker'
import { useHabitTracker } from './hooks/useHabitTracker'
import { useJournalTracker } from './hooks/useJournalTracker'
import { useLearningTracker } from './hooks/useLearningTracker'
import type { SectionId } from './types/dashboard'
import {
  clearMigratedLocalTrackerData,
  loadMigrationCheckpoint,
  readExistingLocalData,
  runLocalDataMigration,
  summarizeLocalData,
  type LocalDataSummary,
} from './utils/localMigration'

interface AuthenticatedWorkspaceProps {
  user: AuthUser
  isLoggingOut: boolean
  onLogout: () => Promise<void>
}

function AuthenticatedWorkspace({
  user,
  isLoggingOut,
  onLogout,
}: AuthenticatedWorkspaceProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [localSummary, setLocalSummary] = useState<LocalDataSummary | null>(() => {
    const checkpoint = loadMigrationCheckpoint(user.id)
    if (checkpoint.completed) return null
    const summary = summarizeLocalData(readExistingLocalData())
    return summary.totalItems > 0 ? summary : null
  })
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [isImportingLocal, setIsImportingLocal] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [importSuccessCount, setImportSuccessCount] = useState<number | null>(
    null,
  )

  const {
    habits,
    history: habitHistory,
    todayKey,
    isLoading: habitsLoading,
    error: habitsError,
    clearError: clearHabitsError,
    refresh: refreshHabits,
    completedTodayIds,
    completedTodayCount,
    getCompletedIdsForDate,
    toggleHabitCompletion,
    addHabit,
    updateHabit,
    deleteHabit,
  } = useHabitTracker()

  const {
    weightEntriesAsc,
    weightEntriesDesc,
    latestWeightEntry,
    weightDeltaKg,
    targetWeightKg,
    workoutSessionsDesc,
    weeklyWorkoutCount,
    footballSessionsDesc,
    weeklyFootballCount,
    weeklyFootballMinutes,
    isLoading: fitnessLoading,
    error: fitnessError,
    clearError: clearFitnessError,
    refresh: refreshFitness,
    addWeightEntry,
    updateWeightEntry,
    deleteWeightEntry,
    updateTargetWeight,
    addWorkoutSession,
    updateWorkoutSession,
    deleteWorkoutSession,
    addFootballSession,
    updateFootballSession,
    deleteFootballSession,
  } = useFitnessTracker(todayKey)

  const {
    subjects,
    subjectMap,
    sessionsDesc,
    sessionsAsc,
    hoursToday,
    hoursThisWeek,
    hoursThisMonth,
    weeklyGoalHours,
    subjectProgress,
    weeklyChartData,
    monthlyChartData,
    isLoading: learningLoading,
    error: learningError,
    clearError: clearLearningError,
    refresh: refreshLearning,
    addSubject,
    updateSubject,
    deleteSubject,
    addSession,
    updateSession,
    deleteSession,
  } = useLearningTracker(todayKey)

  const {
    entriesDesc: journalEntriesDesc,
    totalEntries: totalJournalEntries,
    latestEntry: latestJournalEntry,
    entryCountByDate: journalEntryCountByDate,
    allTags: journalTags,
    entriesThisWeekCount: journalEntriesThisWeekCount,
    isLoading: journalLoading,
    error: journalError,
    clearError: clearJournalError,
    refresh: refreshJournal,
    addEntry: addJournalEntry,
    updateEntry: updateJournalEntry,
    deleteEntry: deleteJournalEntry,
  } = useJournalTracker(todayKey)

  const isSyncing =
    habitsLoading || fitnessLoading || learningLoading || journalLoading

  const trackerErrors = Array.from(
    new Set(
      [habitsError, fitnessError, learningError, journalError].filter(
        (msg): msg is string => Boolean(msg),
      ),
    ),
  )

  const handleDismissErrors = () => {
    clearHabitsError()
    clearFitnessError()
    clearLearningError()
    clearJournalError()
  }

  const handleRetrySync = async () => {
    handleDismissErrors()
    await Promise.all([
      refreshHabits(),
      refreshFitness(),
      refreshLearning(),
      refreshJournal(),
    ])
  }

  const handleImportLocalData = async () => {
    if (isImportingLocal) return
    setIsImportingLocal(true)
    setImportError(null)
    try {
      const result = await runLocalDataMigration(user.id)
      await Promise.all([
        refreshHabits(),
        refreshFitness(),
        refreshLearning(),
        refreshJournal(),
      ])

      if (result.success) {
        setImportSuccessCount(result.importedCount)
      } else {
        setImportError(
          result.errorMessage ??
            'Could not finish importing local data. Retry safely without creating duplicates.',
        )
      }
    } finally {
      setIsImportingLocal(false)
    }
  }

  const handleClearLocalBackup = () => {
    clearMigratedLocalTrackerData()
    setImportSuccessCount(null)
    setLocalSummary(null)
    setBannerDismissed(true)
  }

  const renderMainContent = () => {
    if (activeSection === 'dashboard') {
      return (
        <DashboardView
          habits={habits}
          completedTodayIds={completedTodayIds}
          todayKey={todayKey}
          latestWeightEntry={latestWeightEntry}
          weightDeltaKg={weightDeltaKg}
          targetWeightKg={targetWeightKg}
          weeklyWorkoutCount={weeklyWorkoutCount}
          weeklyFootballCount={weeklyFootballCount}
          workoutSessionsDesc={workoutSessionsDesc}
          footballSessionsDesc={footballSessionsDesc}
          subjects={subjects}
          hoursToday={hoursToday}
          hoursThisWeek={hoursThisWeek}
          weeklyGoalHours={weeklyGoalHours}
          subjectProgress={subjectProgress}
          weeklyLearningChart={weeklyChartData}
          totalJournalEntries={totalJournalEntries}
          latestJournalEntry={latestJournalEntry}
          onToggleHabit={(habitId) => {
            void toggleHabitCompletion(habitId, todayKey)
          }}
          onNavigate={setActiveSection}
        />
      )
    }

    if (activeSection === 'habits') {
      return (
        <HabitsView
          habits={habits}
          todayKey={todayKey}
          getCompletedIdsForDate={getCompletedIdsForDate}
          onToggleHabit={toggleHabitCompletion}
          onAddHabit={addHabit}
          onUpdateHabit={updateHabit}
          onDeleteHabit={deleteHabit}
          onBackToDashboard={() => setActiveSection('dashboard')}
        />
      )
    }

    if (activeSection === 'fitness') {
      return (
        <FitnessView
          todayKey={todayKey}
          weightEntriesAsc={weightEntriesAsc}
          weightEntriesDesc={weightEntriesDesc}
          latestWeightEntry={latestWeightEntry}
          weightDeltaKg={weightDeltaKg}
          targetWeightKg={targetWeightKg}
          workoutSessionsDesc={workoutSessionsDesc}
          weeklyWorkoutCount={weeklyWorkoutCount}
          footballSessionsDesc={footballSessionsDesc}
          weeklyFootballCount={weeklyFootballCount}
          weeklyFootballMinutes={weeklyFootballMinutes}
          onAddWeightEntry={addWeightEntry}
          onUpdateWeightEntry={updateWeightEntry}
          onDeleteWeightEntry={deleteWeightEntry}
          onUpdateTargetWeight={updateTargetWeight}
          onAddWorkoutSession={addWorkoutSession}
          onUpdateWorkoutSession={updateWorkoutSession}
          onDeleteWorkoutSession={deleteWorkoutSession}
          onAddFootballSession={addFootballSession}
          onUpdateFootballSession={updateFootballSession}
          onDeleteFootballSession={deleteFootballSession}
          onBackToDashboard={() => setActiveSection('dashboard')}
        />
      )
    }

    if (activeSection === 'learning') {
      return (
        <LearningView
          todayKey={todayKey}
          subjects={subjects}
          subjectMap={subjectMap}
          sessionsDesc={sessionsDesc}
          sessionsAsc={sessionsAsc}
          hoursToday={hoursToday}
          hoursThisWeek={hoursThisWeek}
          hoursThisMonth={hoursThisMonth}
          weeklyGoalHours={weeklyGoalHours}
          subjectProgress={subjectProgress}
          weeklyChartData={weeklyChartData}
          monthlyChartData={monthlyChartData}
          onAddSubject={addSubject}
          onUpdateSubject={updateSubject}
          onDeleteSubject={deleteSubject}
          onAddSession={addSession}
          onUpdateSession={updateSession}
          onDeleteSession={deleteSession}
          onBackToDashboard={() => setActiveSection('dashboard')}
        />
      )
    }

    if (activeSection === 'journal') {
      return (
        <JournalView
          todayKey={todayKey}
          entriesDesc={journalEntriesDesc}
          entryCountByDate={journalEntryCountByDate}
          allTags={journalTags}
          entriesThisWeekCount={journalEntriesThisWeekCount}
          onAddEntry={addJournalEntry}
          onUpdateEntry={updateJournalEntry}
          onDeleteEntry={deleteJournalEntry}
          onBackToDashboard={() => setActiveSection('dashboard')}
        />
      )
    }

    return (
      <AnalyticsView
        todayKey={todayKey}
        habits={habits}
        habitHistory={habitHistory}
        weightEntriesAsc={weightEntriesAsc}
        targetWeightKg={targetWeightKg}
        workoutSessions={workoutSessionsDesc}
        footballSessions={footballSessionsDesc}
        subjects={subjects}
        studySessions={sessionsDesc}
        journalEntries={journalEntriesDesc}
        onBackToDashboard={() => setActiveSection('dashboard')}
      />
    )
  }

  return (
    <div className="flex min-h-dvh bg-[#090A0F] text-zinc-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        completedCount={completedTodayCount}
        totalCount={habits.length}
        username={user.username}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          mobileOpen={mobileNavOpen}
          onOpenMobile={() => setMobileNavOpen(true)}
          completedCount={completedTodayCount}
          totalCount={habits.length}
          username={user.username}
          isLoggingOut={isLoggingOut}
          onLogout={() => void onLogout()}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1320px]">
            {isSyncing && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Syncing workspace data...</span>
              </div>
            )}

            {trackerErrors.length > 0 && (
              <div
                role="alert"
                className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.08] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    {trackerErrors.map((err) => (
                      <p key={err} className="text-xs text-rose-100">
                        {err}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRetrySync()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-rose-300/25 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={handleDismissErrors}
                    aria-label="Dismiss sync error"
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-rose-200/75 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {!bannerDismissed && localSummary !== null && (
              <LocalImportBanner
                summary={localSummary}
                isImporting={isImportingLocal}
                importError={importError}
                importSuccessCount={importSuccessCount}
                onImport={() => void handleImportLocalData()}
                onDismiss={() => setBannerDismissed(true)}
                onClearLocalBackup={handleClearLocalBackup}
              />
            )}

            {renderMainContent()}
          </div>
        </main>
      </div>
    </div>
  )
}

export function App() {
  const {
    user,
    isVerifying,
    isSubmitting,
    isLoggingOut,
    authError,
    fieldErrors,
    login,
    register,
    logout,
    clearErrors,
  } = useAuth()

  if (isVerifying) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#090A0F] px-4 text-zinc-100">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_0_28px_-4px_rgba(129,140,248,0.65)]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-zinc-300">
          <Loader2
            className="h-4 w-4 animate-spin text-indigo-300"
            aria-hidden="true"
          />
          <span>Verifying session...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <AuthView
        isSubmitting={isSubmitting}
        authError={authError}
        fieldErrors={fieldErrors}
        onLogin={login}
        onRegister={register}
        onClearErrors={clearErrors}
      />
    )
  }

  return (
    <AuthenticatedWorkspace
      key={user.id}
      user={user}
      isLoggingOut={isLoggingOut}
      onLogout={logout}
    />
  )
}

export default App
