import type {
  JournalEntry,
  JournalMood,
  JournalReflections,
} from '../types/journal'

const JOURNAL_ENTRIES_KEY = 'levelup.journal.entries.v1'

const VALID_MOODS = new Set<JournalMood>([
  'Focused',
  'Energized',
  'Calm',
  'Tired',
  'Stressed',
])

function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isValidReflections(value: unknown): value is JournalReflections {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.wentWell === 'string' &&
    typeof record.couldImprove === 'string' &&
    typeof record.learned === 'string' &&
    typeof record.gratefulFor === 'string' &&
    typeof record.tomorrowPriority === 'string'
  )
}

function isValidJournalEntry(value: unknown): value is JournalEntry {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  const validMood =
    record.mood === null ||
    (typeof record.mood === 'string' &&
      VALID_MOODS.has(record.mood as JournalMood))

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    isValidDateKey(record.date) &&
    typeof record.title === 'string' &&
    record.title.trim().length > 0 &&
    typeof record.content === 'string' &&
    validMood &&
    Array.isArray(record.tags) &&
    record.tags.every((tag) => typeof tag === 'string') &&
    isValidReflections(record.reflections) &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt) &&
    typeof record.updatedAt === 'number' &&
    Number.isFinite(record.updatedAt)
  )
}

export function loadJournalEntries(): JournalEntry[] {
  try {
    const raw = window.localStorage.getItem(JOURNAL_ENTRIES_KEY)
    if (raw === null) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isValidJournalEntry)
  } catch {
    return []
  }
}

export function saveJournalEntries(entries: JournalEntry[]): void {
  try {
    window.localStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}
