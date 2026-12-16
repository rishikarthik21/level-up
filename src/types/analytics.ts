import type { HabitItem } from './dashboard'
import type { WeightEntry } from './fitness'
import type { JournalMood } from './journal'
import type { LearningSubject } from './learning'

export type AnalyticsRange = '7d' | '30d' | '90d' | 'all'

export interface RangeBounds {
  range: AnalyticsRange
  label: string
  startKey: string
  endKey: string
  dayCount: number
}

export interface PeriodSummary {
  label: string
  habitCompletionRate: number | null
  habitCompletedCount: number
  habitPossibleCount: number
  studyHours: number
  workoutCount: number
  footballCount: number
  footballMinutes: number
  journalCount: number
}

export interface OverviewAnalytics {
  habitCompletionRate: number | null
  habitCompletedCount: number
  habitPossibleCount: number
  habitTrackedDays: number
  totalStudyHours: number
  totalStudyMinutes: number
  totalWorkouts: number
  totalFootballSessions: number
  totalFootballMinutes: number
  latestWeightEntry: WeightEntry | null
  rangeStartWeightEntry: WeightEntry | null
  weightChangeInRangeKg: number | null
  totalJournalEntries: number
  weeklySummary: PeriodSummary
  monthlySummary: PeriodSummary
}

export interface HabitConsistencyItem {
  habit: HabitItem
  completedDays: number
  trackedDays: number
  completionRate: number | null
}

export interface HabitHeatmapCell {
  dateKey: string
  completedCount: number
  totalHabits: number
  rate: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface HabitAnalyticsData {
  todayRate: number | null
  weeklyRate: number | null
  rangeRate: number | null
  trackedDaysInRange: number
  currentStreakDays: number
  bestStreakDays: number
  perHabit: HabitConsistencyItem[]
  highestHabit: HabitConsistencyItem | null
  lowestHabit: HabitConsistencyItem | null
  heatmapCells: HabitHeatmapCell[]
}

export interface WeeklyFitnessTrendPoint {
  weekStartKey: string
  label: string
  workouts: number
  footballSessions: number
  footballHours: number
}

export interface DistributionSlice {
  label: string
  count: number
  percentage: number
}

export interface FitnessAnalyticsData {
  weightEntriesInRange: WeightEntry[]
  weightDeltaInRange: number | null
  targetWeightKg: number | null
  workoutCountInRange: number
  footballCountInRange: number
  footballMinutesInRange: number
  weeklyTrends: WeeklyFitnessTrendPoint[]
  workoutTypeDistribution: DistributionSlice[]
  footballTypeDistribution: DistributionSlice[]
}

export interface StudyTrendPoint {
  dateKey: string
  label: string
  hours: number
  minutes: number
}

export interface SubjectShareItem {
  subject: LearningSubject
  hoursInRange: number
  minutesInRange: number
  sharePercent: number
  weeklyHours: number
  weeklyGoalPercent: number
}

export interface LearningAnalyticsData {
  rangeHours: number
  rangeMinutes: number
  weeklyHours: number
  monthlyHours: number
  weeklyGoalHours: number
  weeklyGoalPercent: number
  trendPoints: StudyTrendPoint[]
  subjectDistribution: SubjectShareItem[]
  mostStudiedSubjects: SubjectShareItem[]
}

export interface JournalTrendPoint {
  dateKey: string
  label: string
  entries: number
}

export interface MoodDistributionItem {
  mood: JournalMood | 'Unlabeled'
  count: number
  percentage: number
}

export interface JournalAnalyticsData {
  totalInRange: number
  activeDaysInRange: number
  entriesPerWeekAvg: number
  entriesLast7Days: number
  entriesLast30Days: number
  trendPoints: JournalTrendPoint[]
  moodDistribution: MoodDistributionItem[]
}
