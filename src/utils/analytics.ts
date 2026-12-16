import type {
  AnalyticsRange,
  DistributionSlice,
  FitnessAnalyticsData,
  HabitAnalyticsData,
  HabitConsistencyItem,
  HabitHeatmapCell,
  JournalAnalyticsData,
  LearningAnalyticsData,
  MoodDistributionItem,
  OverviewAnalytics,
  PeriodSummary,
  RangeBounds,
  StudyTrendPoint,
  SubjectShareItem,
  WeeklyFitnessTrendPoint,
} from '../types/analytics'
import type { HabitHistory, HabitItem } from '../types/dashboard'
import type {
  FootballSession,
  WeightEntry,
  WorkoutSession,
} from '../types/fitness'
import type { JournalEntry, JournalMood } from '../types/journal'
import type { LearningSubject, StudySession } from '../types/learning'
import {
  formatMonthDayShort,
  getLocalDateKey,
  parseLocalDateKey,
  shiftDateKey,
} from './date'

export const ANALYTICS_RANGE_OPTIONS: Array<{
  id: AnalyticsRange
  label: string
}> = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
]

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10
}

function diffDaysInclusive(startKey: string, endKey: string): number {
  const start = parseLocalDateKey(startKey).getTime()
  const end = parseLocalDateKey(endKey).getTime()
  const diff = Math.round((end - start) / 86_400_000)
  return Math.max(1, diff + 1)
}

function enumerateDateKeysBetween(startKey: string, endKey: string): string[] {
  if (startKey > endKey) return []
  const keys: string[] = []
  const maxDays = 1825 // Cap at 5 years to prevent runaway loops on bad input.
  let current = startKey

  while (current <= endKey && keys.length < maxDays) {
    keys.push(current)
    current = shiftDateKey(current, 1)
  }

  return keys
}

function getMondayKey(dateKey: string): string {
  const date = parseLocalDateKey(dateKey)
  const offset = (date.getDay() + 6) % 7
  return shiftDateKey(dateKey, -offset)
}

function enumerateWeekKeysBetween(startKey: string, endKey: string): string[] {
  if (startKey > endKey) return []
  const firstMonday = getMondayKey(startKey)
  const lastMonday = getMondayKey(endKey)
  const weeks: string[] = []
  const maxWeeks = 260
  let current = firstMonday

  while (current <= lastMonday && weeks.length < maxWeeks) {
    weeks.push(current)
    current = shiftDateKey(current, 7)
  }

  return weeks
}

function isInNonFutureRange(
  dateKey: string,
  startKey: string,
  endKey: string,
): boolean {
  return dateKey >= startKey && dateKey <= endKey
}

function findEarliestRecordedDate(
  todayKey: string,
  history: HabitHistory,
  weights: WeightEntry[],
  workouts: WorkoutSession[],
  football: FootballSession[],
  studySessions: StudySession[],
  journalEntries: JournalEntry[],
): string {
  const candidates: string[] = []

  for (const [dateKey, ids] of Object.entries(history)) {
    if (dateKey <= todayKey && ids.length > 0) {
      candidates.push(dateKey)
    }
  }
  for (const item of weights) {
    if (item.date <= todayKey) candidates.push(item.date)
  }
  for (const item of workouts) {
    if (item.date <= todayKey) candidates.push(item.date)
  }
  for (const item of football) {
    if (item.date <= todayKey) candidates.push(item.date)
  }
  for (const item of studySessions) {
    if (item.date <= todayKey) candidates.push(item.date)
  }
  for (const item of journalEntries) {
    if (item.date <= todayKey) candidates.push(item.date)
  }

  if (candidates.length === 0) return todayKey
  candidates.sort()
  return candidates[0]
}

export function getRangeBounds(
  range: AnalyticsRange,
  todayKey: string,
  history: HabitHistory,
  weights: WeightEntry[],
  workouts: WorkoutSession[],
  football: FootballSession[],
  studySessions: StudySession[],
  journalEntries: JournalEntry[],
): RangeBounds {
  if (range === '7d') {
    return {
      range,
      label: 'Last 7 days',
      startKey: shiftDateKey(todayKey, -6),
      endKey: todayKey,
      dayCount: 7,
    }
  }
  if (range === '30d') {
    return {
      range,
      label: 'Last 30 days',
      startKey: shiftDateKey(todayKey, -29),
      endKey: todayKey,
      dayCount: 30,
    }
  }
  if (range === '90d') {
    return {
      range,
      label: 'Last 90 days',
      startKey: shiftDateKey(todayKey, -89),
      endKey: todayKey,
      dayCount: 90,
    }
  }

  const earliest = findEarliestRecordedDate(
    todayKey,
    history,
    weights,
    workouts,
    football,
    studySessions,
    journalEntries,
  )

  return {
    range,
    label: 'All time',
    startKey: earliest,
    endKey: todayKey,
    dayCount: diffDaysInclusive(earliest, todayKey),
  }
}

function getFirstHabitDate(
  history: HabitHistory,
  habitIds: Set<string>,
  todayKey: string,
): string | null {
  const validDates = Object.entries(history)
    .filter(
      ([dateKey, ids]) =>
        dateKey <= todayKey && ids.some((id) => habitIds.has(id)),
    )
    .map(([dateKey]) => dateKey)
    .sort()

  return validDates[0] ?? null
}

function computeHabitCompletionSummary(
  habits: HabitItem[],
  history: HabitHistory,
  startKey: string,
  endKey: string,
  todayKey: string,
): {
  rate: number | null
  completedCount: number
  possibleCount: number
  trackedDays: number
} {
  if (habits.length === 0) {
    return { rate: null, completedCount: 0, possibleCount: 0, trackedDays: 0 }
  }

  const habitIdSet = new Set(habits.map((h) => h.id))
  const firstHabitDate = getFirstHabitDate(history, habitIdSet, todayKey)
  if (!firstHabitDate || firstHabitDate > endKey) {
    return { rate: null, completedCount: 0, possibleCount: 0, trackedDays: 0 }
  }

  const effectiveStart =
    firstHabitDate > startKey ? firstHabitDate : startKey
  const dateKeys = enumerateDateKeysBetween(effectiveStart, endKey)
  const trackedDays = dateKeys.length
  if (trackedDays === 0) {
    return { rate: null, completedCount: 0, possibleCount: 0, trackedDays: 0 }
  }

  let completedCount = 0
  for (const dateKey of dateKeys) {
    const ids = history[dateKey] ?? []
    completedCount += ids.filter((id) => habitIdSet.has(id)).length
  }

  const possibleCount = trackedDays * habits.length
  const rate =
    possibleCount > 0 ? Math.round((completedCount / possibleCount) * 100) : null

  return { rate, completedCount, possibleCount, trackedDays }
}

function buildPeriodSummary(
  label: string,
  startKey: string,
  endKey: string,
  todayKey: string,
  habits: HabitItem[],
  history: HabitHistory,
  workouts: WorkoutSession[],
  football: FootballSession[],
  studySessions: StudySession[],
  journalEntries: JournalEntry[],
): PeriodSummary {
  const habitSummary = computeHabitCompletionSummary(
    habits,
    history,
    startKey,
    endKey,
    todayKey,
  )

  const studyMinutes = studySessions
    .filter((s) => isInNonFutureRange(s.date, startKey, endKey))
    .reduce((sum, s) => sum + s.durationMinutes, 0)

  const workoutCount = workouts.filter((w) =>
    isInNonFutureRange(w.date, startKey, endKey),
  ).length

  const footballInRange = football.filter((f) =>
    isInNonFutureRange(f.date, startKey, endKey),
  )

  const journalCount = journalEntries.filter((j) =>
    isInNonFutureRange(j.date, startKey, endKey),
  ).length

  return {
    label,
    habitCompletionRate: habitSummary.rate,
    habitCompletedCount: habitSummary.completedCount,
    habitPossibleCount: habitSummary.possibleCount,
    studyHours: roundOneDecimal(studyMinutes / 60),
    workoutCount,
    footballCount: footballInRange.length,
    footballMinutes: footballInRange.reduce(
      (sum, f) => sum + f.durationMinutes,
      0,
    ),
    journalCount,
  }
}

export function computeOverviewAnalytics(
  bounds: RangeBounds,
  todayKey: string,
  habits: HabitItem[],
  history: HabitHistory,
  weightEntriesAsc: WeightEntry[],
  workouts: WorkoutSession[],
  football: FootballSession[],
  studySessions: StudySession[],
  journalEntries: JournalEntry[],
): OverviewAnalytics {
  const habitSummary = computeHabitCompletionSummary(
    habits,
    history,
    bounds.startKey,
    bounds.endKey,
    todayKey,
  )

  const studyMinutes = studySessions
    .filter((s) => isInNonFutureRange(s.date, bounds.startKey, bounds.endKey))
    .reduce((sum, s) => sum + s.durationMinutes, 0)

  const totalWorkouts = workouts.filter((w) =>
    isInNonFutureRange(w.date, bounds.startKey, bounds.endKey),
  ).length

  const footballInRange = football.filter((f) =>
    isInNonFutureRange(f.date, bounds.startKey, bounds.endKey),
  )

  const nonFutureWeights = weightEntriesAsc.filter((w) => w.date <= todayKey)
  const latestWeightEntry =
    nonFutureWeights[nonFutureWeights.length - 1] ?? null

  const weightsInRange = nonFutureWeights.filter((w) =>
    isInNonFutureRange(w.date, bounds.startKey, bounds.endKey),
  )
  const rangeStartWeightEntry =
    weightsInRange.length >= 2 ? weightsInRange[0] : null
  const rangeEndWeightEntry =
    weightsInRange.length >= 2
      ? weightsInRange[weightsInRange.length - 1]
      : null
  const weightChangeInRangeKg =
    rangeStartWeightEntry && rangeEndWeightEntry
      ? roundOneDecimal(
          rangeEndWeightEntry.weightKg - rangeStartWeightEntry.weightKg,
        )
      : null

  const totalJournalEntries = journalEntries.filter((j) =>
    isInNonFutureRange(j.date, bounds.startKey, bounds.endKey),
  ).length

  const weeklySummary = buildPeriodSummary(
    'Last 7 days',
    shiftDateKey(todayKey, -6),
    todayKey,
    todayKey,
    habits,
    history,
    workouts,
    football,
    studySessions,
    journalEntries,
  )

  const monthlySummary = buildPeriodSummary(
    'Last 30 days',
    shiftDateKey(todayKey, -29),
    todayKey,
    todayKey,
    habits,
    history,
    workouts,
    football,
    studySessions,
    journalEntries,
  )

  return {
    habitCompletionRate: habitSummary.rate,
    habitCompletedCount: habitSummary.completedCount,
    habitPossibleCount: habitSummary.possibleCount,
    habitTrackedDays: habitSummary.trackedDays,
    totalStudyHours: roundOneDecimal(studyMinutes / 60),
    totalStudyMinutes: studyMinutes,
    totalWorkouts,
    totalFootballSessions: footballInRange.length,
    totalFootballMinutes: footballInRange.reduce(
      (sum, f) => sum + f.durationMinutes,
      0,
    ),
    latestWeightEntry,
    rangeStartWeightEntry,
    weightChangeInRangeKg,
    totalJournalEntries,
    weeklySummary,
    monthlySummary,
  }
}

export function computeHabitAnalytics(
  bounds: RangeBounds,
  todayKey: string,
  habits: HabitItem[],
  history: HabitHistory,
): HabitAnalyticsData {
  const habitIdSet = new Set(habits.map((h) => h.id))
  const todaySummary = computeHabitCompletionSummary(
    habits,
    history,
    todayKey,
    todayKey,
    todayKey,
  )
  const weeklySummary = computeHabitCompletionSummary(
    habits,
    history,
    shiftDateKey(todayKey, -6),
    todayKey,
    todayKey,
  )
  const rangeSummary = computeHabitCompletionSummary(
    habits,
    history,
    bounds.startKey,
    bounds.endKey,
    todayKey,
  )

  // Active-day streaks (days with >= 1 valid habit completed, up to todayKey)
  const activeHabitDays = Object.entries(history)
    .filter(
      ([dateKey, ids]) =>
        dateKey <= todayKey && ids.some((id) => habitIdSet.has(id)),
    )
    .map(([dateKey]) => dateKey)
    .sort()

  const activeSet = new Set(activeHabitDays)

  let currentStreakDays = 0
  let streakCursor = activeSet.has(todayKey)
    ? todayKey
    : shiftDateKey(todayKey, -1)

  if (activeSet.has(streakCursor)) {
    while (activeSet.has(streakCursor)) {
      currentStreakDays += 1
      streakCursor = shiftDateKey(streakCursor, -1)
    }
  }

  let bestStreakDays = 0
  let running = 0
  let prevDay: string | null = null
  for (const day of activeHabitDays) {
    if (prevDay && shiftDateKey(prevDay, 1) === day) {
      running += 1
    } else {
      running = 1
    }
    if (running > bestStreakDays) {
      bestStreakDays = running
    }
    prevDay = day
  }

  // Per-habit consistency in range
  const firstHabitDate = getFirstHabitDate(history, habitIdSet, todayKey)
  const effectiveStart =
    firstHabitDate && firstHabitDate > bounds.startKey
      ? firstHabitDate
      : bounds.startKey
  const trackedKeys =
    firstHabitDate && firstHabitDate <= bounds.endKey
      ? enumerateDateKeysBetween(effectiveStart, bounds.endKey)
      : []

  const perHabit: HabitConsistencyItem[] = habits.map((habit) => {
    if (trackedKeys.length === 0) {
      return {
        habit,
        completedDays: 0,
        trackedDays: 0,
        completionRate: null,
      }
    }

    let completedDays = 0
    for (const key of trackedKeys) {
      if ((history[key] ?? []).includes(habit.id)) {
        completedDays += 1
      }
    }

    return {
      habit,
      completedDays,
      trackedDays: trackedKeys.length,
      completionRate: Math.round((completedDays / trackedKeys.length) * 100),
    }
  })

  const rankedHabits = [...perHabit].filter(
    (item) => item.completionRate !== null,
  )
  rankedHabits.sort(
    (a, b) => (b.completionRate ?? 0) - (a.completionRate ?? 0),
  )

  const highestHabit = rankedHabits[0] ?? null
  const lowestHabit =
    rankedHabits.length >= 2 ? rankedHabits[rankedHabits.length - 1] : null

  // Heatmap cells (cap display to at most 90 days ending at bounds.endKey so grid stays readable)
  const heatmapStart =
    bounds.dayCount > 90
      ? shiftDateKey(bounds.endKey, -89)
      : bounds.startKey
  const heatmapKeys = enumerateDateKeysBetween(heatmapStart, bounds.endKey)
  const heatmapCells: HabitHeatmapCell[] = heatmapKeys.map((dateKey) => {
    const completedCount = (history[dateKey] ?? []).filter((id) =>
      habitIdSet.has(id),
    ).length
    const totalHabits = habits.length
    const rate =
      totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0

    let level: HabitHeatmapCell['level'] = 0
    if (completedCount > 0 && rate > 0) {
      if (rate === 100) level = 4
      else if (rate >= 67) level = 3
      else if (rate >= 34) level = 2
      else level = 1
    }

    return {
      dateKey,
      completedCount,
      totalHabits,
      rate,
      level,
    }
  })

  return {
    todayRate: todaySummary.rate,
    weeklyRate: weeklySummary.rate,
    rangeRate: rangeSummary.rate,
    trackedDaysInRange: rangeSummary.trackedDays,
    currentStreakDays,
    bestStreakDays,
    perHabit,
    highestHabit,
    lowestHabit,
    heatmapCells,
  }
}

function buildDistribution(values: string[]): DistributionSlice[] {
  const total = values.length
  if (total === 0) return []

  const counts = new Map<string, number>()
  for (const val of values) {
    const trimmed = val.trim()
    if (!trimmed) continue
    counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1)
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count)
}

export function computeFitnessAnalytics(
  bounds: RangeBounds,
  weightEntriesAsc: WeightEntry[],
  targetWeightKg: number | null,
  workouts: WorkoutSession[],
  football: FootballSession[],
): FitnessAnalyticsData {
  const weightEntriesInRange = weightEntriesAsc.filter((w) =>
    isInNonFutureRange(w.date, bounds.startKey, bounds.endKey),
  )

  const weightDeltaInRange =
    weightEntriesInRange.length >= 2
      ? roundOneDecimal(
          weightEntriesInRange[weightEntriesInRange.length - 1].weightKg -
            weightEntriesInRange[0].weightKg,
        )
      : null

  const workoutsInRange = workouts.filter((w) =>
    isInNonFutureRange(w.date, bounds.startKey, bounds.endKey),
  )
  const footballInRange = football.filter((f) =>
    isInNonFutureRange(f.date, bounds.startKey, bounds.endKey),
  )

  const weekKeys = enumerateWeekKeysBetween(bounds.startKey, bounds.endKey)
  const weeklyTrends: WeeklyFitnessTrendPoint[] = weekKeys.map((weekKey) => {
    const weekEnd = shiftDateKey(weekKey, 6)
    const weekWorkouts = workoutsInRange.filter(
      (w) => w.date >= weekKey && w.date <= weekEnd,
    ).length
    const weekFootball = footballInRange.filter(
      (f) => f.date >= weekKey && f.date <= weekEnd,
    )
    const footballMins = weekFootball.reduce(
      (sum, f) => sum + f.durationMinutes,
      0,
    )

    return {
      weekStartKey: weekKey,
      label: formatMonthDayShort(weekKey),
      workouts: weekWorkouts,
      footballSessions: weekFootball.length,
      footballHours: roundOneDecimal(footballMins / 60),
    }
  })

  return {
    weightEntriesInRange,
    weightDeltaInRange,
    targetWeightKg,
    workoutCountInRange: workoutsInRange.length,
    footballCountInRange: footballInRange.length,
    footballMinutesInRange: footballInRange.reduce(
      (sum, f) => sum + f.durationMinutes,
      0,
    ),
    weeklyTrends,
    workoutTypeDistribution: buildDistribution(
      workoutsInRange.map((w) => w.workoutType),
    ),
    footballTypeDistribution: buildDistribution(
      footballInRange.map((f) => f.sessionType),
    ),
  }
}

export function computeLearningAnalytics(
  bounds: RangeBounds,
  todayKey: string,
  subjects: LearningSubject[],
  sessions: StudySession[],
): LearningAnalyticsData {
  const nonFutureSessions = sessions.filter((s) => s.date <= todayKey)
  const sessionsInRange = nonFutureSessions.filter((s) =>
    isInNonFutureRange(s.date, bounds.startKey, bounds.endKey),
  )

  const rangeMinutes = sessionsInRange.reduce(
    (sum, s) => sum + s.durationMinutes,
    0,
  )

  const weekStart = shiftDateKey(todayKey, -6)
  const monthStart = shiftDateKey(todayKey, -29)

  const weeklySessions = nonFutureSessions.filter((s) =>
    isInNonFutureRange(s.date, weekStart, todayKey),
  )
  const monthlySessions = nonFutureSessions.filter((s) =>
    isInNonFutureRange(s.date, monthStart, todayKey),
  )

  const weeklyMinutes = weeklySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0,
  )
  const monthlyMinutes = monthlySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0,
  )

  const weeklyGoalHours = roundOneDecimal(
    subjects.reduce((sum, s) => sum + s.weeklyGoalHours, 0),
  )
  const weeklyHours = roundOneDecimal(weeklyMinutes / 60)
  const weeklyGoalPercent =
    weeklyGoalHours > 0
      ? Math.min(100, Math.round((weeklyHours / weeklyGoalHours) * 100))
      : 0

  // Study trend points: daily for <= 30 days, weekly buckets for 90d / all > 30 days
  let trendPoints: StudyTrendPoint[] = []
  if (bounds.dayCount <= 30) {
    const keys = enumerateDateKeysBetween(bounds.startKey, bounds.endKey)
    trendPoints = keys.map((dateKey) => {
      const mins = sessionsInRange
        .filter((s) => s.date === dateKey)
        .reduce((sum, s) => sum + s.durationMinutes, 0)
      return {
        dateKey,
        label: formatMonthDayShort(dateKey),
        hours: roundOneDecimal(mins / 60),
        minutes: mins,
      }
    })
  } else {
    const weekKeys = enumerateWeekKeysBetween(bounds.startKey, bounds.endKey)
    trendPoints = weekKeys.map((weekKey) => {
      const weekEnd = shiftDateKey(weekKey, 6)
      const mins = sessionsInRange
        .filter((s) => s.date >= weekKey && s.date <= weekEnd)
        .reduce((sum, s) => sum + s.durationMinutes, 0)
      return {
        dateKey: weekKey,
        label: formatMonthDayShort(weekKey),
        hours: roundOneDecimal(mins / 60),
        minutes: mins,
      }
    })
  }

  const subjectDistribution: SubjectShareItem[] = subjects
    .map((subject) => {
      const minsInRange = sessionsInRange
        .filter((s) => s.subjectId === subject.id)
        .reduce((sum, s) => sum + s.durationMinutes, 0)
      const minsWeekly = weeklySessions
        .filter((s) => s.subjectId === subject.id)
        .reduce((sum, s) => sum + s.durationMinutes, 0)

      const hoursInRange = roundOneDecimal(minsInRange / 60)
      const subjectWeeklyHours = roundOneDecimal(minsWeekly / 60)

      return {
        subject,
        hoursInRange,
        minutesInRange: minsInRange,
        sharePercent:
          rangeMinutes > 0
            ? Math.round((minsInRange / rangeMinutes) * 100)
            : 0,
        weeklyHours: subjectWeeklyHours,
        weeklyGoalPercent:
          subject.weeklyGoalHours > 0
            ? Math.min(
                100,
                Math.round(
                  (subjectWeeklyHours / subject.weeklyGoalHours) * 100,
                ),
              )
            : 0,
      }
    })
    .sort((a, b) => b.minutesInRange - a.minutesInRange)

  const mostStudiedSubjects = subjectDistribution.filter(
    (item) => item.minutesInRange > 0,
  )

  return {
    rangeHours: roundOneDecimal(rangeMinutes / 60),
    rangeMinutes,
    weeklyHours,
    monthlyHours: roundOneDecimal(monthlyMinutes / 60),
    weeklyGoalHours,
    weeklyGoalPercent,
    trendPoints,
    subjectDistribution,
    mostStudiedSubjects,
  }
}

export function computeJournalAnalytics(
  bounds: RangeBounds,
  todayKey: string,
  entries: JournalEntry[],
): JournalAnalyticsData {
  const nonFutureEntries = entries.filter((e) => e.date <= todayKey)
  const inRange = nonFutureEntries.filter((e) =>
    isInNonFutureRange(e.date, bounds.startKey, bounds.endKey),
  )

  const activeDaysInRange = new Set(inRange.map((e) => e.date)).size
  const weeksInRange = Math.max(1, bounds.dayCount / 7)
  const entriesPerWeekAvg = roundOneDecimal(inRange.length / weeksInRange)

  const entriesLast7Days = nonFutureEntries.filter((e) =>
    isInNonFutureRange(e.date, shiftDateKey(todayKey, -6), todayKey),
  ).length

  const entriesLast30Days = nonFutureEntries.filter((e) =>
    isInNonFutureRange(e.date, shiftDateKey(todayKey, -29), todayKey),
  ).length

  const trendPoints =
    bounds.dayCount <= 30
      ? enumerateDateKeysBetween(bounds.startKey, bounds.endKey).map(
          (dateKey) => ({
            dateKey,
            label: formatMonthDayShort(dateKey),
            entries: inRange.filter((e) => e.date === dateKey).length,
          }),
        )
      : enumerateWeekKeysBetween(bounds.startKey, bounds.endKey).map(
          (weekKey) => {
            const weekEnd = shiftDateKey(weekKey, 6)
            return {
              dateKey: weekKey,
              label: formatMonthDayShort(weekKey),
              entries: inRange.filter(
                (e) => e.date >= weekKey && e.date <= weekEnd,
              ).length,
            }
          },
        )

  const moodCounts = new Map<JournalMood | 'Unlabeled', number>()
  for (const entry of inRange) {
    const key = entry.mood ?? 'Unlabeled'
    moodCounts.set(key, (moodCounts.get(key) ?? 0) + 1)
  }

  const moodDistribution: MoodDistributionItem[] = Array.from(
    moodCounts.entries(),
  )
    .map(([mood, count]) => ({
      mood,
      count,
      percentage:
        inRange.length > 0 ? Math.round((count / inRange.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)

  return {
    totalInRange: inRange.length,
    activeDaysInRange,
    entriesPerWeekAvg,
    entriesLast7Days,
    entriesLast30Days,
    trendPoints,
    moodDistribution,
  }
}

export function getTodayLocalFallback(): string {
  return getLocalDateKey()
}
