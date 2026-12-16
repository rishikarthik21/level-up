import { useId, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Plus, Sparkles, X } from 'lucide-react'
import { hasAnyReflection } from '../../hooks/useJournalTracker'
import type {
  JournalEntry,
  JournalEntryInput,
  JournalMood,
  JournalReflections,
} from '../../types/journal'
import { Card, CardHeader } from '../ui/Card'
import {
  EMPTY_REFLECTIONS,
  JOURNAL_MOODS,
  JOURNAL_MOOD_STYLES,
  REFLECTION_PROMPTS,
} from './journalConstants'

interface JournalEntryFormProps {
  defaultDateKey: string
  initialEntry?: JournalEntry
  onSubmit: (input: JournalEntryInput) => Promise<void> | void
  onCancel: () => void
}

export function JournalEntryForm({
  defaultDateKey,
  initialEntry,
  onSubmit,
  onCancel,
}: JournalEntryFormProps) {
  const formId = useId()
  const titleInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(initialEntry?.title ?? '')
  const [date, setDate] = useState(initialEntry?.date ?? defaultDateKey)
  const [mood, setMood] = useState<JournalMood | null>(
    initialEntry?.mood ?? null,
  )
  const [tags, setTags] = useState<string[]>(initialEntry?.tags ?? [])
  const [tagDraft, setTagDraft] = useState('')
  const [content, setContent] = useState(initialEntry?.content ?? '')
  const [reflections, setReflections] = useState<JournalReflections>(
    initialEntry?.reflections ?? { ...EMPTY_REFLECTIONS },
  )
  const [showPrompts, setShowPrompts] = useState(() =>
    initialEntry ? hasAnyReflection(initialEntry.reflections) : true,
  )
  const [formError, setFormError] = useState('')

  const addDraftTags = (rawInput: string) => {
    const parts = rawInput
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0)

    if (parts.length === 0) return

    setTags((prev) => {
      const seen = new Set(prev.map((t) => t.toLowerCase()))
      const next = [...prev]
      for (const part of parts) {
        if (!seen.has(part.toLowerCase())) {
          seen.add(part.toLowerCase())
          next.push(part)
        }
      }
      return next
    })
    setTagDraft('')
  }

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove))
  }

  const handleTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addDraftTags(tagDraft)
    }
  }

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const pendingTags = tagDraft.trim()
      ? [
          ...tags,
          ...tagDraft
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        ]
      : tags

    if (!title.trim()) {
      setFormError('Please enter a title for your journal entry.')
      titleInputRef.current?.focus()
      return
    }
    if (!date) {
      setFormError('Please choose an entry date.')
      return
    }
    if (!content.trim() && !hasAnyReflection(reflections)) {
      setFormError(
        'Write some journal content or answer at least one reflection prompt.',
      )
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        date,
        title: title.trim(),
        content: content.trim(),
        mood,
        tags: pendingTags,
        reflections,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="border-indigo-400/25 bg-[#131623]">
      <CardHeader
        title={initialEntry ? 'Edit Journal Entry' : 'New Journal Entry'}
        subtitle="Capture thoughts, daily reflections, mood, and tags"
      />

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor={`${formId}-title`}
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Title <span aria-hidden="true" className="text-indigo-300">*</span>
            </label>
            <input
              ref={titleInputRef}
              id={`${formId}-title`}
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (formError) setFormError('')
              }}
              placeholder="e.g., End-of-day reset & Python breakthrough"
              className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            />
          </div>

          <div>
            <label
              htmlFor={`${formId}-date`}
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Entry date
            </label>
            <input
              id={`${formId}-date`}
              type="date"
              required
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                if (formError) setFormError('')
              }}
              className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            />
          </div>
        </div>

        {/* Optional Mood */}
        <fieldset>
          <legend className="mb-2 block text-xs font-medium text-zinc-300">
            Mood <span className="text-zinc-500">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {JOURNAL_MOODS.map((option) => {
              const isSelected = mood === option
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setMood(isSelected ? null : option)}
                  className={[
                    'min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                    isSelected
                      ? JOURNAL_MOOD_STYLES[option]
                      : 'border-white/[0.08] bg-[#0D0F16] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Optional Tags */}
        <div>
          <label
            htmlFor={`${formId}-tags`}
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Tags <span className="text-zinc-500">(optional, press Enter to add)</span>
          </label>
          <div className="flex gap-2">
            <input
              id={`${formId}-tags`}
              type="text"
              maxLength={40}
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="e.g., python, mindset, workout"
              className="min-h-[42px] flex-1 rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            />
            <button
              type="button"
              onClick={() => addDraftTags(tagDraft)}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-white/[0.08] bg-[#171A26] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-indigo-400/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          </div>

          {tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#171A26] px-2.5 py-1 text-xs text-zinc-200"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="rounded text-zinc-400 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-400"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div>
          <label
            htmlFor={`${formId}-content`}
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Journal entry{' '}
            <span className="text-zinc-500">(plain text or Markdown notes)</span>
          </label>
          <textarea
            id={`${formId}-content`}
            rows={5}
            value={content}
            onChange={(event) => {
              setContent(event.target.value)
              if (formError) setFormError('')
            }}
            placeholder="Write freely about your day, ideas, progress, or thoughts..."
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
        </div>

        {/* Guided Reflection Prompts */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#0D0F16] p-4">
          <button
            type="button"
            onClick={() => setShowPrompts((prev) => !prev)}
            aria-expanded={showPrompts}
            className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              <Sparkles
                className="h-3.5 w-3.5 text-indigo-300"
                aria-hidden="true"
              />
              Daily Reflection Prompts (optional)
            </span>
            {showPrompts ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            ) : (
              <ChevronDown
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            )}
          </button>

          {showPrompts && (
            <div className="mt-4 space-y-3.5 border-t border-white/[0.06] pt-4">
              {REFLECTION_PROMPTS.map((prompt) => (
                <div key={prompt.key}>
                  <label
                    htmlFor={`${formId}-prompt-${prompt.key}`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    {prompt.label}
                  </label>
                  <textarea
                    id={`${formId}-prompt-${prompt.key}`}
                    rows={2}
                    value={reflections[prompt.key]}
                    onChange={(event) => {
                      const val = event.target.value
                      setReflections((prev) => ({ ...prev, [prompt.key]: val }))
                      if (formError) setFormError('')
                    }}
                    placeholder={prompt.placeholder}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#141722] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-xs text-rose-400">
            {formError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#171A26] px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[40px] rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            {isSubmitting
              ? 'Saving...'
              : initialEntry
                ? 'Save Changes'
                : 'Save Entry'}
          </button>
        </div>
      </form>
    </Card>
  )
}
