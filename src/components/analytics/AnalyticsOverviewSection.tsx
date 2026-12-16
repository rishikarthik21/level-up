import {
  BookOpen,
  CheckSquare,
  Dumbbell,
  NotebookPen,
  Scale,
} from 'lucide-react'
import type {
  OverviewAnalytics,
  PeriodSummary,
  RangeBounds,
} from '../../types/analytics'
import { formatDateKeyShort, formatDurationMinutes } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'

interface AnalyticsOverviewSectionProps {
  bounds: RangeBounds
  overview: OverviewAnalytics
}

function PeriodSummaryCard({ summary }: { summary: PeriodSummary }) {
  return (
    <Card>
      <CardHeader
        title={`${summary.label} Summary`}
        subtitle="Recorded activity metrics"
      />

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.06] bg-[#0D0F16] p-3">
          <dt className="text-[11px] text-zinc-400">Habit Rate</dt>
          <dd className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
            {summary.habitCompletionRate !== null
              ? `${summary.habitCompletionRate}%`
              : '—'}
          </dd>
          <dd className="mt-0.5 text-[10px] text-zinc-500 tabular-nums">
            {summary.habitPossibleCount > 0
              ? `${summary.habitCompletedCount}/${summary.habitPossibleCount}`
              : 'No history'}
          </dd>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-[#0D0F16] p-3">
          <dt className="text-[11px] text-zinc-400">Study Hours</dt>
          <dd className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
            {summary.studyHours.toFixed(1)}h
          </dd>
          <dd className="mt-0.5 text-[10px] text-zinc-500">Logged sessions</dd>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-[#0D0F16] p-3">
          <dt className="text-[11px] text-zinc-400">Training</dt>
          <dd className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
            {summary.workoutCount + summary.footballCount}
          </dd>
          <dd className="mt-0.5 text-[10px] text-zinc-500 tabular-nums">
            {summary.workoutCount}W · {summary.footballCount}F (
            {summary.footballMinutes}m)
          </dd>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-[#0D0F16] p-3">
          <dt className="text-[11px] text-zinc-400">Journal</dt>
          <dd className="mt-1 text-base font-semibold text-zinc-100 tabular-nums">
            {summary.journalCount}
          </dd>
          <dd className="mt-0.5 text-[10px] text-zinc-500">
            {summary.journalCount === 1 ? 'entry' : 'entries'}
          </dd>
        </div>
      </dl>
    </Card>
  )
}

export function AnalyticsOverviewSection({
  bounds,
  overview,
}: AnalyticsOverviewSectionProps) {
  const totalTraining = overview.totalWorkouts + overview.totalFootballSessions

  const renderWeightChange = () => {
    if (!overview.latestWeightEntry) {
      return 'No entries logged'
    }
    if (
      overview.weightChangeInRangeKg !== null &&
      overview.rangeStartWeightEntry
    ) {
      const sign = overview.weightChangeInRangeKg > 0 ? '+' : ''
      return `${sign}${overview.weightChangeInRangeKg.toFixed(1)} kg since ${formatDateKeyShort(overview.rangeStartWeightEntry.date)}`
    }
    return `Logged ${formatDateKeyShort(overview.latestWeightEntry.date)} (need 2+ in range)`
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Habit Rate
            </span>
            <CheckSquare
              className="h-4 w-4 text-indigo-300"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {overview.habitCompletionRate !== null
              ? `${overview.habitCompletionRate}%`
              : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {overview.habitTrackedDays > 0
              ? `${overview.habitCompletedCount}/${overview.habitPossibleCount} across ${overview.habitTrackedDays}d`
              : 'No completions recorded'}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Study Hours
            </span>
            <BookOpen className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {overview.totalStudyHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {overview.totalStudyMinutes > 0
              ? `${formatDurationMinutes(overview.totalStudyMinutes)} in ${bounds.label.toLowerCase()}`
              : 'No sessions in range'}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Workouts &amp; Football
            </span>
            <Dumbbell className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {totalTraining}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {overview.totalWorkouts} workouts · {overview.totalFootballSessions}{' '}
            football ({overview.totalFootballMinutes}m)
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Current Weight
            </span>
            <Scale className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {overview.latestWeightEntry
              ? `${overview.latestWeightEntry.weightKg.toFixed(1)} kg`
              : '—'}
          </p>
          <p className="mt-1 truncate text-[11px] text-zinc-400 tabular-nums">
            {renderWeightChange()}
          </p>
        </Card>

        <Card padding="md" className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Journal Entries
            </span>
            <NotebookPen
              className="h-4 w-4 text-purple-300"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {overview.totalJournalEntries}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            In {bounds.label.toLowerCase()}
          </p>
        </Card>
      </div>

      {/* Weekly & Monthly Progress Summaries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PeriodSummaryCard summary={overview.weeklySummary} />
        <PeriodSummaryCard summary={overview.monthlySummary} />
      </div>
    </div>
  )
}
