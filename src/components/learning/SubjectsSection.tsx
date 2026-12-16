import { useId, useRef, useState } from 'react'
import { BookOpen, Pencil, Plus } from 'lucide-react'
import type {
  LearningSubject,
  LearningSubjectInput,
  SubjectAccentColor,
  SubjectProgress,
} from '../../types/learning'
import { Card, CardHeader } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'
import {
  SUBJECT_ACCENT_OPTIONS,
  SUBJECT_BADGE_STYLES,
  SUBJECT_BAR_STYLES,
} from './subjectAccentStyles'

interface SubjectsSectionProps {
  subjectProgress: SubjectProgress[]
  onAddSubject: (input: LearningSubjectInput) => Promise<boolean> | boolean
  onUpdateSubject: (id: string, input: LearningSubjectInput) => Promise<boolean> | boolean
  onDeleteSubject: (id: string) => Promise<boolean> | boolean
}

export function SubjectsSection({
  subjectProgress,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
}: SubjectsSectionProps) {
  const formId = useId()
  const nameInputRef = useRef<HTMLInputElement>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<LearningSubject | null>(
    null,
  )
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [weeklyGoal, setWeeklyGoal] = useState('4')
  const [accentColor, setAccentColor] = useState<SubjectAccentColor>('indigo')
  const [formError, setFormError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const resetForm = () => {
    setIsFormOpen(false)
    setEditingSubject(null)
    setName('')
    setDescription('')
    setWeeklyGoal('4')
    setAccentColor('indigo')
    setFormError('')
  }

  const startNewSubject = () => {
    setEditingSubject(null)
    setName('')
    setDescription('')
    setWeeklyGoal('4')
    setAccentColor('indigo')
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const startEditSubject = (subject: LearningSubject) => {
    setEditingSubject(subject)
    setName(subject.name)
    setDescription(subject.description)
    setWeeklyGoal(String(subject.weeklyGoalHours))
    setAccentColor(subject.accentColor)
    setFormError('')
    setConfirmDeleteId(null)
    setIsFormOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const parsedGoal = Number(weeklyGoal)

    if (!trimmedName) {
      setFormError('Please enter a subject name.')
      nameInputRef.current?.focus()
      return
    }
    if (!Number.isFinite(parsedGoal) || parsedGoal < 0.5 || parsedGoal > 100) {
      setFormError('Weekly goal must be between 0.5 and 100 hours.')
      return
    }

    const payload: LearningSubjectInput = {
      name: trimmedName,
      description: description.trim(),
      weeklyGoalHours: parsedGoal,
      accentColor,
    }

    const ok = editingSubject
      ? await onUpdateSubject(editingSubject.id, payload)
      : await onAddSubject(payload)

    if (ok) {
      resetForm()
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Learning Subjects"
          subtitle="Manage subjects and weekly study-hour goals"
          icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
          action={
            <button
              type="button"
              onClick={() => {
                if (isFormOpen && !editingSubject) {
                  resetForm()
                } else {
                  startNewSubject()
                }
              }}
              aria-expanded={isFormOpen}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {isFormOpen && !editingSubject ? 'Close Form' : 'New Subject'}
            </button>
          }
        />

        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 space-y-4 rounded-2xl border border-indigo-400/20 bg-[#141724] p-4 sm:p-5"
          >
            <h3 className="text-sm font-semibold text-zinc-100">
              {editingSubject ? 'Edit Subject' : 'Add Custom Subject'}
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Subject name <span aria-hidden="true" className="text-indigo-300">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id={`${formId}-name`}
                  type="text"
                  required
                  maxLength={50}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (formError) setFormError('')
                  }}
                  placeholder="e.g., System Design, SQL"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formId}-goal`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Weekly goal (hours)
                </label>
                <input
                  id={`${formId}-goal`}
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="100"
                  required
                  value={weeklyGoal}
                  onChange={(event) => {
                    setWeeklyGoal(event.target.value)
                    if (formError) setFormError('')
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={`${formId}-description`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Description <span className="text-zinc-500">(optional)</span>
                </label>
                <input
                  id={`${formId}-description`}
                  type="text"
                  maxLength={140}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What are you focusing on in this subject?"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
              </div>

              <fieldset className="sm:col-span-2">
                <legend className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Accent color
                </legend>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_ACCENT_OPTIONS.map((option) => {
                    const selected = accentColor === option.id
                    return (
                      <label
                        key={option.id}
                        className={[
                          'inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors',
                          selected
                            ? SUBJECT_BADGE_STYLES[option.id]
                            : 'border-white/[0.08] bg-[#0D0F16] text-zinc-400 hover:text-zinc-200',
                        ].join(' ')}
                      >
                        <input
                          type="radio"
                          name={`${formId}-accent`}
                          value={option.id}
                          checked={selected}
                          onChange={() => setAccentColor(option.id)}
                          className="sr-only"
                        />
                        <span
                          className={`h-2 w-2 rounded-full ${SUBJECT_BAR_STYLES[option.id]}`}
                          aria-hidden="true"
                        />
                        {option.label}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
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
                className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#0D0F16] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              >
                {editingSubject ? 'Save Subject' : 'Add Subject'}
              </button>
            </div>
          </form>
        )}

        {subjectProgress.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">
              No subjects configured
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Add a subject above to organize your study sessions and weekly goals.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {subjectProgress.map(
              ({
                subject,
                hoursThisWeek,
                totalHours,
                sessionCountThisWeek,
                progressPercent,
              }) => (
                <article
                  key={subject.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0D0F16] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={[
                          'rounded-md border px-2.5 py-0.5 text-xs font-medium',
                          SUBJECT_BADGE_STYLES[subject.accentColor],
                        ].join(' ')}
                      >
                        {subject.name}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditSubject(subject)}
                          aria-label={`Edit ${subject.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <ConfirmDeleteButton
                          itemLabel={subject.name}
                          isConfirming={confirmDeleteId === subject.id}
                          onStartConfirm={() => setConfirmDeleteId(subject.id)}
                          onConfirmDelete={async () => {
                            const deleted = await onDeleteSubject(subject.id)
                            if (deleted) {
                              if (editingSubject?.id === subject.id) resetForm()
                              setConfirmDeleteId(null)
                            }
                          }}
                          onCancelConfirm={() => setConfirmDeleteId(null)}
                        />
                      </div>
                    </div>

                    {subject.description && (
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                        {subject.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-white/[0.05] pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Weekly goal</span>
                      <span className="font-medium text-zinc-200 tabular-nums">
                        {hoursThisWeek}h / {subject.weeklyGoalHours}h (
                        {progressPercent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${SUBJECT_BAR_STYLES[subject.accentColor]}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      {sessionCountThisWeek}{' '}
                      {sessionCountThisWeek === 1 ? 'session' : 'sessions'} (7d) ·{' '}
                      {totalHours}h total
                    </p>
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
