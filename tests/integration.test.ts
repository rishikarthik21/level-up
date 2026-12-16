import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { AUTH_TOKEN_STORAGE_KEY, fetchAllPages } from '../src/api/client'
import {
  mapFootballSessionFromDto,
  mapTargetWeightFromDto,
  mapWeightEntryFromDto,
  mapWorkoutInputToDto,
  mapWorkoutSessionFromDto,
} from '../src/api/fitnessApi'
import {
  buildHabitHistoryFromCompletions,
  mapHabitFromDto,
  mapHabitInputToDto,
} from '../src/api/habitsApi'
import {
  mapJournalEntryFromDto,
  mapJournalInputToDto,
} from '../src/api/journalApi'
import {
  mapStudySessionFromDto,
  mapSubjectFromDto,
} from '../src/api/learningApi'
import {
  clearMigratedLocalTrackerData,
  loadMigrationCheckpoint,
  readExistingLocalData,
  runLocalDataMigration,
  summarizeLocalData,
  type MigrationDependencies,
} from '../src/utils/localMigration'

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

const originalFetch = globalThis.fetch
const originalWindow = globalThis.window

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalWindow === undefined) {
    // @ts-expect-error cleanup test global shim
    delete globalThis.window
  } else {
    globalThis.window = originalWindow
  }
})

describe('API adapters and mappers', () => {
  it('maps habits DTOs and builds completion history accurately', () => {
    const habit = mapHabitFromDto({
      id: 42,
      name: 'Deep Work',
      description: '',
      category: 'Learning',
      tag: 'Backend',
      duration_label: '60 min',
      frequency: 'daily',
      target: 1,
      is_active: true,
      created_at: '2026-12-01T08:00:00Z',
      updated_at: '2026-12-01T08:00:00Z',
    })

    assert.deepEqual(habit, {
      id: '42',
      title: 'Deep Work',
      category: 'Learning',
      tag: 'Backend',
      durationLabel: '60 min',
    })

    assert.deepEqual(
      mapHabitInputToDto({
        title: '  Read Paper ',
        category: 'Mindfulness',
        tag: '',
        durationLabel: ' 20 min ',
      }),
      {
        name: 'Read Paper',
        category: 'Mindfulness',
        tag: 'Mindfulness',
        duration_label: '20 min',
      },
    )

    const history = buildHabitHistoryFromCompletions([
      {
        id: 1,
        habit: 42,
        habit_name: 'Deep Work',
        date: '2026-12-10',
        completed: true,
        created_at: '2026-12-10T10:00:00Z',
        updated_at: '2026-12-10T10:00:00Z',
      },
      {
        id: 2,
        habit: 42,
        habit_name: 'Deep Work',
        date: '2026-12-10',
        completed: true,
        created_at: '2026-12-10T10:00:00Z',
        updated_at: '2026-12-10T10:00:00Z',
      },
      {
        id: 3,
        habit: 9,
        habit_name: 'Workout',
        date: '2026-12-10',
        completed: false,
        created_at: '2026-12-10T10:00:00Z',
        updated_at: '2026-12-10T10:00:00Z',
      },
    ])

    assert.deepEqual(history, {
      '2026-12-10': ['42'],
    })
  })

  it('maps fitness Decimal strings and nested workout exercises', () => {
    const weight = mapWeightEntryFromDto({
      id: 7,
      date: '2026-12-04',
      weight_kg: '58.5',
      created_at: '2026-12-04T07:00:00Z',
      updated_at: '2026-12-04T07:00:00Z',
    })
    assert.equal(weight.id, '7')
    assert.equal(weight.weightKg, 58.5)
    assert.ok(weight.createdAt > 0)

    assert.equal(
      mapTargetWeightFromDto({
        target_weight_kg: '62.0',
        updated_at: '2026-12-04T07:00:00Z',
      }),
      62,
    )
    assert.equal(
      mapTargetWeightFromDto({
        target_weight_kg: null,
        updated_at: '2026-12-04T07:00:00Z',
      }),
      null,
    )

    const workout = mapWorkoutSessionFromDto({
      id: 11,
      date: '2026-12-12',
      workout_type: 'Upper Body',
      notes: '',
      created_at: '2026-12-12T09:00:00Z',
      updated_at: '2026-12-12T09:00:00Z',
      exercises: [
        {
          id: 101,
          name: 'Pull Ups',
          sets: 4,
          reps: 8,
          weight_kg: null,
          order: 0,
        },
        {
          id: 102,
          name: 'Bench Press',
          sets: 3,
          reps: 6,
          weight_kg: '60.5',
          order: 1,
        },
      ],
    })
    assert.equal(workout.id, '11')
    assert.equal(workout.workoutType, 'Upper Body')
    assert.equal(workout.exercises[0].weightKg, null)
    assert.equal(workout.exercises[1].weightKg, 60.5)

    assert.deepEqual(
      mapWorkoutInputToDto({
        date: '2026-12-12',
        workoutType: ' Push ',
        exercises: [{ name: ' Dips ', sets: 3, reps: 10, weightKg: 12.25 }],
      }),
      {
        date: '2026-12-12',
        workout_type: 'Push',
        exercises: [{ name: 'Dips', sets: 3, reps: 10, weight_kg: 12.3, order: 0 }],
      },
    )

    const football = mapFootballSessionFromDto({
      id: 3,
      date: '2026-12-14',
      duration_minutes: 90,
      session_type: 'Match',
      notes: '',
      created_at: '2026-12-14T18:00:00Z',
      updated_at: '2026-12-14T18:00:00Z',
    })
    assert.equal(football.id, '3')
    assert.equal(football.durationMinutes, 90)
    assert.equal(football.sessionType, 'Match')
  })

  it('maps learning subjects, study sessions, and flattened journal reflections', () => {
    const subject = mapSubjectFromDto({
      id: 5,
      name: 'Backend',
      description: 'Django & Postgres',
      accent_color: 'indigo',
      weekly_goal_hours: '8.5',
      is_active: true,
      created_at: '2026-12-01T10:00:00Z',
      updated_at: '2026-12-01T10:00:00Z',
    })
    assert.equal(subject.id, '5')
    assert.equal(subject.weeklyGoalHours, 8.5)

    const studySession = mapStudySessionFromDto({
      id: 19,
      subject: 5,
      subject_name: 'Backend',
      subject_accent_color: 'indigo',
      topic: 'DRF Serializers',
      date: '2026-12-15',
      duration_minutes: 75,
      notes: 'Nested writes',
      created_at: '2026-12-15T12:00:00Z',
      updated_at: '2026-12-15T12:00:00Z',
    })
    assert.equal(studySession.id, '19')
    assert.equal(studySession.subjectId, '5')
    assert.equal(studySession.durationMinutes, 75)

    const entry = mapJournalEntryFromDto({
      id: 88,
      date: '2026-12-15',
      title: 'Steady progress',
      content: 'Migrated adapters cleanly.',
      mood: 'Focused',
      tags: ['django', 'react'],
      went_well: 'Clean serializers',
      could_improve: 'Faster breaks',
      learned: 'DRF Decimal strings',
      grateful_for: 'Clear tests',
      tomorrow_priority: 'Final check',
      created_at: '2026-12-15T20:00:00Z',
      updated_at: '2026-12-15T21:00:00Z',
    })
    assert.equal(entry.id, '88')
    assert.equal(entry.reflections.wentWell, 'Clean serializers')
    assert.equal(entry.reflections.tomorrowPriority, 'Final check')

    assert.deepEqual(
      mapJournalInputToDto({
        date: '2026-12-15',
        title: '  Summary  ',
        content: '  Body ',
        mood: null,
        tags: ['notes'],
        reflections: {
          wentWell: ' A ',
          couldImprove: ' B ',
          learned: ' C ',
          gratefulFor: ' D ',
          tomorrowPriority: ' E ',
        },
      }),
      {
        date: '2026-12-15',
        title: 'Summary',
        content: 'Body',
        mood: null,
        tags: ['notes'],
        went_well: 'A',
        could_improve: 'B',
        learned: 'C',
        grateful_for: 'D',
        tomorrow_priority: 'E',
      },
    )
  })
})

describe('fetchAllPages pagination client', () => {
  it('follows DRF pagination next links and sends Authorization header', async () => {
    const memStorage = new MemoryStorage()
    memStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'test-token-123')
    // @ts-expect-error minimal browser global for client helper
    globalThis.window = { localStorage: memStorage }

    const requestedUrls: string[] = []
    const authHeaders: Array<string | null> = []

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      requestedUrls.push(url)
      const headers = new Headers(init?.headers)
      authHeaders.push(headers.get('Authorization'))

      if (url.endsWith('/habits/?page_size=200')) {
        return new Response(
          JSON.stringify({
            count: 3,
            next: 'http://localhost:8000/api/habits/?page=2&page_size=200',
            previous: null,
            results: [{ id: 1 }, { id: 2 }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      return new Response(
        JSON.stringify({
          count: 3,
          next: null,
          previous: 'http://localhost:8000/api/habits/',
          results: [{ id: 3 }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }) as typeof fetch

    const items = await fetchAllPages<{ id: number }>('/habits/')
    assert.deepEqual(
      items.map((item) => item.id),
      [1, 2, 3],
    )
    assert.deepEqual(requestedUrls, [
      'http://localhost:8000/api/habits/?page_size=200',
      'http://localhost:8000/api/habits/?page=2&page_size=200',
    ])
    assert.deepEqual(authHeaders, [
      'Token test-token-123',
      'Token test-token-123',
    ])
  })
})

describe('localMigration dependency order, retry safety, and user isolation', () => {
  function seedSampleLocalStorage(storage: MemoryStorage) {
    storage.setItem(
      'levelup.habits.v1',
      JSON.stringify([
        {
          id: 'habit-old-1',
          title: 'Python Practice',
          category: 'Learning',
          tag: 'Python',
          durationLabel: '45 min',
        },
      ]),
    )
    storage.setItem(
      'levelup.habitHistory.v1',
      JSON.stringify({
        '2026-12-10': ['habit-old-1'],
      }),
    )
    storage.setItem(
      'levelup.learning.subjects.v1',
      JSON.stringify([
        {
          id: 'subj-old-python',
          name: 'Python',
          description: 'Core Python',
          weeklyGoalHours: 6,
          accentColor: 'indigo',
        },
      ]),
    )
    storage.setItem(
      'levelup.learning.sessions.v1',
      JSON.stringify([
        {
          id: 'study-old-1',
          subjectId: 'subj-old-python',
          topic: 'Asyncio',
          date: '2026-12-11',
          durationMinutes: 60,
          notes: 'Event loop',
          createdAt: 1000,
        },
        {
          id: 'study-old-2',
          subjectId: 'subj-old-python',
          topic: 'Typing',
          date: '2026-12-12',
          durationMinutes: 45,
          notes: '',
          createdAt: 2000,
        },
      ]),
    )
    storage.setItem(
      'levelup.fitness.weights.v1',
      JSON.stringify([
        {
          id: 'w-old-1',
          date: '2026-12-04',
          weightKg: 58.5,
          createdAt: 1000,
        },
      ]),
    )
    storage.setItem('levelup.fitness.targetWeight.v1', JSON.stringify(62))
    storage.setItem(
      'levelup.fitness.workouts.v1',
      JSON.stringify([
        {
          id: 'wo-old-1',
          date: '2026-12-12',
          workoutType: 'Strength',
          exercises: [{ id: 'ex-1', name: 'Squat', sets: 3, reps: 8, weightKg: 70 }],
          createdAt: 1000,
        },
      ]),
    )
    storage.setItem(
      'levelup.fitness.football.v1',
      JSON.stringify([
        {
          id: 'fb-old-1',
          date: '2026-12-13',
          durationMinutes: 90,
          sessionType: 'Match',
          createdAt: 1000,
        },
      ]),
    )
    storage.setItem(
      'levelup.journal.entries.v1',
      JSON.stringify([
        {
          id: 'j-old-1',
          date: '2026-12-14',
          title: 'Milestone',
          content: 'Backend live',
          mood: 'Motivated',
          tags: ['backend'],
          reflections: {
            wentWell: 'Tests passed',
            couldImprove: '',
            learned: '',
            gratefulFor: '',
            tomorrowPriority: '',
          },
          createdAt: 1000,
          updatedAt: 1000,
        },
      ]),
    )
  }

  it('does not seed defaults on empty storage', () => {
    const storage = new MemoryStorage()
    const snapshot = readExistingLocalData(storage)
    const summary = summarizeLocalData(snapshot)
    assert.equal(summary.totalItems, 0)
    assert.equal(storage.length, 0)
  })

  it('imports in dependency order, retries mid-failure without duplicates, and isolates per-user flags', async () => {
    const storage = new MemoryStorage()
    seedSampleLocalStorage(storage)

    const callOrder: string[] = []
    let failOnStudySessionTwo = true
    let createdHabitCounter = 100
    let createdSubjectCounter = 200
    let createdStudyCalls = 0
    let createdWeightCalls = 0
    let createdWorkoutCalls = 0
    let createdFootballCalls = 0
    let createdJournalCalls = 0
    const completionPairs: Array<{ habitId: string; date: string }> = []
    const studySubjectIdsUsed: string[] = []

    const deps: MigrationDependencies = {
      fetchHabits: async () => [],
      createHabit: async (input) => {
        callOrder.push(`habit:${input.title}`)
        createdHabitCounter += 1
        return {
          id: String(createdHabitCounter),
          title: input.title,
          category: input.category,
          tag: input.tag ?? input.category,
          durationLabel: input.durationLabel ?? '',
        }
      },
      setHabitCompletion: async (habitId, date) => {
        callOrder.push(`completion:${habitId}:${date}`)
        completionPairs.push({ habitId, date })
      },
      fetchSubjects: async () => [],
      createSubject: async (input) => {
        callOrder.push(`subject:${input.name}`)
        createdSubjectCounter += 1
        return {
          id: String(createdSubjectCounter),
          name: input.name,
          description: input.description ?? '',
          weeklyGoalHours: input.weeklyGoalHours,
          accentColor: input.accentColor ?? 'indigo',
        }
      },
      createStudySession: async (input) => {
        callOrder.push(`study:${input.topic}`)
        if (failOnStudySessionTwo && input.topic === 'Typing') {
          throw new Error('Simulated temporary network outage')
        }
        createdStudyCalls += 1
        studySubjectIdsUsed.push(input.subjectId)
        return {
          id: `srv-study-${createdStudyCalls}`,
          subjectId: input.subjectId,
          topic: input.topic,
          date: input.date,
          durationMinutes: input.durationMinutes,
          notes: input.notes ?? '',
          createdAt: Date.now(),
        }
      },
      createWeightEntry: async (input) => {
        callOrder.push('weight')
        createdWeightCalls += 1
        return {
          id: `srv-w-${createdWeightCalls}`,
          date: input.date,
          weightKg: input.weightKg,
          createdAt: Date.now(),
        }
      },
      updateTargetWeight: async (targetKg) => {
        callOrder.push('targetWeight')
        return targetKg
      },
      createWorkoutSession: async (input) => {
        callOrder.push('workout')
        createdWorkoutCalls += 1
        return {
          id: `srv-wo-${createdWorkoutCalls}`,
          date: input.date,
          workoutType: input.workoutType,
          exercises: [],
          createdAt: Date.now(),
        }
      },
      createFootballSession: async (input) => {
        callOrder.push('football')
        createdFootballCalls += 1
        return {
          id: `srv-fb-${createdFootballCalls}`,
          date: input.date,
          durationMinutes: input.durationMinutes,
          sessionType: input.sessionType,
          createdAt: Date.now(),
        }
      },
      createJournalEntry: async (input) => {
        callOrder.push('journal')
        createdJournalCalls += 1
        return {
          id: `srv-j-${createdJournalCalls}`,
          date: input.date,
          title: input.title,
          content: input.content,
          mood: input.mood,
          tags: input.tags,
          reflections: input.reflections,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
      },
    }

    // First attempt fails mid-way on study session #2
    const firstResult = await runLocalDataMigration(1, deps, storage)
    assert.equal(firstResult.success, false)
    assert.match(firstResult.errorMessage ?? '', /Simulated temporary network outage/)
    assert.equal(firstResult.state.completed, false)
    // Original localStorage records MUST still exist after failed import
    assert.ok(storage.getItem('levelup.journal.entries.v1') !== null)
    assert.ok(storage.getItem('levelup.habits.v1') !== null)
    // Checkpoint kept mapped habit ID and subject ID plus first study session
    assert.equal(firstResult.state.habitIdMap['habit-old-1'], '101')
    assert.equal(firstResult.state.subjectIdMap['subj-old-python'], '201')
    assert.deepEqual(firstResult.state.migratedStudySessionIds, ['study-old-1'])

    // Retry for same user succeeds and does NOT duplicate habit, completion, subject, or study-old-1
    failOnStudySessionTwo = false
    const retryResult = await runLocalDataMigration(1, deps, storage)
    assert.equal(retryResult.success, true)
    assert.equal(retryResult.state.completed, true)
    assert.equal(createdHabitCounter, 101)
    assert.equal(createdSubjectCounter, 201)
    assert.equal(createdStudyCalls, 2)
    assert.equal(createdWeightCalls, 1)
    assert.equal(createdWorkoutCalls, 1)
    assert.equal(createdFootballCalls, 1)
    assert.equal(createdJournalCalls, 1)
    assert.deepEqual(completionPairs, [{ habitId: '101', date: '2026-12-10' }])
    assert.deepEqual(studySubjectIdsUsed, ['201', '201'])

    // Dependency order check across initial + retry calls
    assert.deepEqual(callOrder, [
      'habit:Python Practice',
      'completion:101:2026-12-10',
      'subject:Python',
      'study:Asyncio',
      'study:Typing', // failed on attempt 1
      'study:Typing', // resumed cleanly on retry
      'weight',
      'targetWeight',
      'workout',
      'football',
      'journal',
    ])

    // Re-running migration for user 1 is a no-op
    const repeatResult = await runLocalDataMigration(1, deps, storage)
    assert.equal(repeatResult.success, true)
    assert.equal(repeatResult.importedCount, 0)

    // User 2 has independent checkpoint state (has not migrated yet)
    assert.equal(loadMigrationCheckpoint(2, storage).completed, false)

    // Explicit clear removes tracker keys only after confirmation
    clearMigratedLocalTrackerData(storage)
    assert.equal(storage.getItem('levelup.habits.v1'), null)
    assert.equal(storage.getItem('levelup.journal.entries.v1'), null)
    // Migration checkpoint for user 1 remains preserved
    assert.equal(loadMigrationCheckpoint(1, storage).completed, true)
  })
})
