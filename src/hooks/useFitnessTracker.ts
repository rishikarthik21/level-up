import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../api/client'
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
} from '../api/fitnessApi'
import type {
  FootballSession,
  FootballSessionInput,
  WeightEntry,
  WeightEntryInput,
  WorkoutSession,
  WorkoutSessionInput,
} from '../types/fitness'
import { shiftDateKey } from '../utils/date'

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

function compareByDateAsc<T extends { date: string; createdAt: number }>(
  a: T,
  b: T,
): number {
  if (a.date !== b.date) {
    return a.date.localeCompare(b.date)
  }
  return a.createdAt - b.createdAt
}

function compareByDateDesc<T extends { date: string; createdAt: number }>(
  a: T,
  b: T,
): number {
  return compareByDateAsc(b, a)
}

function isWithinLastSevenDays(dateKey: string, todayKey: string): boolean {
  const windowStart = shiftDateKey(todayKey, -6)
  return dateKey >= windowStart && dateKey <= todayKey
}

async function loadFitnessSnapshot(signal?: AbortSignal) {
  const [weights, target, workouts, football] = await Promise.all([
    fetchWeightEntries(signal),
    fetchTargetWeight(signal),
    fetchWorkoutSessions(signal),
    fetchFootballSessions(signal),
  ])
  return { weights, target, workouts, football }
}

export function useFitnessTracker(todayKey: string) {
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([])
  const [targetWeightKg, setTargetWeightKg] = useState<number | null>(null)
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSession[]>([])
  const [footballSessions, setFootballSessions] = useState<FootballSession[]>(
    [],
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loadAbortRef = useRef<AbortController | null>(null)

  const clearError = useCallback(() => setError(null), [])

  const applyLoadResult = useCallback(
    (snapshot: {
      weights: WeightEntry[]
      target: number | null
      workouts: WorkoutSession[]
      football: FootballSession[]
    }) => {
      setWeightEntries(snapshot.weights)
      setTargetWeightKg(snapshot.target)
      setWorkoutSessions(snapshot.workouts)
      setFootballSessions(snapshot.football)
      setError(null)
    },
    [],
  )

  const refresh = useCallback(async () => {
    loadAbortRef.current?.abort()
    const controller = new AbortController()
    loadAbortRef.current = controller
    setIsLoading(true)
    try {
      const snapshot = await loadFitnessSnapshot(controller.signal)
      if (controller.signal.aborted) return
      applyLoadResult(snapshot)
    } catch (err: unknown) {
      if (controller.signal.aborted) return
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(getErrorMessage(err, 'Failed to load fitness data from server.'))
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [applyLoadResult])

  useEffect(() => {
    const controller = new AbortController()
    loadAbortRef.current = controller

    loadFitnessSnapshot(controller.signal)
      .then((snapshot) => {
        if (controller.signal.aborted) return
        applyLoadResult(snapshot)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(
          getErrorMessage(err, 'Failed to load fitness data from server.'),
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [applyLoadResult])

  // Weight actions
  const addWeightEntry = useCallback(
    async (input: WeightEntryInput): Promise<boolean> => {
      if (!input.date || !Number.isFinite(input.weightKg) || input.weightKg <= 0) {
        return false
      }
      setError(null)
      try {
        const created = await createWeightEntryApi(input)
        setWeightEntries((prev) => [...prev, created])
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to save weight entry.'))
        return false
      }
    },
    [],
  )

  const updateWeightEntry = useCallback(
    async (id: string, input: WeightEntryInput): Promise<boolean> => {
      if (!input.date || !Number.isFinite(input.weightKg) || input.weightKg <= 0) {
        return false
      }
      setError(null)
      try {
        const updated = await updateWeightEntryApi(id, input)
        setWeightEntries((prev) =>
          prev.map((entry) => (entry.id === id ? updated : entry)),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update weight entry.'))
        return false
      }
    },
    [],
  )

  const deleteWeightEntry = useCallback(async (id: string): Promise<boolean> => {
    setError(null)
    try {
      await deleteWeightEntryApi(id)
      setWeightEntries((prev) => prev.filter((entry) => entry.id !== id))
      return true
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete weight entry.'))
      return false
    }
  }, [])

  const updateTargetWeight = useCallback(
    async (targetKg: number | null): Promise<boolean> => {
      if (
        targetKg !== null &&
        (!Number.isFinite(targetKg) || targetKg <= 0)
      ) {
        return false
      }
      setError(null)
      try {
        const saved = await updateTargetWeightApi(targetKg)
        setTargetWeightKg(saved)
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update target weight.'))
        return false
      }
    },
    [],
  )

  // Workout actions
  const addWorkoutSession = useCallback(
    async (input: WorkoutSessionInput): Promise<boolean> => {
      if (!input.date || !input.workoutType.trim() || input.exercises.length === 0) {
        return false
      }
      setError(null)
      try {
        const created = await createWorkoutSessionApi(input)
        setWorkoutSessions((prev) => [...prev, created])
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to save workout session.'))
        return false
      }
    },
    [],
  )

  const updateWorkoutSession = useCallback(
    async (id: string, input: WorkoutSessionInput): Promise<boolean> => {
      if (!input.date || !input.workoutType.trim() || input.exercises.length === 0) {
        return false
      }
      setError(null)
      try {
        const updated = await updateWorkoutSessionApi(id, input)
        setWorkoutSessions((prev) =>
          prev.map((session) => (session.id === id ? updated : session)),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update workout session.'))
        return false
      }
    },
    [],
  )

  const deleteWorkoutSession = useCallback(
    async (id: string): Promise<boolean> => {
      setError(null)
      try {
        await deleteWorkoutSessionApi(id)
        setWorkoutSessions((prev) => prev.filter((session) => session.id !== id))
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to delete workout session.'))
        return false
      }
    },
    [],
  )

  // Football actions
  const addFootballSession = useCallback(
    async (input: FootballSessionInput): Promise<boolean> => {
      if (
        !input.date ||
        !input.sessionType.trim() ||
        !Number.isFinite(input.durationMinutes) ||
        input.durationMinutes <= 0
      ) {
        return false
      }
      setError(null)
      try {
        const created = await createFootballSessionApi(input)
        setFootballSessions((prev) => [...prev, created])
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to save football session.'))
        return false
      }
    },
    [],
  )

  const updateFootballSession = useCallback(
    async (id: string, input: FootballSessionInput): Promise<boolean> => {
      if (
        !input.date ||
        !input.sessionType.trim() ||
        !Number.isFinite(input.durationMinutes) ||
        input.durationMinutes <= 0
      ) {
        return false
      }
      setError(null)
      try {
        const updated = await updateFootballSessionApi(id, input)
        setFootballSessions((prev) =>
          prev.map((session) => (session.id === id ? updated : session)),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update football session.'))
        return false
      }
    },
    [],
  )

  const deleteFootballSession = useCallback(
    async (id: string): Promise<boolean> => {
      setError(null)
      try {
        await deleteFootballSessionApi(id)
        setFootballSessions((prev) => prev.filter((session) => session.id !== id))
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to delete football session.'))
        return false
      }
    },
    [],
  )

  // Derived sorted lists & summaries
  const weightEntriesAsc = useMemo(
    () => [...weightEntries].sort(compareByDateAsc),
    [weightEntries],
  )

  const weightEntriesDesc = useMemo(
    () => [...weightEntries].sort(compareByDateDesc),
    [weightEntries],
  )

  const latestWeightEntry = weightEntriesDesc[0] ?? null
  const previousWeightEntry = weightEntriesDesc[1] ?? null
  const weightDeltaKg =
    latestWeightEntry && previousWeightEntry
      ? Number(
          (latestWeightEntry.weightKg - previousWeightEntry.weightKg).toFixed(
            1,
          ),
        )
      : null

  const workoutSessionsDesc = useMemo(
    () => [...workoutSessions].sort(compareByDateDesc),
    [workoutSessions],
  )

  const weeklyWorkoutCount = useMemo(
    () =>
      workoutSessions.filter((session) =>
        isWithinLastSevenDays(session.date, todayKey),
      ).length,
    [workoutSessions, todayKey],
  )

  const footballSessionsDesc = useMemo(
    () => [...footballSessions].sort(compareByDateDesc),
    [footballSessions],
  )

  const weeklyFootballSessions = useMemo(
    () =>
      footballSessions.filter((session) =>
        isWithinLastSevenDays(session.date, todayKey),
      ),
    [footballSessions, todayKey],
  )

  const weeklyFootballCount = weeklyFootballSessions.length
  const weeklyFootballMinutes = useMemo(
    () =>
      weeklyFootballSessions.reduce(
        (sum, session) => sum + session.durationMinutes,
        0,
      ),
    [weeklyFootballSessions],
  )

  return {
    weightEntriesAsc,
    weightEntriesDesc,
    latestWeightEntry,
    previousWeightEntry,
    weightDeltaKg,
    targetWeightKg,
    workoutSessionsDesc,
    weeklyWorkoutCount,
    footballSessionsDesc,
    weeklyFootballCount,
    weeklyFootballMinutes,
    isLoading,
    error,
    clearError,
    refresh,
    addWeightEntry,
    updateWeightEntry,
    deleteWeightEntry,
    updateTargetWeight,
    addWorkoutSession,
    updateWorkoutSession,
    deleteWorkoutSession,
    addFootballSession,
    updateFootballSession,
    deleteFootballSession,
  }
}
