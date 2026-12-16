export type SectionId =
  | 'dashboard'
  | 'habits'
  | 'learning'
  | 'fitness'
  | 'journal'
  | 'analytics'

export type HabitCategory = 'Fitness' | 'Learning' | 'Journal' | 'Productivity'

export interface HabitItem {
  id: string
  title: string
  category: HabitCategory
  tag: string
  durationLabel: string
}

export interface HabitInput {
  title: string
  category: HabitCategory
  tag?: string
  durationLabel?: string
}

/** Maps a local calendar date key (YYYY-MM-DD) to completed habit IDs. */
export type HabitHistory = Record<string, string[]>

export interface WeeklyActivityPoint {
  date: string
  day: string
  learningHours: number
  fitnessHours: number
  workoutCount: number
  focusHighlight: string
}

export interface QuickAccessItem {
  id: Exclude<SectionId, 'dashboard'>
  title: string
  subtitle: string
  metric: string
  accent: 'indigo' | 'violet' | 'blue' | 'purple' | 'slate'
}
