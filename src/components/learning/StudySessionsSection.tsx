import { useId, useMemo, useRef, useState } from 'react'
import { ArrowUpDown, Clock, Pencil, Plus } from 'lucide-react'
import type {
  LearningSubject,
  StudySession,
  StudySessionInput,
} from '../../types/learning'
import { formatDateKeyLong, formatDurationMinutes } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'
import { SUBJECT_BADGE_STYLES } from './subjectAccentStyles'

interface StudySessionsSectionProps {
  todayKey: string
  subjects: LearningSubject[]
  subjectMap: Record<string, LearningSubject>
  sessionsDesc: StudySession[]
  sessionsAsc: StudySession[]
  isFormOpen: boolean
  onOpenForm: () => void
  onCloseForm: () => void
  onAddSession: (input: StudySessionInput) => Promise<boolean> | boolean
  onUpdateSession: (id: string, input: StudySessionInput) => Promise<boolean> | boolean
  onDeleteSession: (id: string) => Promise<boolean> | boolean
  onGoToSubjects: () => void
}

export function StudySessionsSection({
  todayKey,
  subjects,
  subjectMap,
  sessionsDesc,
  sessionsAsc,
  isFormOpen,
  onOpenForm,
  onCloseForm,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onGoToSubjects,
}: StudySessionsSectionProps) {
  const formId = useId()
  const topicInputRef = useRef<HTMLInputElement>(null)

  const [editingSession, setEditingSession] = useState<StudySession | null>(
    null,
  )
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '')
  const [topic, setTopic] = useState('')
  const [dateValue, setDateValue] = useState(todayKey)
  const [hoursInput, setHoursInput] = useState('1')
  const [minutesInput, setMinutesInput] = useState('0')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')

  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [filterSubjectId, setFilterSubjectId] = useState<string>('all')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const effectiveSubjectId =
    subjectId && subjectMap[subjectId] ? subjectId : (subjects[0]?.id ?? '')

  const resetForm = () => {
    setEditingSession(null)
    setSubjectId(subjects[0]?.id ?? '')
    setTopic('')
    setDateValue(todayKey)
    setHoursInput('1')
    setMinutesInput('0')
    setNotes('')
    setFormError('')
    onCloseForm()
  }

  const startNewSession = () => {
    setEditingSession(null)
    setSubjectId(subjects[0]?.id ?? '')
    setTopic('')
    setDateValue(todayKey)
    setHoursInput('1')
    setMinutesInput('0')
    setNotes('')
    setFormError('')
    setConfirmDeleteId(null)
    onOpenForm()
  }

  const startEditSession = (session: StudySession) => {
    const hrs = Math.floor(session.durationMinutes / 60)
    const mins = session.durationMinutes % 60
    setEditingSession(session)
    setSubjectId(session.subjectId)
    setTopic(session.topic)
    setDateValue(session.date)
    setHoursInput(String(hrs))
    setMinutesInput(String(mins))
    setNotes(session.notes)
    setFormError('')
    setConfirmDeleteId(null)
    onOpenForm()
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!effectiveSubjectId) {
      setFormError('Please create a subject before logging a study session.')
      return
    }
    if (!topic.trim()) {
      setFormError('Please enter the topic studied.')
      topicInputRef.current?.focus()
      return
    }
    if (!dateValue) {
      setFormError('Please select a date.')
      return
    }

    const hrs = Number(hoursInput || '0')
    const mins = Number(minutesInput || '0')
    if (
      !Number.isInteger(hrs) ||
      hrs < 0 ||
      hrs > 24 ||
      !Number.isInteger(mins) ||
      mins < 0 ||
      mins > 59
    ) {
      setFormError(
        'Enter valid whole numbers (0–24 hours, 0–59 minutes).',
      )
      return
    }

    const totalMinutes = hrs * 60 + mins
    if (totalMinutes <= 0) {
      setFormError('Study duration must be at least 1 minute.')
      return
    }

    const payload: StudySessionInput = {
      subjectId: effectiveSubjectId,
      topic: topic.trim(),
      date: dateValue,
      durationMinutes: totalMinutes,
      notes: notes.trim(),
    }

    const ok = editingSession
      ? await onUpdateSession(editingSession.id, payload)
      : await onAddSession(payload)

    if (ok) {
      resetForm()
    }
  }

  const displayedSessions = useMemo(() => {
    const base = sortOrder === 'desc' ? sessionsDesc : sessionsAsc
    if (filterSubjectId === 'all') return base
    return base.filter((s) => s.subjectId === filterSubjectId)
  }, [filterSubjectId, sessionsAsc, sessionsDesc, sortOrder])

  return (
    <div className="space-y-4">
      {/* Log / Edit Study Session Form */}
      {isFormOpen && (
        <Card className="border-indigo-400/25 bg-[#131623]">
          <CardHeader
            title={editingSession ? 'Edit Study Session' : 'Log Study Session'}
            subtitle="Record what you studied, how long you focused, and key takeaways"
          />

          {subjects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-6 text-center">
              <p className="text-sm font-medium text-zinc-200">
                No subjects available yet
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Create at least one subject before logging a study session.
              </p>
              <button
                type="button"
                onClick={onGoToSubjects}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              >
                Go to Subjects
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${formId}-subject`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Subject
                  </label>
                  <select
                    id={`${formId}-subject`}
                    value={effectiveSubjectId}
                    onChange={(event) => {
                      setSubjectId(event.target.value)
                      if (formError) setFormError('')
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-date`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Date
                  </label>
                  <input
                    id={`${formId}-date`}
                    type="date"
                    required
                    value={dateValue}
                    onChange={(event) => {
                      setDateValue(event.target.value)
                      if (formError) setFormError('')
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${formId}-topic`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Topic studied <span aria-hidden="true" className="text-indigo-300">*</span>
                  </label>
                  <input
                    ref={topicInputRef}
                    id={`${formId}-topic`}
                    type="text"
                    required
                    maxLength={100}
                    value={topic}
                    onChange={(event) => {
                      setTopic(event.target.value)
                      if (formError) setFormError('')
                    }}
                    placeholder="e.g., Asyncio event loop, Pandas joins, JWT authentication"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-hours`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Hours
                  </label>
                  <input
                    id={`${formId}-hours`}
                    type="number"
                    min="0"
                    max="24"
                    step="1"
                    value={hoursInput}
                    onChange={(event) => {
                      setHoursInput(event.target.value)
                      if (formError) setFormError('')
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-minutes`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Minutes
                  </label>
                  <input
                    id={`${formId}-minutes`}
                    type="number"
                    min="0"
                    max="59"
                    step="5"
                    value={minutesInput}
                    onChange={(event) => {
                      setMinutesInput(event.target.value)
                      if (formError) setFormError('')
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${formId}-notes`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Notes <span className="text-zinc-500">(optional)</span>
                  </label>
                  <textarea
                    id={`${formId}-notes`}
                    rows={3}
                    maxLength={600}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Key concepts, takeaways, or next steps..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-rose-400">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                >
                  {editingSession ? 'Save Session' : 'Save Study Session'}
                </button>
              </div>
            </form>
          )}
        </Card>
      )}

      {/* Chronological Study History */}
      <Card>
        <CardHeader
          title="Study History"
          subtitle="Chronological log of your study sessions"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {!isFormOpen && (
                <button
                  type="button"
                  onClick={startNewSession}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log Session
                </button>
              )}
            </div>
          }
        />

        {/* Filter & Sort Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={`${formId}-filter`} className="sr-only">
              Filter by subject
            </label>
            <select
              id={`${formId}-filter`}
              value={filterSubjectId}
              onChange={(event) => setFilterSubjectId(event.target.value)}
              className="min-h-[36px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3 py-1.5 text-xs text-zinc-200 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <option value="all">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#171A26] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
            </button>
          </div>

          <span className="text-xs text-zinc-500 tabular-nums">
            {displayedSessions.length}{' '}
            {displayedSessions.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {displayedSessions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              No study sessions logged yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Log your first study session to track topics, duration, and weekly
              subject goals.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {displayedSessions.map((session) => {
              const subject = subjectMap[session.subjectId]
              const badgeStyle = subject
                ? SUBJECT_BADGE_STYLES[subject.accentColor]
                : 'border-white/[0.1] bg-[#171A26] text-zinc-300'

              return (
                <li
                  key={session.id}
                  className="rounded-xl border border-white/[0.07] bg-[#0D0F16] p-4"
                >
                  <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          {subject?.name ?? 'Subject'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 tabular-nums">
                          <Clock
                            className="h-3 w-3 text-zinc-400"
                            aria-hidden="true"
                          />
                          {formatDurationMinutes(session.durationMinutes)}
                        </span>
                        <span className="text-xs text-zinc-500 tabular-nums">
                          {formatDateKeyLong(session.date)}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-zinc-100">
                        {session.topic}
                      </h3>

                      {session.notes && (
                        <p className="text-xs leading-relaxed text-zinc-400">
                          {session.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => startEditSession(session)}
                        aria-label={`Edit study session ${session.topic}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <ConfirmDeleteButton
                        itemLabel={`study session ${session.topic}`}
                        isConfirming={confirmDeleteId === session.id}
                        onStartConfirm={() => setConfirmDeleteId(session.id)}
                        onConfirmDelete={async () => {
                          const deleted = await onDeleteSession(session.id)
                          if (deleted) {
                            if (editingSession?.id === session.id) resetForm()
                            setConfirmDeleteId(null)
                          }
                        }}
                        onCancelConfirm={() => setConfirmDeleteId(null)}
                      />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
