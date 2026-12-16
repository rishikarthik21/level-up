import type { HabitCategory } from '../../types/dashboard'

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Fitness',
  'Learning',
  'Journal',
  'Productivity',
]

export const HABIT_CATEGORY_STYLES: Record<HabitCategory, string> = {
  Fitness: 'border-sky-400/20 bg-sky-500/10 text-sky-300',
  Learning: 'border-indigo-400/20 bg-indigo-500/10 text-indigo-300',
  Journal: 'border-violet-400/20 bg-violet-500/10 text-violet-300',
  Productivity: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
}
