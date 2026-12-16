import { useId, useRef, useState } from 'react'
import { Clock, Pencil, Plus, Trophy } from 'lucide-react'
import type { FootballSession, FootballSessionInput } from '../../types/fitness'
import { formatDateKeyLong } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'

interface FootballTrackerSectionProps {
  todayKey: string
  sessionsDesc: FootballSession[]
  weeklyCount: number
  weeklyMinutes: number
  onAddSession: (input: FootballSessionInput) => Promise<boolean> | boolean
  onUpdateSession: (id: string, input: FootballSessionInput) => Promise<boolean> | boolean
  onDeleteSession: (id: string) => Promise<boolean> | boolean
}

const FOOTBALL_SESSION_SUGGESTIONS = [
  'Match',
  'Training',
  '7v7',
  '5v5',
  'Drills',
  'Conditioning',
]

export function FootballTrackerSection({
  todayKey,
  sessionsDesc,
  weeklyCount,
  weeklyMinutes,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}: FootballTrackerSectionProps) {
  const formId = useId()
  const datalistId = `${formId}-football-types`
  const durationInputRef = useRef<HTMLInputElement>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dateValue, setDateValue] = useState(todayKey)
  const [durationValue, setDurationValue] = useState('60')
  const [sessionType, setSessionType] = useState('Training')
  const [formError, setFormError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const resetForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setDateValue(todayKey)
    setDurationValue('60')
    setSessionType('Training')
    setFormError('')
  }

  const startNewSession = () => {
    setEditingId(null)
    setDateValue(todayKey)
    setDurationValue('60')
    setSessionType('Training')
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const startEditSession = (session: FootballSession) => {
    setEditingId(session.id)
    setDateValue(session.date)
    setDurationValue(String(session.durationMinutes))
    setSessionType(session.sessionType)
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsedDuration = Number(durationValue)
    if (!dateValue) {
      setFormError('Please select a date.')
      return
    }
    if (!sessionType.trim()) {
      setFormError('Please enter a session type.')
      return
    }
    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1 ||
      parsedDuration > 600
    ) {
      setFormError('Enter a valid duration between 1 and 600 minutes.')
      durationInputRef.current?.focus()
      return
    }

    const payload: FootballSessionInput = {
      date: dateValue,
      durationMinutes: parsedDuration,
      sessionType: sessionType.trim(),
    }

    const ok = editingId
      ? await onUpdateSession(editingId, payload)
      : await onAddSession(payload)

    if (ok) {
      resetForm()
    }
  }

  return (
    <div className="space-y-4">
      {/* Weekly Football Frequency Banner */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">
                Weekly Football Frequency (last 7 days)
              </p>
              <p className="mt-0.5 text-lg font-semibold text-zinc-100 tabular-nums">
                {weeklyCount} {weeklyCount === 1 ? 'session' : 'sessions'}
                <span className="ml-2 text-xs font-normal text-zinc-400">
                  · {weeklyMinutes} min total
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isFormOpen && !editingId) {
                resetForm()
              } else {
                startNewSession()
              }
            }}
            aria-expanded={isFormOpen}
            className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isFormOpen && !editingId ? 'Close Form' : 'Log Football'}
          </button>
        </div>
      </Card>

      {/* Add / Edit Football Session Form */}
      {isFormOpen && (
        <Card className="border-indigo-400/25 bg-[#131623]">
          <CardHeader
            title={editingId ? 'Edit Football Session' : 'Log Football Session'}
            subtitle="Record date, duration in minutes, and session type"
          />

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`${formId}-date`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Date
                </label>
                <input
                  id={`${formId}-date`}
                  name="date"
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

              <div>
                <label
                  htmlFor={`${formId}-duration`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Duration (minutes)
                </label>
                <input
                  ref={durationInputRef}
                  id={`${formId}-duration`}
                  name="durationMinutes"
                  type="number"
                  min="1"
                  max="600"
                  step="5"
                  required
                  value={durationValue}
                  onChange={(event) => {
                    setDurationValue(event.target.value)
                    if (formError) setFormError('')
                  }}
                  aria-invalid={formError ? 'true' : undefined}
                  aria-describedby={formError ? `${formId}-error` : undefined}
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formId}-type`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Session type
                </label>
                <input
                  id={`${formId}-type`}
                  name="sessionType"
                  type="text"
                  list={datalistId}
                  required
                  maxLength={40}
                  value={sessionType}
                  onChange={(event) => {
                    setSessionType(event.target.value)
                    if (formError) setFormError('')
                  }}
                  placeholder="e.g., Match, 7v7, Drills"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
                <datalist id={datalistId}>
                  {FOOTBALL_SESSION_SUGGESTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </div>
            </div>

            {formError && (
              <p
                id={`${formId}-error`}
                role="alert"
                className="text-xs text-rose-400"
              >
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
                {editingId ? 'Save Session' : 'Save Football'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Football Activity History */}
      <Card>
        <CardHeader
          title="Football Activity History"
          subtitle="Matches, drills, and conditioning sessions"
          action={
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {sessionsDesc.length} logged
            </span>
          }
        />

        {sessionsDesc.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              No football sessions logged yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Click Log Football above to record your next match or training session.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.05]">
            {sessionsDesc.map((session) => (
              <li
                key={session.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-md border border-sky-400/20 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                    {session.sessionType}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-100 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    {session.durationMinutes} min
                  </span>
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {formatDateKeyLong(session.date)}
                  </span>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => startEditSession(session)}
                    aria-label={`Edit football session on ${session.date}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <ConfirmDeleteButton
                    itemLabel={`football session on ${session.date}`}
                    isConfirming={confirmDeleteId === session.id}
                    onStartConfirm={() => setConfirmDeleteId(session.id)}
                    onConfirmDelete={async () => {
                      const deleted = await onDeleteSession(session.id)
                      if (deleted) {
                        if (editingId === session.id) resetForm()
                        setConfirmDeleteId(null)
                      }
                    }}
                    onCancelConfirm={() => setConfirmDeleteId(null)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
