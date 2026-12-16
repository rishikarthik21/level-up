import { useState } from 'react'
import { Calendar, Pencil, Sparkles } from 'lucide-react'
import type { JournalEntry } from '../../types/journal'
import { formatDateKeyLong } from '../../utils/date'
import { Card } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'
import { JOURNAL_MOOD_STYLES, REFLECTION_PROMPTS } from './journalConstants'

interface JournalEntryReaderProps {
  entry: JournalEntry
  onEdit: () => void
  onDelete: () => Promise<boolean | void> | void
}

export function JournalEntryReader({
  entry,
  onEdit,
  onDelete,
}: JournalEntryReaderProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const answeredPrompts = REFLECTION_PROMPTS.filter(
    (prompt) => entry.reflections[prompt.key].trim().length > 0,
  )

  return (
    <Card className="space-y-5">
      <div className="flex flex-col justify-between gap-3 border-b border-white/[0.06] pb-4 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums">
              <Calendar
                className="h-3.5 w-3.5 text-indigo-300"
                aria-hidden="true"
              />
              {formatDateKeyLong(entry.date)}
            </span>

            {entry.mood && (
              <span
                className={[
                  'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                  JOURNAL_MOOD_STYLES[entry.mood],
                ].join(' ')}
              >
                {entry.mood}
              </span>
            )}
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-zinc-50">
            {entry.title}
          </h2>

          {entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/[0.08] bg-[#171A26] px-2 py-0.5 text-[11px] text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 self-end sm:self-start">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${entry.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <ConfirmDeleteButton
            itemLabel={entry.title}
            isConfirming={confirmingDelete}
            onStartConfirm={() => setConfirmingDelete(true)}
            onConfirmDelete={async () => {
              const result = await onDelete()
              if (result !== false) {
                setConfirmingDelete(false)
              }
            }}
            onCancelConfirm={() => setConfirmingDelete(false)}
          />
        </div>
      </div>

      {entry.content && (
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
          {entry.content}
        </div>
      )}

      {answeredPrompts.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-[#0D0F16] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300/90">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Daily Reflections
          </div>

          <div className="grid grid-cols-1 gap-3">
            {answeredPrompts.map((prompt) => (
              <div
                key={prompt.key}
                className="rounded-xl border border-white/[0.05] bg-[#141722] p-3"
              >
                <p className="text-xs font-medium text-zinc-400">
                  {prompt.label}
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                  {entry.reflections[prompt.key]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
