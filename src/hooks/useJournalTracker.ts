import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import {
  createJournalEntryApi,
  deleteJournalEntryApi,
  fetchJournalEntries,
  updateJournalEntryApi,
} from '../api/journalApi'
import type {
  JournalEntry,
  JournalEntryInput,
  JournalReflections,
} from '../types/journal'
import { shiftDateKey } from '../utils/date'

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function hasAnyReflection(reflections: JournalReflections): boolean {
  return Object.values(reflections).some((value) => value.trim().length > 0)
}

function compareEntriesDesc(a: JournalEntry, b: JournalEntry): number {
  if (a.date !== b.date) {
    return b.date.localeCompare(a.date)
  }
  return b.updatedAt - a.updatedAt
}

export function useJournalTracker(todayKey: string) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loadAbortRef = useRef<AbortController | null>(null)

  const clearError = useCallback(() => setError(null), [])

  const refresh = useCallback(async () => {
    loadAbortRef.current?.abort()
    const controller = new AbortController()
    loadAbortRef.current = controller
    setIsLoading(true)
    try {
      const loadedEntries = await fetchJournalEntries(controller.signal)
      if (controller.signal.aborted) return
      setEntries(loadedEntries)
      setError(null)
    } catch (err: unknown) {
      if (controller.signal.aborted) return
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(
        getErrorMessage(err, 'Failed to load journal entries from server.'),
      )
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadAbortRef.current = controller

    fetchJournalEntries(controller.signal)
      .then((loadedEntries) => {
        if (controller.signal.aborted) return
        setEntries(loadedEntries)
        setError(null)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(
          getErrorMessage(err, 'Failed to load journal entries from server.'),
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
  }, [])

  const addEntry = useCallback(
    async (input: JournalEntryInput): Promise<JournalEntry | null> => {
      const title = input.title.trim()
      const content = input.content.trim()
      if (!input.date || !title || (!content && !hasAnyReflection(input.reflections))) {
        return null
      }
      setError(null)
      try {
        const created = await createJournalEntryApi(input)
        setEntries((prev) => [...prev, created])
        return created
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to save journal entry.'))
        return null
      }
    },
    [],
  )

  const updateEntry = useCallback(
    async (id: string, input: JournalEntryInput): Promise<boolean> => {
      const title = input.title.trim()
      const content = input.content.trim()
      if (!input.date || !title || (!content && !hasAnyReflection(input.reflections))) {
        return false
      }
      setError(null)
      try {
        const updated = await updateJournalEntryApi(id, input)
        setEntries((prev) =>
          prev.map((entry) => (entry.id === id ? updated : entry)),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update journal entry.'))
        return false
      }
    },
    [],
  )

  const deleteEntry = useCallback(async (id: string): Promise<boolean> => {
    setError(null)
    try {
      await deleteJournalEntryApi(id)
      setEntries((prev) => prev.filter((entry) => entry.id !== id))
      return true
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete journal entry.'))
      return false
    }
  }, [])

  const entriesDesc = useMemo(
    () => [...entries].sort(compareEntriesDesc),
    [entries],
  )

  const latestEntry = entriesDesc[0] ?? null

  const entryCountByDate = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const entry of entries) {
      counts[entry.date] = (counts[entry.date] ?? 0) + 1
    }
    return counts
  }, [entries])

  const allTags = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of entries) {
      for (const tag of entry.tags) {
        const lower = tag.toLowerCase()
        if (!map.has(lower)) {
          map.set(lower, tag)
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b))
  }, [entries])

  const entriesThisWeekCount = useMemo(() => {
    const windowStart = shiftDateKey(todayKey, -6)
    return entries.filter(
      (entry) => entry.date >= windowStart && entry.date <= todayKey,
    ).length
  }, [entries, todayKey])

  return {
    entriesDesc,
    totalEntries: entries.length,
    latestEntry,
    entryCountByDate,
    allTags,
    entriesThisWeekCount,
    isLoading,
    error,
    clearError,
    refresh,
    addEntry,
    updateEntry,
    deleteEntry,
  }
}
