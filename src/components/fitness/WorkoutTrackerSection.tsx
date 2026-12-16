import { useId, useState } from 'react'
import { Dumbbell, Pencil, Plus, Trash2 } from 'lucide-react'
import type { WorkoutSession, WorkoutSessionInput } from '../../types/fitness'
import { formatDateKeyLong } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'

interface WorkoutTrackerSectionProps {
  todayKey: string
  sessionsDesc: WorkoutSession[]
  weeklyCount: number
  onAddSession: (input: WorkoutSessionInput) => Promise<boolean> | boolean
  onUpdateSession: (id: string, input: WorkoutSessionInput) => Promise<boolean> | boolean
  onDeleteSession: (id: string) => Promise<boolean> | boolean
}

interface DraftExerciseRow {
  key: string
  id?: string
  name: string
  sets: string
  reps: string
  weightKg: string
}

const WORKOUT_TYPE_SUGGESTIONS = [
  'Upper Body',
  'Lower Body',
  'Full Body',
  'Push',
  'Pull',
  'Legs',
  'Core & Mobility',
  'Conditioning',
]

function createDraftRow(
  existing?: WorkoutSession['exercises'][number],
): DraftExerciseRow {
  return {
    key:
      existing?.id ??
      `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    id: existing?.id,
    name: existing?.name ?? '',
    sets: existing ? String(existing.sets) : '3',
    reps: existing ? String(existing.reps) : '10',
    weightKg:
      existing && existing.weightKg !== null ? String(existing.weightKg) : '',
  }
}

export function WorkoutTrackerSection({
  todayKey,
  sessionsDesc,
  weeklyCount,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}: WorkoutTrackerSectionProps) {
  const formId = useId()
  const datalistId = `${formId}-workout-types`

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dateValue, setDateValue] = useState(todayKey)
  const [workoutType, setWorkoutType] = useState('Upper Body')
  const [exerciseRows, setExerciseRows] = useState<DraftExerciseRow[]>(() => [
    createDraftRow(),
  ])
  const [formError, setFormError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const resetForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setDateValue(todayKey)
    setWorkoutType('Upper Body')
    setExerciseRows([createDraftRow()])
    setFormError('')
  }

  const startNewSession = () => {
    setEditingId(null)
    setDateValue(todayKey)
    setWorkoutType('Upper Body')
    setExerciseRows([createDraftRow()])
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const startEditSession = (session: WorkoutSession) => {
    setEditingId(session.id)
    setDateValue(session.date)
    setWorkoutType(session.workoutType)
    setExerciseRows(session.exercises.map((ex) => createDraftRow(ex)))
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const updateRowField = (
    rowKey: string,
    field: keyof Omit<DraftExerciseRow, 'key' | 'id'>,
    value: string,
  ) => {
    setExerciseRows((prev) =>
      prev.map((row) => (row.key === rowKey ? { ...row, [field]: value } : row)),
    )
    if (formError) setFormError('')
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!dateValue) {
      setFormError('Please select a session date.')
      return
    }
    if (!workoutType.trim()) {
      setFormError('Please enter a workout type.')
      return
    }
    if (exerciseRows.length === 0) {
      setFormError('Add at least one exercise to the session.')
      return
    }

    const parsedExercises: WorkoutSessionInput['exercises'] = []
    for (const row of exerciseRows) {
      const name = row.name.trim()
      const sets = Number(row.sets)
      const reps = Number(row.reps)
      const trimmedWeight = row.weightKg.trim()
      const weightKg = trimmedWeight === '' ? null : Number(trimmedWeight)

      if (!name) {
        setFormError('Each exercise must have a name.')
        return
      }
      if (!Number.isInteger(sets) || sets < 1 || sets > 50) {
        setFormError(`Sets for "${name}" must be a whole number (1–50).`)
        return
      }
      if (!Number.isInteger(reps) || reps < 1 || reps > 500) {
        setFormError(`Reps for "${name}" must be a whole number (1–500).`)
        return
      }
      if (
        weightKg !== null &&
        (!Number.isFinite(weightKg) || weightKg < 0 || weightKg > 1000)
      ) {
        setFormError(`Weight for "${name}" must be 0 or greater (or left blank).`)
        return
      }

      parsedExercises.push({
        id: row.id,
        name,
        sets,
        reps,
        weightKg,
      })
    }

    const payload: WorkoutSessionInput = {
      date: dateValue,
      workoutType: workoutType.trim(),
      exercises: parsedExercises,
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
      {/* Weekly Workout Frequency Banner */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">
                Weekly Workout Frequency (last 7 days)
              </p>
              <p className="mt-0.5 text-lg font-semibold text-zinc-100 tabular-nums">
                {weeklyCount} {weeklyCount === 1 ? 'session' : 'sessions'}
                <span className="ml-2 text-xs font-normal text-zinc-500">
                  · {sessionsDesc.length} total logged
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
            {isFormOpen && !editingId ? 'Close Form' : 'Log Workout'}
          </button>
        </div>
      </Card>

      {/* Add / Edit Workout Session Form */}
      {isFormOpen && (
        <Card className="border-indigo-400/25 bg-[#131623]">
          <CardHeader
            title={editingId ? 'Edit Workout Session' : 'New Workout Session'}
            subtitle="Log workout type and one or more exercises"
          />

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  htmlFor={`${formId}-type`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Workout type
                </label>
                <input
                  id={`${formId}-type`}
                  name="workoutType"
                  type="text"
                  list={datalistId}
                  required
                  maxLength={40}
                  value={workoutType}
                  onChange={(event) => {
                    setWorkoutType(event.target.value)
                    if (formError) setFormError('')
                  }}
                  placeholder="e.g., Upper Body, Push, Legs"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
                <datalist id={datalistId}>
                  {WORKOUT_TYPE_SUGGESTIONS.map((typeOption) => (
                    <option key={typeOption} value={typeOption} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  Exercises
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExerciseRows((prev) => [...prev, createDraftRow()])
                  }
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/[0.08] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Exercise
                </button>
              </div>

              <div className="space-y-2.5">
                {exerciseRows.map((row, index) => (
                  <div
                    key={row.key}
                    className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.07] bg-[#0D0F16] p-3 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-5">
                      <label
                        htmlFor={`${formId}-ex-name-${row.key}`}
                        className="mb-1 block text-[11px] font-medium text-zinc-400"
                      >
                        Exercise #{index + 1}
                      </label>
                      <input
                        id={`${formId}-ex-name-${row.key}`}
                        type="text"
                        required
                        maxLength={60}
                        value={row.name}
                        onChange={(event) =>
                          updateRowField(row.key, 'name', event.target.value)
                        }
                        placeholder="e.g., Bench Press, Pull-ups"
                        className="min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#141722] px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:col-span-6">
                      <div>
                        <label
                          htmlFor={`${formId}-ex-sets-${row.key}`}
                          className="mb-1 block text-[11px] font-medium text-zinc-400"
                        >
                          Sets
                        </label>
                        <input
                          id={`${formId}-ex-sets-${row.key}`}
                          type="number"
                          min="1"
                          max="50"
                          required
                          value={row.sets}
                          onChange={(event) =>
                            updateRowField(row.key, 'sets', event.target.value)
                          }
                          className="min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#141722] px-2.5 py-1.5 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${formId}-ex-reps-${row.key}`}
                          className="mb-1 block text-[11px] font-medium text-zinc-400"
                        >
                          Reps
                        </label>
                        <input
                          id={`${formId}-ex-reps-${row.key}`}
                          type="number"
                          min="1"
                          max="500"
                          required
                          value={row.reps}
                          onChange={(event) =>
                            updateRowField(row.key, 'reps', event.target.value)
                          }
                          className="min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#141722] px-2.5 py-1.5 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${formId}-ex-weight-${row.key}`}
                          className="mb-1 block text-[11px] font-medium text-zinc-400"
                        >
                          Weight (kg)
                        </label>
                        <input
                          id={`${formId}-ex-weight-${row.key}`}
                          type="number"
                          step="0.5"
                          min="0"
                          max="1000"
                          value={row.weightKg}
                          onChange={(event) =>
                            updateRowField(
                              row.key,
                              'weightKg',
                              event.target.value,
                            )
                          }
                          placeholder="BW"
                          className="min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#141722] px-2.5 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        disabled={exerciseRows.length === 1}
                        onClick={() =>
                          setExerciseRows((prev) =>
                            prev.filter((item) => item.key !== row.key),
                          )
                        }
                        aria-label={`Remove exercise ${index + 1}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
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
                {editingId ? 'Save Session' : 'Save Workout'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Previous Workout Sessions */}
      <Card>
        <CardHeader
          title="Workout History"
          subtitle="All logged training sessions"
          action={
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {sessionsDesc.length} logged
            </span>
          }
        />

        {sessionsDesc.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              No workout sessions logged yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Click Log Workout above to record exercises, sets, reps, and weights.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {sessionsDesc.map((session) => (
              <article
                key={session.id}
                className="rounded-xl border border-white/[0.07] bg-[#0D0F16] p-4"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                      {session.workoutType}
                    </span>
                    <span className="text-xs font-medium text-zinc-300 tabular-nums">
                      {formatDateKeyLong(session.date)}
                    </span>
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      {session.exercises.length}{' '}
                      {session.exercises.length === 1 ? 'exercise' : 'exercises'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => startEditSession(session)}
                      aria-label={`Edit ${session.workoutType} session on ${session.date}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <ConfirmDeleteButton
                      itemLabel={`${session.workoutType} session on ${session.date}`}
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
                </div>

                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {session.exercises.map((exercise) => (
                    <li
                      key={exercise.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.05] bg-[#141722] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium text-zinc-200">
                        {exercise.name}
                      </span>
                      <span className="shrink-0 text-zinc-400 tabular-nums">
                        {exercise.sets} × {exercise.reps}
                        {exercise.weightKg !== null
                          ? ` · ${exercise.weightKg} kg`
                          : ' · BW'}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
