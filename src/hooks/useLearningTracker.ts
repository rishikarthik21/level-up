import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import {
  createStudySessionApi,
  createSubjectApi,
  deleteStudySessionApi,
  deleteSubjectApi,
  fetchStudySessions,
  fetchSubjects,
  updateStudySessionApi,
  updateSubjectApi,
} from '../api/learningApi'
import type {
  LearningSubject,
  LearningSubjectInput,
  StudyChartPoint,
  StudySession,
  StudySessionInput,
  SubjectAccentColor,
  SubjectProgress,
} from '../types/learning'
import {
  formatMonthDayShort,
  formatWeekdayShort,
  getRecentDateKeys,
  shiftDateKey,
} from '../utils/date'

const ACCENT_CYCLE: SubjectAccentColor[] = [
  'indigo',
  'violet',
  'sky',
  'emerald',
]

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

function roundHours(totalMinutes: number): number {
  return Math.round((totalMinutes / 60) * 10) / 10
}

function compareSessionsDesc(a: StudySession, b: StudySession): number {
  if (a.date !== b.date) {
    return b.date.localeCompare(a.date)
  }
  return b.createdAt - a.createdAt
}

function isWithinDays(
  dateKey: string,
  todayKey: string,
  daysCount: number,
): boolean {
  const startKey = shiftDateKey(todayKey, -(daysCount - 1))
  return dateKey >= startKey && dateKey <= todayKey
}

function buildChartSeries(
  dateKeys: string[],
  sessions: StudySession[],
  subjectMap: Record<string, LearningSubject>,
  labelMode: 'weekday' | 'monthDay',
): StudyChartPoint[] {
  const grouped = new Map<string, StudySession[]>()
  for (const session of sessions) {
    const existing = grouped.get(session.date)
    if (existing) {
      existing.push(session)
    } else {
      grouped.set(session.date, [session])
    }
  }

  return dateKeys.map((dateKey) => {
    const daySessions = grouped.get(dateKey) ?? []
    const minutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0)
    const subjectNames = Array.from(
      new Set(
        daySessions
          .map((s) => subjectMap[s.subjectId]?.name)
          .filter((name): name is string => Boolean(name)),
      ),
    )

    return {
      date: dateKey,
      label:
        labelMode === 'weekday'
          ? formatWeekdayShort(dateKey)
          : formatMonthDayShort(dateKey),
      hours: roundHours(minutes),
      minutes,
      topicsSummary:
        subjectNames.length > 0
          ? subjectNames.join(' · ')
          : 'No study sessions',
    }
  })
}

async function loadLearningSnapshot(signal?: AbortSignal) {
  const [subjects, sessions] = await Promise.all([
    fetchSubjects(signal),
    fetchStudySessions(signal),
  ])
  return { subjects, sessions }
}

export function useLearningTracker(todayKey: string) {
  const [subjects, setSubjects] = useState<LearningSubject[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loadAbortRef = useRef<AbortController | null>(null)

  const clearError = useCallback(() => setError(null), [])

  const applyLoadResult = useCallback(
    (snapshot: { subjects: LearningSubject[]; sessions: StudySession[] }) => {
      setSubjects(snapshot.subjects)
      setSessions(snapshot.sessions)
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
      const snapshot = await loadLearningSnapshot(controller.signal)
      if (controller.signal.aborted) return
      applyLoadResult(snapshot)
    } catch (err: unknown) {
      if (controller.signal.aborted) return
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(
        getErrorMessage(err, 'Failed to load learning data from server.'),
      )
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [applyLoadResult])

  useEffect(() => {
    const controller = new AbortController()
    loadAbortRef.current = controller

    loadLearningSnapshot(controller.signal)
      .then((snapshot) => {
        if (controller.signal.aborted) return
        applyLoadResult(snapshot)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(
          getErrorMessage(err, 'Failed to load learning data from server.'),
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

  const addSubject = useCallback(
    async (input: LearningSubjectInput): Promise<boolean> => {
      if (!input.name.trim() || !Number.isFinite(input.weeklyGoalHours)) {
        return false
      }
      setError(null)
      try {
        const created = await createSubjectApi({
          ...input,
          accentColor:
            input.accentColor ??
            ACCENT_CYCLE[subjects.length % ACCENT_CYCLE.length],
        })
        setSubjects((prev) => [...prev, created])
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to create subject.'))
        return false
      }
    },
    [subjects.length],
  )

  const updateSubject = useCallback(
    async (subjectId: string, input: LearningSubjectInput): Promise<boolean> => {
      if (!input.name.trim() || !Number.isFinite(input.weeklyGoalHours)) {
        return false
      }
      setError(null)
      try {
        const updated = await updateSubjectApi(subjectId, input)
        setSubjects((prev) =>
          prev.map((subject) =>
            subject.id === subjectId ? updated : subject,
          ),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update subject.'))
        return false
      }
    },
    [],
  )

  const deleteSubject = useCallback(
    async (subjectId: string): Promise<boolean> => {
      setError(null)
      try {
        await deleteSubjectApi(subjectId)
        setSubjects((prev) =>
          prev.filter((subject) => subject.id !== subjectId),
        )
        setSessions((prev) =>
          prev.filter((session) => session.subjectId !== subjectId),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to delete subject.'))
        return false
      }
    },
    [],
  )

  const addSession = useCallback(
    async (input: StudySessionInput): Promise<boolean> => {
      if (
        !input.subjectId ||
        !input.topic.trim() ||
        !input.date ||
        !Number.isFinite(input.durationMinutes) ||
        input.durationMinutes <= 0
      ) {
        return false
      }
      setError(null)
      try {
        const created = await createStudySessionApi(input)
        setSessions((prev) => [...prev, created])
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to save study session.'))
        return false
      }
    },
    [],
  )

  const updateSession = useCallback(
    async (sessionId: string, input: StudySessionInput): Promise<boolean> => {
      if (
        !input.subjectId ||
        !input.topic.trim() ||
        !input.date ||
        !Number.isFinite(input.durationMinutes) ||
        input.durationMinutes <= 0
      ) {
        return false
      }
      setError(null)
      try {
        const updated = await updateStudySessionApi(sessionId, input)
        setSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? updated : session,
          ),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to update study session.'))
        return false
      }
    },
    [],
  )

  const deleteSession = useCallback(
    async (sessionId: string): Promise<boolean> => {
      setError(null)
      try {
        await deleteStudySessionApi(sessionId)
        setSessions((prev) =>
          prev.filter((session) => session.id !== sessionId),
        )
        return true
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to delete study session.'))
        return false
      }
    },
    [],
  )

  const subjectMap = useMemo(() => {
    const map: Record<string, LearningSubject> = {}
    for (const subject of subjects) {
      map[subject.id] = subject
    }
    return map
  }, [subjects])

  const sessionsDesc = useMemo(
    () => [...sessions].sort(compareSessionsDesc),
    [sessions],
  )

  const sessionsAsc = useMemo(
    () => [...sessionsDesc].reverse(),
    [sessionsDesc],
  )

  const hoursToday = useMemo(() => {
    const minutes = sessions
      .filter((s) => s.date === todayKey)
      .reduce((sum, s) => sum + s.durationMinutes, 0)
    return roundHours(minutes)
  }, [sessions, todayKey])

  const weeklySessions = useMemo(
    () => sessions.filter((s) => isWithinDays(s.date, todayKey, 7)),
    [sessions, todayKey],
  )

  const monthlySessions = useMemo(
    () => sessions.filter((s) => isWithinDays(s.date, todayKey, 30)),
    [sessions, todayKey],
  )

  const hoursThisWeek = useMemo(
    () =>
      roundHours(
        weeklySessions.reduce((sum, s) => sum + s.durationMinutes, 0),
      ),
    [weeklySessions],
  )

  const hoursThisMonth = useMemo(
    () =>
      roundHours(
        monthlySessions.reduce((sum, s) => sum + s.durationMinutes, 0),
      ),
    [monthlySessions],
  )

  const weeklyGoalHours = useMemo(
    () =>
      Math.round(
        subjects.reduce((sum, s) => sum + s.weeklyGoalHours, 0) * 10,
      ) / 10,
    [subjects],
  )

  const subjectProgress = useMemo<SubjectProgress[]>(() => {
    return subjects.map((subject) => {
      const weeklyForSubject = weeklySessions.filter(
        (s) => s.subjectId === subject.id,
      )
      const weeklyMinutes = weeklyForSubject.reduce(
        (sum, s) => sum + s.durationMinutes,
        0,
      )
      const totalMinutes = sessions
        .filter((s) => s.subjectId === subject.id)
        .reduce((sum, s) => sum + s.durationMinutes, 0)

      const hoursWeek = roundHours(weeklyMinutes)
      const progressPercent =
        subject.weeklyGoalHours > 0
          ? Math.min(
              100,
              Math.round((hoursWeek / subject.weeklyGoalHours) * 100),
            )
          : 0

      return {
        subject,
        hoursThisWeek: hoursWeek,
        totalHours: roundHours(totalMinutes),
        sessionCountThisWeek: weeklyForSubject.length,
        progressPercent,
      }
    })
  }, [sessions, subjects, weeklySessions])

  const weeklyChartData = useMemo(
    () =>
      buildChartSeries(
        getRecentDateKeys(todayKey, 7),
        sessions,
        subjectMap,
        'weekday',
      ),
    [sessions, subjectMap, todayKey],
  )

  const monthlyChartData = useMemo(
    () =>
      buildChartSeries(
        getRecentDateKeys(todayKey, 30),
        sessions,
        subjectMap,
        'monthDay',
      ),
    [sessions, subjectMap, todayKey],
  )

  return {
    subjects,
    subjectMap,
    sessionsDesc,
    sessionsAsc,
    hoursToday,
    hoursThisWeek,
    hoursThisMonth,
    weeklyGoalHours,
    subjectProgress,
    weeklyChartData,
    monthlyChartData,
    isLoading,
    error,
    clearError,
    refresh,
    addSubject,
    updateSubject,
    deleteSubject,
    addSession,
    updateSession,
    deleteSession,
  }
}
