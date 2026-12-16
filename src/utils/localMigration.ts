import {
  createFootballSessionApi,
  createWeightEntryApi,
  createWorkoutSessionApi,
  updateTargetWeightApi,
} from '../api/fitnessApi'
import {
  createHabitApi,
  fetchHabits,
  setHabitCompletionApi,
} from '../api/habitsApi'
import { createJournalEntryApi } from '../api/journalApi'
import {
  createStudySessionApi,
  createSubjectApi,
  fetchSubjects,
} from '../api/learningApi'
import type { HabitHistory, HabitInput, HabitItem } from '../types/dashboard'
import type {
  FootballSession,
  FootballSessionInput,
  WeightEntry,
  WeightEntryInput,
  WorkoutSession,
  WorkoutSessionInput,
} from '../types/fitness'
import type { JournalEntry, JournalEntryInput } from '../types/journal'
import type {
  LearningSubject,
  LearningSubjectInput,
  StudySession,
  StudySessionInput,
} from '../types/learning'

export const LOCAL_DATA_KEYS = [
  'levelup.habits.v1',
  'levelup.habitHistory.v1',
  'levelup.fitness.weights.v1',
  'levelup.fitness.targetWeight.v1',
  'levelup.fitness.workouts.v1',
  'levelup.fitness.football.v1',
  'levelup.learning.subjects.v1',
  'levelup.learning.sessions.v1',
  'levelup.journal.entries.v1',
] as const

const MIGRATION_STATE_PREFIX = 'levelup.migration.state.v1.'

export interface LocalDataSnapshot {
  habits: HabitItem[]
  habitHistory: HabitHistory
  weights: WeightEntry[]
  targetWeight: number | null
  workouts: WorkoutSession[]
  footballSessions: FootballSession[]
  subjects: LearningSubject[]
  studySessions: StudySession[]
  journalEntries: JournalEntry[]
}

export interface LocalDataSummary {
  habitsCount: number
  completionsCount: number
  weightsCount: number
  hasTargetWeight: boolean
  workoutsCount: number
  footballCount: number
  subjectsCount: number
  studySessionsCount: number
  journalCount: number
  totalItems: number
}

export interface MigrationCheckpointState {
  completed: boolean
  habitIdMap: Record<string, string>
  syncedCompletionKeys: string[]
  subjectIdMap: Record<string, string>
  migratedStudySessionIds: string[]
  migratedWeightIds: string[]
  targetWeightMigrated: boolean
  migratedWorkoutIds: string[]
  migratedFootballIds: string[]
  migratedJournalIds: string[]
}

export interface MigrationResult {
  success: boolean
  importedCount: number
  errorMessage: string | null
  state: MigrationCheckpointState
}

export interface MigrationDependencies {
  fetchHabits: () => Promise<HabitItem[]>
  createHabit: (input: HabitInput) => Promise<HabitItem>
  setHabitCompletion: (
    habitId: string,
    date: string,
    completed: boolean,
  ) => Promise<unknown>
  fetchSubjects: () => Promise<LearningSubject[]>
  createSubject: (input: LearningSubjectInput) => Promise<LearningSubject>
  createStudySession: (input: StudySessionInput) => Promise<StudySession>
  createWeightEntry: (input: WeightEntryInput) => Promise<WeightEntry>
  updateTargetWeight: (targetKg: number | null) => Promise<number | null>
  createWorkoutSession: (input: WorkoutSessionInput) => Promise<WorkoutSession>
  createFootballSession: (
    input: FootballSessionInput,
  ) => Promise<FootballSession>
  createJournalEntry: (input: JournalEntryInput) => Promise<JournalEntry>
}

const DEFAULT_MIGRATION_DEPS: MigrationDependencies = {
  fetchHabits: () => fetchHabits(),
  createHabit: createHabitApi,
  setHabitCompletion: setHabitCompletionApi,
  fetchSubjects: () => fetchSubjects(),
  createSubject: createSubjectApi,
  createStudySession: createStudySessionApi,
  createWeightEntry: createWeightEntryApi,
  updateTargetWeight: updateTargetWeightApi,
  createWorkoutSession: createWorkoutSessionApi,
  createFootballSession: createFootballSessionApi,
  createJournalEntry: createJournalEntryApi,
}

export function createEmptyCheckpoint(): MigrationCheckpointState {
  return {
    completed: false,
    habitIdMap: {},
    syncedCompletionKeys: [],
    subjectIdMap: {},
    migratedStudySessionIds: [],
    migratedWeightIds: [],
    targetWeightMigrated: false,
    migratedWorkoutIds: [],
    migratedFootballIds: [],
    migratedJournalIds: [],
  }
}

export function getMigrationStorageKey(userId: number): string {
  return `${MIGRATION_STATE_PREFIX}${userId}`
}

export function loadMigrationCheckpoint(
  userId: number,
  storage: Storage = window.localStorage,
): MigrationCheckpointState {
  try {
    const raw = storage.getItem(getMigrationStorageKey(userId))
    if (!raw) return createEmptyCheckpoint()
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return createEmptyCheckpoint()
    }
    const rec = parsed as Record<string, unknown>
    return {
      completed: rec.completed === true,
      habitIdMap:
        typeof rec.habitIdMap === 'object' && rec.habitIdMap !== null
          ? (rec.habitIdMap as Record<string, string>)
          : {},
      syncedCompletionKeys: Array.isArray(rec.syncedCompletionKeys)
        ? rec.syncedCompletionKeys.filter(
            (v): v is string => typeof v === 'string',
          )
        : [],
      subjectIdMap:
        typeof rec.subjectIdMap === 'object' && rec.subjectIdMap !== null
          ? (rec.subjectIdMap as Record<string, string>)
          : {},
      migratedStudySessionIds: Array.isArray(rec.migratedStudySessionIds)
        ? rec.migratedStudySessionIds.filter(
            (v): v is string => typeof v === 'string',
          )
        : [],
      migratedWeightIds: Array.isArray(rec.migratedWeightIds)
        ? rec.migratedWeightIds.filter((v): v is string => typeof v === 'string')
        : [],
      targetWeightMigrated: rec.targetWeightMigrated === true,
      migratedWorkoutIds: Array.isArray(rec.migratedWorkoutIds)
        ? rec.migratedWorkoutIds.filter(
            (v): v is string => typeof v === 'string',
          )
        : [],
      migratedFootballIds: Array.isArray(rec.migratedFootballIds)
        ? rec.migratedFootballIds.filter(
            (v): v is string => typeof v === 'string',
          )
        : [],
      migratedJournalIds: Array.isArray(rec.migratedJournalIds)
        ? rec.migratedJournalIds.filter(
            (v): v is string => typeof v === 'string',
          )
        : [],
    }
  } catch {
    return createEmptyCheckpoint()
  }
}

export function saveMigrationCheckpoint(
  userId: number,
  state: MigrationCheckpointState,
  storage: Storage = window.localStorage,
): void {
  try {
    storage.setItem(getMigrationStorageKey(userId), JSON.stringify(state))
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

function readJsonSafely(
  storage: Storage,
  key: string,
): unknown {
  try {
    const raw = storage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Passively reads existing localStorage data WITHOUT seeding default records.
 */
export function readExistingLocalData(
  storage: Storage = window.localStorage,
): LocalDataSnapshot {
  const rawHabits = readJsonSafely(storage, 'levelup.habits.v1')
  const rawHistory = readJsonSafely(storage, 'levelup.habitHistory.v1')
  const rawWeights = readJsonSafely(storage, 'levelup.fitness.weights.v1')
  const rawTarget = readJsonSafely(storage, 'levelup.fitness.targetWeight.v1')
  const rawWorkouts = readJsonSafely(storage, 'levelup.fitness.workouts.v1')
  const rawFootball = readJsonSafely(storage, 'levelup.fitness.football.v1')
  const rawSubjects = readJsonSafely(storage, 'levelup.learning.subjects.v1')
  const rawStudySessions = readJsonSafely(storage, 'levelup.learning.sessions.v1')
  const rawJournal = readJsonSafely(storage, 'levelup.journal.entries.v1')

  const habits = Array.isArray(rawHabits)
    ? (rawHabits.filter(
        (h) =>
          typeof h === 'object' &&
          h !== null &&
          typeof (h as HabitItem).id === 'string' &&
          typeof (h as HabitItem).title === 'string' &&
          (h as HabitItem).title.trim().length > 0,
      ) as HabitItem[])
    : []

  const habitHistory: HabitHistory = {}
  if (
    typeof rawHistory === 'object' &&
    rawHistory !== null &&
    !Array.isArray(rawHistory)
  ) {
    for (const [dateKey, ids] of Object.entries(rawHistory)) {
      if (
        /^\d{4}-\d{2}-\d{2}$/.test(dateKey) &&
        Array.isArray(ids) &&
        ids.length > 0
      ) {
        habitHistory[dateKey] = ids.filter(
          (id): id is string => typeof id === 'string',
        )
      }
    }
  }

  const weights = Array.isArray(rawWeights)
    ? (rawWeights.filter(
        (w) =>
          typeof w === 'object' &&
          w !== null &&
          typeof (w as WeightEntry).id === 'string' &&
          typeof (w as WeightEntry).date === 'string' &&
          typeof (w as WeightEntry).weightKg === 'number' &&
          Number.isFinite((w as WeightEntry).weightKg),
      ) as WeightEntry[])
    : []

  const targetWeight =
    typeof rawTarget === 'number' &&
    Number.isFinite(rawTarget) &&
    rawTarget > 0
      ? rawTarget
      : null

  const workouts = Array.isArray(rawWorkouts)
    ? (rawWorkouts.filter(
        (w) =>
          typeof w === 'object' &&
          w !== null &&
          typeof (w as WorkoutSession).id === 'string' &&
          typeof (w as WorkoutSession).date === 'string' &&
          typeof (w as WorkoutSession).workoutType === 'string' &&
          Array.isArray((w as WorkoutSession).exercises) &&
          (w as WorkoutSession).exercises.length > 0,
      ) as WorkoutSession[])
    : []

  const footballSessions = Array.isArray(rawFootball)
    ? (rawFootball.filter(
        (f) =>
          typeof f === 'object' &&
          f !== null &&
          typeof (f as FootballSession).id === 'string' &&
          typeof (f as FootballSession).date === 'string' &&
          typeof (f as FootballSession).durationMinutes === 'number',
      ) as FootballSession[])
    : []

  const subjects = Array.isArray(rawSubjects)
    ? (rawSubjects.filter(
        (s) =>
          typeof s === 'object' &&
          s !== null &&
          typeof (s as LearningSubject).id === 'string' &&
          typeof (s as LearningSubject).name === 'string' &&
          (s as LearningSubject).name.trim().length > 0,
      ) as LearningSubject[])
    : []

  const studySessions = Array.isArray(rawStudySessions)
    ? (rawStudySessions.filter(
        (s) =>
          typeof s === 'object' &&
          s !== null &&
          typeof (s as StudySession).id === 'string' &&
          typeof (s as StudySession).subjectId === 'string' &&
          typeof (s as StudySession).topic === 'string' &&
          typeof (s as StudySession).durationMinutes === 'number',
      ) as StudySession[])
    : []

  const journalEntries = Array.isArray(rawJournal)
    ? (rawJournal.filter(
        (j) =>
          typeof j === 'object' &&
          j !== null &&
          typeof (j as JournalEntry).id === 'string' &&
          typeof (j as JournalEntry).date === 'string' &&
          typeof (j as JournalEntry).title === 'string',
      ) as JournalEntry[])
    : []

  return {
    habits,
    habitHistory,
    weights,
    targetWeight,
    workouts,
    footballSessions,
    subjects,
    studySessions,
    journalEntries,
  }
}

export function summarizeLocalData(
  snapshot: LocalDataSnapshot,
): LocalDataSummary {
  const completionsCount = Object.values(snapshot.habitHistory).reduce(
    (sum, ids) => sum + ids.length,
    0,
  )
  const hasTargetWeight = snapshot.targetWeight !== null

  const totalItems =
    snapshot.habits.length +
    completionsCount +
    snapshot.weights.length +
    (hasTargetWeight ? 1 : 0) +
    snapshot.workouts.length +
    snapshot.footballSessions.length +
    snapshot.subjects.length +
    snapshot.studySessions.length +
    snapshot.journalEntries.length

  return {
    habitsCount: snapshot.habits.length,
    completionsCount,
    weightsCount: snapshot.weights.length,
    hasTargetWeight,
    workoutsCount: snapshot.workouts.length,
    footballCount: snapshot.footballSessions.length,
    subjectsCount: snapshot.subjects.length,
    studySessionsCount: snapshot.studySessions.length,
    journalCount: snapshot.journalEntries.length,
    totalItems,
  }
}

export function clearMigratedLocalTrackerData(
  storage: Storage = window.localStorage,
): void {
  for (const key of LOCAL_DATA_KEYS) {
    try {
      storage.removeItem(key)
    } catch {
      // Ignore storage removal errors.
    }
  }
}

export async function runLocalDataMigration(
  userId: number,
  deps: MigrationDependencies = DEFAULT_MIGRATION_DEPS,
  storage: Storage = window.localStorage,
): Promise<MigrationResult> {
  const snapshot = readExistingLocalData(storage)
  const state = loadMigrationCheckpoint(userId, storage)

  if (state.completed) {
    return {
      success: true,
      importedCount: 0,
      errorMessage: null,
      state,
    }
  }

  let importedCount = 0

  try {
    // 1. Habits -> Habit Completions
    if (snapshot.habits.length > 0) {
      const serverHabits = await deps.fetchHabits()
      for (const localHabit of snapshot.habits) {
        if (state.habitIdMap[localHabit.id]) continue

        const matchingServerHabit = serverHabits.find(
          (sh) =>
            sh.title.trim().toLowerCase() ===
              localHabit.title.trim().toLowerCase() &&
            sh.category === localHabit.category,
        )

        if (matchingServerHabit) {
          state.habitIdMap[localHabit.id] = matchingServerHabit.id
        } else {
          const created = await deps.createHabit({
            title: localHabit.title,
            category: localHabit.category,
            tag: localHabit.tag,
            durationLabel: localHabit.durationLabel,
          })
          state.habitIdMap[localHabit.id] = created.id
          serverHabits.push(created)
          importedCount += 1
        }
        saveMigrationCheckpoint(userId, state, storage)
      }

      const syncedCompletionSet = new Set(state.syncedCompletionKeys)
      for (const [dateKey, localHabitIds] of Object.entries(
        snapshot.habitHistory,
      )) {
        for (const localHabitId of localHabitIds) {
          const serverHabitId = state.habitIdMap[localHabitId]
          if (!serverHabitId) continue

          const completionKey = `${localHabitId}::${dateKey}`
          if (syncedCompletionSet.has(completionKey)) continue

          await deps.setHabitCompletion(serverHabitId, dateKey, true)
          syncedCompletionSet.add(completionKey)
          state.syncedCompletionKeys.push(completionKey)
          importedCount += 1
          saveMigrationCheckpoint(userId, state, storage)
        }
      }
    }

    // 2. Learning Subjects -> Study Sessions
    if (snapshot.subjects.length > 0) {
      const serverSubjects = await deps.fetchSubjects()
      for (const localSubject of snapshot.subjects) {
        if (state.subjectIdMap[localSubject.id]) continue

        const existingSubject = serverSubjects.find(
          (ss) =>
            ss.name.trim().toLowerCase() ===
            localSubject.name.trim().toLowerCase(),
        )
        if (existingSubject) {
          state.subjectIdMap[localSubject.id] = existingSubject.id
        } else {
          const created = await deps.createSubject({
            name: localSubject.name,
            description: localSubject.description,
            weeklyGoalHours: localSubject.weeklyGoalHours,
            accentColor: localSubject.accentColor,
          })
          state.subjectIdMap[localSubject.id] = created.id
          serverSubjects.push(created)
          importedCount += 1
        }
        saveMigrationCheckpoint(userId, state, storage)
      }

      const migratedSessionSet = new Set(state.migratedStudySessionIds)
      for (const session of snapshot.studySessions) {
        if (migratedSessionSet.has(session.id)) continue
        const serverSubjectId = state.subjectIdMap[session.subjectId]
        if (!serverSubjectId) continue

        await deps.createStudySession({
          subjectId: serverSubjectId,
          topic: session.topic,
          date: session.date,
          durationMinutes: session.durationMinutes,
          notes: session.notes,
        })
        migratedSessionSet.add(session.id)
        state.migratedStudySessionIds.push(session.id)
        importedCount += 1
        saveMigrationCheckpoint(userId, state, storage)
      }
    }

    // 3. Fitness: Weights, Target Weight, Workouts, Football
    const migratedWeightSet = new Set(state.migratedWeightIds)
    for (const weight of snapshot.weights) {
      if (migratedWeightSet.has(weight.id)) continue
      await deps.createWeightEntry({
        date: weight.date,
        weightKg: weight.weightKg,
      })
      migratedWeightSet.add(weight.id)
      state.migratedWeightIds.push(weight.id)
      importedCount += 1
      saveMigrationCheckpoint(userId, state, storage)
    }

    if (snapshot.targetWeight !== null && !state.targetWeightMigrated) {
      await deps.updateTargetWeight(snapshot.targetWeight)
      state.targetWeightMigrated = true
      importedCount += 1
      saveMigrationCheckpoint(userId, state, storage)
    }

    const migratedWorkoutSet = new Set(state.migratedWorkoutIds)
    for (const workout of snapshot.workouts) {
      if (migratedWorkoutSet.has(workout.id)) continue
      await deps.createWorkoutSession({
        date: workout.date,
        workoutType: workout.workoutType,
        exercises: workout.exercises.map((ex) => ({
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          weightKg: ex.weightKg,
        })),
      })
      migratedWorkoutSet.add(workout.id)
      state.migratedWorkoutIds.push(workout.id)
      importedCount += 1
      saveMigrationCheckpoint(userId, state, storage)
    }

    const migratedFootballSet = new Set(state.migratedFootballIds)
    for (const fb of snapshot.footballSessions) {
      if (migratedFootballSet.has(fb.id)) continue
      await deps.createFootballSession({
        date: fb.date,
        durationMinutes: fb.durationMinutes,
        sessionType: fb.sessionType,
      })
      migratedFootballSet.add(fb.id)
      state.migratedFootballIds.push(fb.id)
      importedCount += 1
      saveMigrationCheckpoint(userId, state, storage)
    }

    // 4. Journal Entries
    const migratedJournalSet = new Set(state.migratedJournalIds)
    for (const entry of snapshot.journalEntries) {
      if (migratedJournalSet.has(entry.id)) continue
      await deps.createJournalEntry({
        date: entry.date,
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        tags: entry.tags,
        reflections: entry.reflections,
      })
      migratedJournalSet.add(entry.id)
      state.migratedJournalIds.push(entry.id)
      importedCount += 1
      saveMigrationCheckpoint(userId, state, storage)
    }

    state.completed = true
    saveMigrationCheckpoint(userId, state, storage)

    return {
      success: true,
      importedCount,
      errorMessage: null,
      state,
    }
  } catch (error: unknown) {
    saveMigrationCheckpoint(userId, state, storage)
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Import interrupted before completion.'
    return {
      success: false,
      importedCount,
      errorMessage: message,
      state,
    }
  }
}
