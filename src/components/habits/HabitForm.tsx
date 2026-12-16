import { useId, useRef, useState } from 'react'
import type { HabitCategory, HabitInput, HabitItem } from '../../types/dashboard'
import { HABIT_CATEGORIES, HABIT_CATEGORY_STYLES } from './habitCategoryStyles'

interface HabitFormProps {
  initialHabit?: HabitItem
  submitLabel: string
  heading: string
  onSubmit: (input: HabitInput) => Promise<boolean | void> | boolean | void
  onCancel: () => void
}

export function HabitForm({
  initialHabit,
  submitLabel,
  heading,
  onSubmit,
  onCancel,
}: HabitFormProps) {
  const formId = useId()
  const titleInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(initialHabit?.title ?? '')
  const [category, setCategory] = useState<HabitCategory>(
    initialHabit?.category ?? 'Learning',
  )
  const [tag, setTag] = useState(initialHabit?.tag ?? '')
  const [durationLabel, setDurationLabel] = useState(
    initialHabit?.durationLabel ?? '',
  )
  const [titleError, setTitleError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const headingId = `${formId}-heading`
  const titleId = `${formId}-title`
  const titleErrorId = `${formId}-title-error`
  const tagId = `${formId}-tag`
  const durationId = `${formId}-duration`

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setTitleError('Please enter a habit name.')
      titleInputRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        title: trimmedTitle,
        category,
        tag,
        durationLabel,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={headingId}
      noValidate
      className="space-y-4 rounded-2xl border border-indigo-400/20 bg-[#141724] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="text-sm font-semibold text-zinc-100">
          {heading}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor={titleId}
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Habit name <span aria-hidden="true" className="text-indigo-300">*</span>
          </label>
          <input
            ref={titleInputRef}
            id={titleId}
            name="title"
            type="text"
            required
            maxLength={80}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (titleError) setTitleError('')
            }}
            aria-invalid={titleError ? 'true' : undefined}
            aria-describedby={titleError ? titleErrorId : undefined}
            placeholder="e.g., Python practice, Morning workout, Evening journal"
            className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
          {titleError && (
            <p
              id={titleErrorId}
              role="alert"
              className="mt-1.5 text-xs text-rose-400"
            >
              {titleError}
            </p>
          )}
        </div>

        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 block text-xs font-medium text-zinc-300">
            Category
          </legend>
          <div className="flex flex-wrap gap-2">
            {HABIT_CATEGORIES.map((option) => {
              const selected = category === option
              return (
                <label
                  key={option}
                  className={[
                    'inline-flex min-h-[40px] cursor-pointer items-center rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors',
                    selected
                      ? HABIT_CATEGORY_STYLES[option]
                      : 'border-white/[0.08] bg-[#0D0F16] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name={`${formId}-category`}
                    value={option}
                    checked={selected}
                    onChange={() => setCategory(option)}
                    className="sr-only"
                  />
                  {option}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor={tagId}
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Focus tag <span className="text-zinc-500">(optional)</span>
          </label>
          <input
            id={tagId}
            name="tag"
            type="text"
            maxLength={24}
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            placeholder={`Defaults to ${category}`}
            className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
        </div>

        <div>
          <label
            htmlFor={durationId}
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Target duration <span className="text-zinc-500">(optional)</span>
          </label>
          <input
            id={durationId}
            name="durationLabel"
            type="text"
            maxLength={24}
            value={durationLabel}
            onChange={(event) => setDurationLabel(event.target.value)}
            placeholder="e.g., 45 min"
            className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#0D0F16] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[40px] rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
