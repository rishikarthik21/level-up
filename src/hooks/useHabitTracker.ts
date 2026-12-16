import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import {
  createHabitApi,
  deleteHabitApi,
  fetchHabitCompletions,
  fetchHabits,
  setHabitCompletionApi,
  updateHabitApi,
} from '../api/habitsApi'
import type { HabitHistory, HabitInput, HabitItem } from '../types/dashboard'
import { getLocalDateKey } from '../utils/date'

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

function applyToggleToHistory(
  prev: HabitHistory,
  habitId: string,
  dateKey: string,
  completed: boolean,
): HabitHistory {
  const currentIds = prev[dateKey] ?? []
  const exists = currentIds.includes(habitId)

  if (completed && exists) return prev
  if (!completed && !exists) return prev

  const nextIds = completed
    ? [...currentIds, habitId]
    : currentIds.filter((id) => id !== habitId)

  if (nextIds.length === 0) {
    const nextHistory = { ...prev }
    delete nextHistory[dateKey]
    return nextHistory
  }

  return {
    ...prev,
    [dateKey]: nextIds,
  }
}

async function loadHabitSnapshot(signal?: AbortSignal) {
  const [habits, history] = await Promise.all([
    fetchHabits(signal),
    fetchHabitCompletions(signal),
  ])
  return { habits, history }
}

export function useHabitTracker() {
  const [habits, setHabits] = useState<HabitItem[]>([])
  const [history, setHistory] = useState<HabitHistory>({})
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey())
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loadAbortRef = useRef<AbortController | null>(null)

  const clearError = useCallback(() => setError(null), [])

  const applyLoadResult = useCallback(
    (snapshot: { habits: HabitItem[]; history: HabitHistory }) => {
      setHabits(snapshot.habits)
      setHistory(snapshot.history)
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
      const snapshot = await loadHabitSnapshot(controller.signal)
      if (controller.signal.aborted) return
      applyLoadResult(snapshot)
    } catch (err: unknown) {
      if (controller.signal.aborted) return
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(getErrorMessage(err, 'Failed to load habits from server.'))
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [applyLoadResult])

  useEffect(() => {
    const controller = new AbortController()
    loadAbortRef.current = controller

    loadHabitSnapshot(controller.signal)
      .then((snapshot) => {
        if (controller.signal.aborted) return
        applyLoadResult(snapshot)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(getErrorMessage(err, 'Failed to load habits from server.'))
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

  useEffect(() => {
    const syncDateKey = () => {
      const current = getLocalDateKey()
      setTodayKey((prev) => (prev === current ? prev : current))
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDateKey()
      }
    }

    window.addEventListener('focus', syncDateKey)
    document.addEventListener('visibilitychange', handleVisibility)
    const intervalId = window.setInterval(syncDateKey, 30_000)

    return () => {
      window.removeEventListener('focus', syncDateKey)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.clearInterval(intervalId)
    }
  }, [])

  const habitIdSet = useMemo(
    () => new Set(habits.map((habit) => habit.id)),
    [habits],
  )

  const getCompletedIdsForDate = useCallback(
    (dateKey: string): string[] => {
      const recorded = history[dateKey] ?? []
      return recorded.filter((id) => habitIdSet.has(id))
    },
    [history, habitIdSet],
  )

  const toggleHabitCompletion = useCallback(
    async (habitId: string, dateKey: string = todayKey): Promise<boolean> => {
      const currentlyCompleted = (history[dateKey] ?? []).includes(habitId)
      const nextCompleted = !currentlyCompleted

      setError(null)
      setHistory((prev) =>
        applyToggleToHistory(prev, habitId, dateKey, nextCompleted),
      )

      try {
        await setHabitCompletionApi(habitId, dateKey, nextCompleted)
        return true
      } catch (err: unknown) {
        setHistory((prev) =>
          applyToggleToHistory(prev, habitId, dateKey, currentlyCompleted),
        )
        setError(getErrorMessage(err, 'Failed to update habit completion.'))
        return false
      }
    },
    [history, todayKey],
  )

  const addHabit = useCallback(async (input: HabitInput): Promise<boolean> => {
    if (!input.title.trim()) return false
    setError(null)
    try {
      const created = await createHabitApi(input)
      setHabits((prev) => [...prev, created])
      return true
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to create habit.'))
      return false
    }
  }, [])

  const updateHabit = useCallback(
    async (habitId: string, input: HabitInput): Promise<boolean> => {
      if (!input.title.trim()) return false
      setError(null)
      try {
        const updated = await updateHabitApi(habitId, input)
        setHabits((prev) =>
          prev.map((habit) => (habit.id === habitId ? updated : habit)),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update habit.'))
        return false
      }
    },
    [],
  )

  const deleteHabit = useCallback(async (habitId: string): Promise<boolean> => {
    setError(null)
    try {
      await deleteHabitApi(habitId)
      setHabits((prev) => prev.filter((habit) => habit.id !== habitId))
      setHistory((prev) => {
        let changed = false
        const next: HabitHistory = {}

        for (const [dateKey, ids] of Object.entries(prev)) {
          const filtered = ids.filter((id) => id !== habitId)
          if (filtered.length !== ids.length) {
            changed = true
          }
          if (filtered.length > 0) {
            next[dateKey] = filtered
          }
        }

        return changed ? next : prev
      })
      return true
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete habit.'))
      return false
    }
  }, [])

  const completedTodayIds = useMemo(
    () => getCompletedIdsForDate(todayKey),
    [getCompletedIdsForDate, todayKey],
  )

  return {
    habits,
    history,
    todayKey,
    isLoading,
    error,
    clearError,
    refresh,
    completedTodayIds,
    completedTodayCount: completedTodayIds.length,
    getCompletedIdsForDate,
    toggleHabitCompletion,
    addHabit,
    updateHabit,
    deleteHabit,
  }
}
