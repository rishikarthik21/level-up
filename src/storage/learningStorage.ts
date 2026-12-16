import type {
  LearningSubject,
  StudySession,
  SubjectAccentColor,
} from '../types/learning'

const SUBJECTS_STORAGE_KEY = 'levelup.learning.subjects.v1'
const SESSIONS_STORAGE_KEY = 'levelup.learning.sessions.v1'

const VALID_ACCENTS = new Set<SubjectAccentColor>([
  'indigo',
  'violet',
  'sky',
  'emerald',
])

const INITIAL_SUBJECTS: LearningSubject[] = [
  {
    id: 'subject-python',
    name: 'Python',
    description: 'Core syntax, data structures, clean code, and problem solving',
    weeklyGoalHours: 5,
    accentColor: 'indigo',
  },
  {
    id: 'subject-data-science',
    name: 'Data Science',
    description: 'Data analysis, statistics, feature engineering, and ML workflows',
    weeklyGoalHours: 5,
    accentColor: 'violet',
  },
  {
    id: 'subject-backend',
    name: 'Backend Development',
    description: 'APIs, databases, authentication, and server architecture',
    weeklyGoalHours: 5,
    accentColor: 'sky',
  },
]

function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isValidSubject(value: unknown): value is LearningSubject {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.name === 'string' &&
    record.name.trim().length > 0 &&
    typeof record.description === 'string' &&
    typeof record.weeklyGoalHours === 'number' &&
    Number.isFinite(record.weeklyGoalHours) &&
    record.weeklyGoalHours > 0 &&
    typeof record.accentColor === 'string' &&
    VALID_ACCENTS.has(record.accentColor as SubjectAccentColor)
  )
}

function isValidStudySession(value: unknown): value is StudySession {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.subjectId === 'string' &&
    record.subjectId.length > 0 &&
    typeof record.topic === 'string' &&
    record.topic.trim().length > 0 &&
    isValidDateKey(record.date) &&
    typeof record.durationMinutes === 'number' &&
    Number.isFinite(record.durationMinutes) &&
    record.durationMinutes > 0 &&
    typeof record.notes === 'string' &&
    typeof record.createdAt === 'number' &&
    Number.isFinite(record.createdAt)
  )
}

export function loadLearningSubjects(): LearningSubject[] {
  try {
    const raw = window.localStorage.getItem(SUBJECTS_STORAGE_KEY)
    if (raw === null) {
      // Seed initial subjects only on first launch.
      saveLearningSubjects(INITIAL_SUBJECTS)
      return INITIAL_SUBJECTS
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return INITIAL_SUBJECTS
    }

    return parsed.filter(isValidSubject)
  } catch {
    return INITIAL_SUBJECTS
  }
}

export function saveLearningSubjects(subjects: LearningSubject[]): void {
  try {
    window.localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function loadStudySessions(): StudySession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY)
    if (raw === null) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isValidStudySession)
  } catch {
    return []
  }
}

export function saveStudySessions(sessions: StudySession[]): void {
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions))
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}
