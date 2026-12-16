import { useMemo, useState } from 'react'
import { Calendar } from 'lucide-react'
import { QUICK_ACCESS_ITEMS } from '../../data/mockDashboard'
import type {
  HabitItem,
  SectionId,
  WeeklyActivityPoint,
} from '../../types/dashboard'
import type {
  FootballSession,
  WeightEntry,
  WorkoutSession,
} from '../../types/fitness'
import type {
  LearningSubject,
  StudyChartPoint,
  SubjectProgress,
} from '../../types/learning'
import type { JournalEntry } from '../../types/journal'
import { formatDateKeyLong, formatDateKeyShort } from '../../utils/date'
import { DailyProgressCard } from './DailyProgressCard'
import { LearningSummaryCard } from './LearningSummaryCard'
import { QuickAccessGrid } from './QuickAccessGrid'
import { TodayHabitsCard } from './TodayHabitsCard'
import { WeeklyActivityChart } from './WeeklyActivityChart'
import { WeightCard } from './WeightCard'

interface DashboardViewProps {
  habits: HabitItem[]
  completedTodayIds: string[]
  todayKey: string
  latestWeightEntry: WeightEntry | null
  weightDeltaKg: number | null
  targetWeightKg: number | null
  weeklyWorkoutCount: number
  weeklyFootballCount: number
  workoutSessionsDesc: WorkoutSession[]
  footballSessionsDesc: FootballSession[]
  subjects: LearningSubject[]
  hoursToday: number
  hoursThisWeek: number
  weeklyGoalHours: number
  subjectProgress: SubjectProgress[]
  weeklyLearningChart: StudyChartPoint[]
  totalJournalEntries: number
  latestJournalEntry: JournalEntry | null
  onToggleHabit: (id: string) => void
  onNavigate: (section: SectionId) => void
}

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function DashboardView({
  habits,
  completedTodayIds,
  todayKey,
  latestWeightEntry,
  weightDeltaKg,
  targetWeightKg,
  weeklyWorkoutCount,
  weeklyFootballCount,
  workoutSessionsDesc,
  footballSessionsDesc,
  subjects,
  hoursToday,
  hoursThisWeek,
  weeklyGoalHours,
  subjectProgress,
  weeklyLearningChart,
  totalJournalEntries,
  latestJournalEntry,
  onToggleHabit,
  onNavigate,
}: DashboardViewProps) {
  const [greeting] = useState(() => getGreeting(new Date().getHours()))
  const formattedDate = formatDateKeyLong(todayKey)
  const completedCount = completedTodayIds.length

  const weeklyActivityData = useMemo<WeeklyActivityPoint[]>(() => {
    return weeklyLearningChart.map((dayPoint) => {
      const footballMinutes = footballSessionsDesc
        .filter((s) => s.date === dayPoint.date)
        .reduce((sum, s) => sum + s.durationMinutes, 0)
      const dayWorkouts = workoutSessionsDesc.filter(
        (w) => w.date === dayPoint.date,
      )

      const highlights: string[] = []
      if (dayPoint.minutes > 0) {
        highlights.push(dayPoint.topicsSummary)
      }
      if (dayWorkouts.length > 0) {
        highlights.push(
          dayWorkouts.map((w) => w.workoutType).join(', '),
        )
      }
      if (footballMinutes > 0) {
        highlights.push('Football')
      }

      return {
        date: dayPoint.date,
        day: dayPoint.label,
        learningHours: dayPoint.hours,
        fitnessHours: Math.round((footballMinutes / 60) * 10) / 10,
        workoutCount: dayWorkouts.length,
        focusHighlight:
          highlights.length > 0 ? highlights.join(' · ') : 'No sessions logged',
      }
    })
  }, [footballSessionsDesc, weeklyLearningChart, workoutSessionsDesc])

  const quickAccessItems = useMemo(() => {
    const totalWeeklyFitness = weeklyWorkoutCount + weeklyFootballCount
    const fitnessMetric = latestWeightEntry
      ? `${latestWeightEntry.weightKg.toFixed(1)} kg · ${totalWeeklyFitness} ${totalWeeklyFitness === 1 ? 'session' : 'sessions'} (7d)`
      : `${totalWeeklyFitness} ${totalWeeklyFitness === 1 ? 'session' : 'sessions'} (7d)`

    const learningSubtitle =
      subjects.length > 0
        ? subjects
            .slice(0, 3)
            .map((s) => s.name)
            .join(', ')
        : 'Add subjects to track'

    return QUICK_ACCESS_ITEMS.map((item) => {
      if (item.id === 'habits') {
        return {
          ...item,
          metric: `${completedCount}/${habits.length} done today`,
        }
      }
      if (item.id === 'learning') {
        return {
          ...item,
          subtitle: learningSubtitle,
          metric: `${hoursThisWeek.toFixed(1)} hrs (7d)`,
        }
      }
      if (item.id === 'fitness') {
        return {
          ...item,
          metric: fitnessMetric,
        }
      }
      if (item.id === 'journal') {
        return {
          ...item,
          metric: latestJournalEntry
            ? `Last: ${formatDateKeyShort(latestJournalEntry.date)} · ${totalJournalEntries} total`
            : 'No entries yet',
        }
      }
      if (item.id === 'analytics') {
        return {
          ...item,
          metric: `${completedCount}/${habits.length} habits · ${hoursThisWeek.toFixed(1)}h (7d)`,
        }
      }
      return item
    })
  }, [
    completedCount,
    habits.length,
    hoursThisWeek,
    latestJournalEntry,
    latestWeightEntry,
    subjects,
    totalJournalEntries,
    weeklyFootballCount,
    weeklyWorkoutCount,
  ])

  return (
    <div className="space-y-6">
      {/* Welcome & Date Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Daily Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            {greeting}, ready to level up
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track today&apos;s habits, study progress, and physical training
            consistency.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/[0.07] bg-[#11131C] px-3.5 py-2 text-xs font-medium text-zinc-300">
          <Calendar className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
          <span className="tabular-nums">{formattedDate}</span>
        </div>
      </div>

      {/* Top Row: KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <DailyProgressCard
          completedCount={completedCount}
          totalCount={habits.length}
        />
        <LearningSummaryCard
          hoursToday={hoursToday}
          hoursThisWeek={hoursThisWeek}
          weeklyGoalHours={weeklyGoalHours}
          subjectProgress={subjectProgress}
          onManageLearning={() => onNavigate('learning')}
        />
        <div className="md:col-span-2 xl:col-span-1">
          <WeightCard
            latestEntry={latestWeightEntry}
            weightDeltaKg={weightDeltaKg}
            targetWeightKg={targetWeightKg}
            weeklyWorkoutCount={weeklyWorkoutCount}
            weeklyFootballCount={weeklyFootballCount}
            onManageFitness={() => onNavigate('fitness')}
          />
        </div>
      </div>

      {/* Middle Row: Today's Habits + Weekly Activity Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <TodayHabitsCard
            habits={habits}
            completedIds={completedTodayIds}
            onToggleHabit={onToggleHabit}
            onManageHabits={() => onNavigate('habits')}
          />
        </div>
        <div className="lg:col-span-7">
          <WeeklyActivityChart data={weeklyActivityData} />
        </div>
      </div>

      {/* Bottom Row: Quick Access Cards */}
      <QuickAccessGrid items={quickAccessItems} onNavigate={onNavigate} />
    </div>
  )
}
