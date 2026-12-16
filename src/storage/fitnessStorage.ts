import type {
  FootballSession,
  WeightEntry,
  WorkoutExercise,
  WorkoutSession,
} from '../types/fitness'

const WEIGHT_ENTRIES_KEY = 'levelup.fitness.weights.v1'
const TARGET_WEIGHT_KEY = 'levelup.fitness.targetWeight.v1'
const WORKOUT_SESSIONS_KEY = 'levelup.fitness.workouts.v1'
const FOOTBALL_SESSIONS_KEY = 'levelup.fitness.football.v1'

const INITIAL_WEIGHT_ENTRIES: WeightEntry[] = [
  {
    id: 'weight-baseline-2026-12-04',
    date: '2026-12-04',
    weightKg: 58.5,
    createdAt: new Date(2026, 11, 4, 8, 0, 0).getTime(),
  },
]

function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function isValidWeightEntry(value: unknown): value is WeightEntry {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    isValidDateKey(record.date) &&
    isPositiveFiniteNumber(record.weightKg) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt)
  )
}

function isValidWorkoutExercise(value: unknown): value is WorkoutExercise {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  const validWeight =
    record.weightKg === null ||
    (typeof record.weightKg === 'number' &&
      Number.isFinite(record.weightKg) &&
      record.weightKg >= 0)

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.name === 'string' &&
    record.name.trim().length > 0 &&
    isPositiveFiniteNumber(record.sets) &&
    isPositiveFiniteNumber(record.reps) &&
    validWeight
  )
}

function isValidWorkoutSession(value: unknown): value is WorkoutSession {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    isValidDateKey(record.date) &&
    typeof record.workoutType === 'string' &&
    record.workoutType.trim().length > 0 &&
    Array.isArray(record.exercises) &&
    record.exercises.length > 0 &&
    record.exercises.every(isValidWorkoutExercise) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt)
  )
}

function isValidFootballSession(value: unknown): value is FootballSession {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    isValidDateKey(record.date) &&
    isPositiveFiniteNumber(record.durationMinutes) &&
    typeof record.sessionType === 'string' &&
    record.sessionType.trim().length > 0 &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt)
  )
}

export function loadWeightEntries(): WeightEntry[] {
  try {
    const raw = window.localStorage.getItem(WEIGHT_ENTRIES_KEY)
    if (raw === null) {
      // Seed only the user's baseline Dec 4, 2026 entry on first launch.
      saveWeightEntries(INITIAL_WEIGHT_ENTRIES)
      return INITIAL_WEIGHT_ENTRIES
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return INITIAL_WEIGHT_ENTRIES
    }

    return parsed.filter(isValidWeightEntry)
  } catch {
    return INITIAL_WEIGHT_ENTRIES
  }
}

export function saveWeightEntries(entries: WeightEntry[]): void {
  try {
    window.localStorage.setItem(WEIGHT_ENTRIES_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function loadTargetWeight(): number | null {
  try {
    const raw = window.localStorage.getItem(TARGET_WEIGHT_KEY)
    if (raw === null) return null

    const parsed: unknown = JSON.parse(raw)
    return isPositiveFiniteNumber(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveTargetWeight(targetKg: number | null): void {
  try {
    if (targetKg === null) {
      window.localStorage.removeItem(TARGET_WEIGHT_KEY)
    } else {
      window.localStorage.setItem(TARGET_WEIGHT_KEY, JSON.stringify(targetKg))
    }
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function loadWorkoutSessions(): WorkoutSession[] {
  try {
    const raw = window.localStorage.getItem(WORKOUT_SESSIONS_KEY)
    if (raw === null) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isValidWorkoutSession)
  } catch {
    return []
  }
}

export function saveWorkoutSessions(sessions: WorkoutSession[]): void {
  try {
    window.localStorage.setItem(WORKOUT_SESSIONS_KEY, JSON.stringify(sessions))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function loadFootballSessions(): FootballSession[] {
  try {
    const raw = window.localStorage.getItem(FOOTBALL_SESSIONS_KEY)
    if (raw === null) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isValidFootballSession)
  } catch {
    return []
  }
}

export function saveFootballSessions(sessions: FootballSession[]): void {
  try {
    window.localStorage.setItem(FOOTBALL_SESSIONS_KEY, JSON.stringify(sessions))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}
