import { useMemo, useState } from 'react'
import { ArrowLeft, CalendarRange } from 'lucide-react'
import type { AnalyticsRange } from '../../types/analytics'
import type { HabitHistory, HabitItem } from '../../types/dashboard'
import type {
  FootballSession,
  WeightEntry,
  WorkoutSession,
} from '../../types/fitness'
import type { JournalEntry } from '../../types/journal'
import type { LearningSubject, StudySession } from '../../types/learning'
import {
  ANALYTICS_RANGE_OPTIONS,
  computeFitnessAnalytics,
  computeHabitAnalytics,
  computeJournalAnalytics,
  computeLearningAnalytics,
  computeOverviewAnalytics,
  getRangeBounds,
} from '../../utils/analytics'
import { formatDateKeyShort } from '../../utils/date'
import { AnalyticsOverviewSection } from './AnalyticsOverviewSection'
import { FitnessAnalyticsSection } from './FitnessAnalyticsSection'
import { HabitAnalyticsSection } from './HabitAnalyticsSection'
import { JournalAnalyticsSection } from './JournalAnalyticsSection'
import { LearningAnalyticsOverviewSection } from './LearningAnalyticsOverviewSection'

type AnalyticsTab = 'overview' | 'habits' | 'fitness' | 'learning' | 'journal'

interface AnalyticsViewProps {
  todayKey: string
  habits: HabitItem[]
  habitHistory: HabitHistory
  weightEntriesAsc: WeightEntry[]
  targetWeightKg: number | null
  workoutSessions: WorkoutSession[]
  footballSessions: FootballSession[]
  subjects: LearningSubject[]
  studySessions: StudySession[]
  journalEntries: JournalEntry[]
  onBackToDashboard: () => void
}

const ANALYTICS_TABS: Array<{ id: AnalyticsTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'habits', label: 'Habits' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'learning', label: 'Learning' },
  { id: 'journal', label: 'Journal' },
]

export function AnalyticsView({
  todayKey,
  habits,
  habitHistory,
  weightEntriesAsc,
  targetWeightKg,
  workoutSessions,
  footballSessions,
  subjects,
  studySessions,
  journalEntries,
  onBackToDashboard,
}: AnalyticsViewProps) {
  const [selectedRange, setSelectedRange] = useState<AnalyticsRange>('30d')
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('overview')

  const bounds = useMemo(
    () =>
      getRangeBounds(
        selectedRange,
        todayKey,
        habitHistory,
        weightEntriesAsc,
        workoutSessions,
        footballSessions,
        studySessions,
        journalEntries,
      ),
    [
      footballSessions,
      habitHistory,
      journalEntries,
      selectedRange,
      studySessions,
      todayKey,
      weightEntriesAsc,
      workoutSessions,
    ],
  )

  const overview = useMemo(
    () =>
      computeOverviewAnalytics(
        bounds,
        todayKey,
        habits,
        habitHistory,
        weightEntriesAsc,
        workoutSessions,
        footballSessions,
        studySessions,
        journalEntries,
      ),
    [
      bounds,
      footballSessions,
      habitHistory,
      habits,
      journalEntries,
      studySessions,
      todayKey,
      weightEntriesAsc,
      workoutSessions,
    ],
  )

  const habitAnalytics = useMemo(
    () => computeHabitAnalytics(bounds, todayKey, habits, habitHistory),
    [bounds, habitHistory, habits, todayKey],
  )

  const fitnessAnalytics = useMemo(
    () =>
      computeFitnessAnalytics(
        bounds,
        weightEntriesAsc,
        targetWeightKg,
        workoutSessions,
        footballSessions,
      ),
    [
      bounds,
      footballSessions,
      targetWeightKg,
      weightEntriesAsc,
      workoutSessions,
    ],
  )

  const learningAnalytics = useMemo(
    () =>
      computeLearningAnalytics(bounds, todayKey, subjects, studySessions),
    [bounds, studySessions, subjects, todayKey],
  )

  const journalAnalytics = useMemo(
    () => computeJournalAnalytics(bounds, todayKey, journalEntries),
    [bounds, journalEntries, todayKey],
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Insights &amp; Trends
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Unified metrics across Habits, Fitness, Learning, and Journal based
            on your recorded data.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11131C] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.16] hover:bg-[#161926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </button>
      </div>

      {/* Controls Bar: Section Tabs + Global Date Range */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div
          role="tablist"
          aria-label="Analytics sections"
          className="inline-flex w-full flex-wrap gap-1.5 rounded-2xl border border-white/[0.07] bg-[#0D0F16] p-1.5 sm:w-fit"
        >
          {ANALYTICS_TABS.map((tab) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'min-h-[38px] flex-1 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors sm:flex-initial',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                  isSelected
                    ? 'border border-indigo-400/30 bg-indigo-500/20 text-indigo-200'
                    : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
                ].join(' ')}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
            <CalendarRange
              className="h-3.5 w-3.5 text-indigo-300"
              aria-hidden="true"
            />
            <span className="hidden sm:inline tabular-nums">
              {formatDateKeyShort(bounds.startKey)} –{' '}
              {formatDateKeyShort(bounds.endKey)}
            </span>
          </div>

          <div
            role="group"
            aria-label="Date range filter"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-[#0D0F16] p-1"
          >
            {ANALYTICS_RANGE_OPTIONS.map((option) => {
              const active = selectedRange === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedRange(option.id)}
                  className={[
                    'min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                    active
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Active Section */}
      {activeTab === 'overview' && (
        <AnalyticsOverviewSection bounds={bounds} overview={overview} />
      )}

      {activeTab === 'habits' && (
        <HabitAnalyticsSection data={habitAnalytics} />
      )}

      {activeTab === 'fitness' && (
        <FitnessAnalyticsSection data={fitnessAnalytics} />
      )}

      {activeTab === 'learning' && (
        <LearningAnalyticsOverviewSection
          data={learningAnalytics}
          rangeLabel={bounds.label}
        />
      )}

      {activeTab === 'journal' && (
        <JournalAnalyticsSection
          data={journalAnalytics}
          rangeLabel={bounds.label}
        />
      )}
    </div>
  )
}
