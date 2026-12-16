import assert from 'node:assert/strict'
import { registerAccount } from '../src/api/authApi'
import { AUTH_TOKEN_STORAGE_KEY } from '../src/api/client'
import {
  createFootballSessionApi,
  createWeightEntryApi,
  createWorkoutSessionApi,
  deleteFootballSessionApi,
  deleteWeightEntryApi,
  deleteWorkoutSessionApi,
  fetchFootballSessions,
  fetchTargetWeight,
  fetchWeightEntries,
  fetchWorkoutSessions,
  updateFootballSessionApi,
  updateTargetWeightApi,
  updateWeightEntryApi,
  updateWorkoutSessionApi,
} from '../src/api/fitnessApi'
import {
  createHabitApi,
  deleteHabitApi,
  fetchHabitCompletions,
  fetchHabits,
  setHabitCompletionApi,
  updateHabitApi,
} from '../src/api/habitsApi'
import {
  createJournalEntryApi,
  deleteJournalEntryApi,
  fetchJournalEntries,
  updateJournalEntryApi,
} from '../src/api/journalApi'
import {
  createStudySessionApi,
  createSubjectApi,
  deleteStudySessionApi,
  deleteSubjectApi,
  fetchStudySessions,
  fetchSubjects,
  updateStudySessionApi,
  updateSubjectApi,
} from '../src/api/learningApi'
import { runLocalDataMigration } from '../src/utils/localMigration'

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>()

  get length(): number {
    return this.store.size
  }

  clear(): void {
    this.store.clear()
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.store.delete(key)
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value)
  }
}

async function main() {
  const storage = new MemoryStorage()
  // @ts-expect-error expose storage for frontend apiRequest client
  globalThis.window = { localStorage: storage }

  const suffix = Date.now()

  // 1. Register User A
  const authA = await registerAccount({
    username: `step2_u1_${suffix}`,
    email: `step2_u1_${suffix}@example.com`,
    password: 'StrongPassword!123',
  })
  storage.setItem(AUTH_TOKEN_STORAGE_KEY, authA.token)

  // Seed sample localStorage data for User A migration check
  storage.setItem(
    'levelup.habits.v1',
    JSON.stringify([
      {
        id: 'old-h1',
        title: 'Python Drills',
        category: 'Learning',
        tag: 'Python',
        durationLabel: '30 min',
      },
    ]),
  )
  storage.setItem(
    'levelup.habitHistory.v1',
    JSON.stringify({ '2026-12-15': ['old-h1'] }),
  )
  storage.setItem(
    'levelup.learning.subjects.v1',
    JSON.stringify([
      {
        id: 'old-s1',
        name: 'Backend',
        description: 'Django REST API',
        weeklyGoalHours: 5,
        accentColor: 'indigo',
      },
    ]),
  )
  storage.setItem(
    'levelup.learning.sessions.v1',
    JSON.stringify([
      {
        id: 'old-ss1',
        subjectId: 'old-s1',
        topic: 'Token Auth',
        date: '2026-12-15',
        durationMinutes: 90,
        notes: 'Verified DRF TokenAuthentication',
        createdAt: 1000,
      },
    ]),
  )
  storage.setItem(
    'levelup.fitness.weights.v1',
    JSON.stringify([
      { id: 'old-w1', date: '2026-12-04', weightKg: 58.5, createdAt: 1000 },
    ]),
  )
  storage.setItem('levelup.fitness.targetWeight.v1', JSON.stringify(62.0))
  storage.setItem(
    'levelup.fitness.workouts.v1',
    JSON.stringify([
      {
        id: 'old-wo1',
        date: '2026-12-15',
        workoutType: 'Strength',
        exercises: [{ id: 'ex1', name: 'Squat', sets: 3, reps: 8, weightKg: 60 }],
        createdAt: 1000,
      },
    ]),
  )
  storage.setItem(
    'levelup.fitness.football.v1',
    JSON.stringify([
      {
        id: 'old-fb1',
        date: '2026-12-15',
        durationMinutes: 60,
        sessionType: 'Training',
        createdAt: 1000,
      },
    ]),
  )
  storage.setItem(
    'levelup.journal.entries.v1',
    JSON.stringify([
      {
        id: 'old-j1',
        date: '2026-12-15',
        title: 'Integration test day',
        content: 'Testing live Django sync',
        mood: 'Focused',
        tags: ['integration'],
        reflections: {
          wentWell: 'Clean migration',
          couldImprove: '',
          learned: 'Adapter round-trip',
          gratefulFor: '',
          tomorrowPriority: '',
        },
        createdAt: 1000,
        updatedAt: 1000,
      },
    ]),
  )

  const migResult = await runLocalDataMigration(authA.user.id, undefined, storage)
  assert.equal(migResult.success, true)
  assert.equal(migResult.importedCount, 9)

  // Verify hydrated lists via API adapters
  const habitsA = await fetchHabits()
  const completionsA = await fetchHabitCompletions()
  const subjectsA = await fetchSubjects()
  const studySessionsA = await fetchStudySessions()
  const weightsA = await fetchWeightEntries()
  const targetA = await fetchTargetWeight()
  const workoutsA = await fetchWorkoutSessions()
  const footballA = await fetchFootballSessions()
  const journalA = await fetchJournalEntries()

  assert.equal(habitsA.length, 1)
  assert.deepEqual(completionsA['2026-12-15'], [habitsA[0].id])
  assert.equal(subjectsA.length, 1)
  assert.equal(studySessionsA.length, 1)
  assert.equal(studySessionsA[0].subjectId, subjectsA[0].id)
  assert.equal(weightsA[0].weightKg, 58.5)
  assert.equal(targetA, 62)
  assert.equal(workoutsA[0].exercises[0].weightKg, 60)
  assert.equal(footballA[0].durationMinutes, 60)
  assert.equal(journalA[0].reflections.wentWell, 'Clean migration')

  // Test CRUD Update + Direct Create on User A
  const updatedHabit = await updateHabitApi(habitsA[0].id, {
    title: 'Python Drills Updated',
    category: 'Learning',
    tag: 'Python',
    durationLabel: '45 min',
  })
  assert.equal(updatedHabit.title, 'Python Drills Updated')
  await setHabitCompletionApi(habitsA[0].id, '2026-12-15', false)
  const completionsAfterToggle = await fetchHabitCompletions()
  assert.equal(completionsAfterToggle['2026-12-15'], undefined)

  const createdHabit2 = await createHabitApi({
    title: 'Workout',
    category: 'Fitness',
    tag: 'Strength',
    durationLabel: '40 min',
  })
  await updateWeightEntryApi(weightsA[0].id, { date: '2026-12-04', weightKg: 59.1 })
  await updateWorkoutSessionApi(workoutsA[0].id, {
    date: '2026-12-15',
    workoutType: 'Full Body',
    exercises: [{ name: 'Pull Ups', sets: 4, reps: 10, weightKg: null }],
  })
  await updateFootballSessionApi(footballA[0].id, {
    date: '2026-12-15',
    durationMinutes: 75,
    sessionType: '7v7',
  })
  await updateSubjectApi(subjectsA[0].id, {
    name: 'Backend',
    description: 'Updated description',
    weeklyGoalHours: 7.5,
    accentColor: 'violet',
  })
  await updateStudySessionApi(studySessionsA[0].id, {
    subjectId: subjectsA[0].id,
    topic: 'Token Auth + Permissions',
    date: '2026-12-15',
    durationMinutes: 105,
    notes: 'Updated note',
  })
  await updateJournalEntryApi(journalA[0].id, {
    date: '2026-12-15',
    title: 'Integration test updated',
    content: 'Updated body',
    mood: 'Calm',
    tags: ['live'],
    reflections: {
      wentWell: 'All endpoints updated',
      couldImprove: 'None',
      learned: 'Isolation works',
      gratefulFor: 'Postgres',
      tomorrowPriority: 'Finish docs',
    },
  })

  // 2. Register User B and verify complete data isolation
  const authB = await registerAccount({
    username: `step2_u2_${suffix}`,
    email: `step2_u2_${suffix}@example.com`,
    password: 'StrongPassword!123',
  })
  storage.setItem(AUTH_TOKEN_STORAGE_KEY, authB.token)

  assert.equal((await fetchHabits()).length, 0)
  assert.equal((await fetchWeightEntries()).length, 0)
  assert.equal(await fetchTargetWeight(), null)
  assert.equal((await fetchWorkoutSessions()).length, 0)
  assert.equal((await fetchFootballSessions()).length, 0)
  assert.equal((await fetchSubjects()).length, 0)
  assert.equal((await fetchStudySessions()).length, 0)
  assert.equal((await fetchJournalEntries()).length, 0)

  // Cross-user access must fail (404)
  await assert.rejects(() => deleteHabitApi(habitsA[0].id))
  await assert.rejects(() => deleteWeightEntryApi(weightsA[0].id))
  await assert.rejects(() => deleteJournalEntryApi(journalA[0].id))

  // Extra fitness direct create for User B then delete
  const weightB = await createWeightEntryApi({ date: '2026-12-16', weightKg: 65.2 })
  const subjectB = await createSubjectApi({
    name: 'Data Science',
    description: '',
    weeklyGoalHours: 4,
  })
  const studyB = await createStudySessionApi({
    subjectId: subjectB.id,
    topic: 'Pandas',
    date: '2026-12-16',
    durationMinutes: 50,
    notes: '',
  })
  const woB = await createWorkoutSessionApi({
    date: '2026-12-16',
    workoutType: 'Conditioning',
    exercises: [{ name: 'Sprints', sets: 5, reps: 1, weightKg: null }],
  })
  const fbB = await createFootballSessionApi({
    date: '2026-12-16',
    durationMinutes: 45,
    sessionType: 'Drills',
  })
  const jB = await createJournalEntryApi({
    date: '2026-12-16',
    title: 'User B isolated entry',
    content: 'Isolated',
    mood: null,
    tags: [],
    reflections: {
      wentWell: '',
      couldImprove: '',
      learned: '',
      gratefulFor: '',
      tomorrowPriority: '',
    },
  })

  // Cleanup User B created records
  await deleteJournalEntryApi(jB.id)
  await deleteFootballSessionApi(fbB.id)
  await deleteWorkoutSessionApi(woB.id)
  await deleteStudySessionApi(studyB.id)
  await deleteSubjectApi(subjectB.id)
  await deleteWeightEntryApi(weightB.id)

  // Cleanup User A created records
  storage.setItem(AUTH_TOKEN_STORAGE_KEY, authA.token)
  await deleteJournalEntryApi(journalA[0].id)
  await deleteFootballSessionApi(footballA[0].id)
  await deleteWorkoutSessionApi(workoutsA[0].id)
  await deleteWeightEntryApi(weightsA[0].id)
  await updateTargetWeightApi(null)
  await deleteStudySessionApi(studySessionsA[0].id)
  await deleteSubjectApi(subjectsA[0].id)
  await deleteHabitApi(habitsA[0].id)
  await deleteHabitApi(createdHabit2.id)

  console.log('LIVE_API_INTEGRATION_OK')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
