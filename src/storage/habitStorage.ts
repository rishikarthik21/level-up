import { DEFAULT_HABITS } from '../data/mockDashboard'
import type {
  HabitCategory,
  HabitHistory,
  HabitItem,
} from '../types/dashboard'

const HABITS_STORAGE_KEY = 'levelup.habits.v1'
const HISTORY_STORAGE_KEY = 'levelup.habitHistory.v1'

const VALID_CATEGORIES = new Set<HabitCategory>([
  'Fitness',
  'Learning',
  'Journal',
  'Productivity',
])

function isValidHabitItem(value: unknown): value is HabitItem {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.title === 'string' &&
    record.title.trim().length > 0 &&
    typeof record.category === 'string' &&
    VALID_CATEGORIES.has(record.category as HabitCategory) &&
    typeof record.tag === 'string' &&
    typeof record.durationLabel === 'string'
  )
}

function isValidHabitHistory(value: unknown): value is HabitHistory {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  for (const [dateKey, ids] of Object.entries(value)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
      return false
    }
  }

  return true
}

export function loadHabits(): HabitItem[] {
  try {
    const raw = window.localStorage.getItem(HABITS_STORAGE_KEY)
    if (raw === null) {
      // Seed defaults only on first launch so deleting all habits persists cleanly.
      saveHabits(DEFAULT_HABITS)
      return DEFAULT_HABITS
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return DEFAULT_HABITS
    }

    return parsed.filter(isValidHabitItem)
  } catch {
    return DEFAULT_HABITS
  }
}

export function saveHabits(habits: HabitItem[]): void {
  try {
    window.localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits))
  } catch {
    // Ignore storage quota / private mode failures gracefully.
  }
}

export function loadHabitHistory(): HabitHistory {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY)
    if (raw === null) {
      return {}
    }

    const parsed: unknown = JSON.parse(raw)
    if (!isValidHabitHistory(parsed)) {
      return {}
    }

    return parsed
  } catch {
    return {}
  }
}

export function saveHabitHistory(history: HabitHistory): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
  } catch {
    // Ignore storage quota / private mode failures gracefully.
  }
}
