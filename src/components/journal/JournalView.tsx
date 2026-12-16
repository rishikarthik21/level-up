import { useId, useMemo, useState } from 'react'
import { ArrowLeft, NotebookPen, Plus, Search } from 'lucide-react'
import type {
  JournalEntry,
  JournalEntryInput,
  JournalMood,
} from '../../types/journal'
import { formatDateKeyShort } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { JournalCalendar } from './JournalCalendar'
import { JOURNAL_MOODS, JOURNAL_MOOD_STYLES } from './journalConstants'
import { JournalEntryForm } from './JournalEntryForm'
import { JournalEntryReader } from './JournalEntryReader'

interface JournalViewProps {
  todayKey: string
  entriesDesc: JournalEntry[]
  entryCountByDate: Record<string, number>
  allTags: string[]
  entriesThisWeekCount: number
  onAddEntry: (
    input: JournalEntryInput,
  ) => Promise<JournalEntry | null> | JournalEntry | null
  onUpdateEntry: (id: string, input: JournalEntryInput) => Promise<boolean> | boolean
  onDeleteEntry: (id: string) => Promise<boolean> | boolean
  onBackToDashboard: () => void
}

type EditorMode = 'read' | 'create' | 'edit'

export function JournalView({
  todayKey,
  entriesDesc,
  entryCountByDate,
  allTags,
  entriesThisWeekCount,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onBackToDashboard,
}: JournalViewProps) {
  const filterId = useId()

  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState<JournalMood | 'all'>('all')
  const [tagFilter, setTagFilter] = useState<string>('all')

  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(
    () => entriesDesc[0]?.id ?? null,
  )
  const [editorMode, setEditorMode] = useState<EditorMode>('read')

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return entriesDesc.filter((entry) => {
      if (selectedDateKey && entry.date !== selectedDateKey) return false
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false
      if (
        tagFilter !== 'all' &&
        !entry.tags.some((tag) => tag.toLowerCase() === tagFilter.toLowerCase())
      ) {
        return false
      }

      if (!query) return true

      const reflectionText = Object.values(entry.reflections)
        .join(' ')
        .toLowerCase()

      return (
        entry.title.toLowerCase().includes(query) ||
        entry.content.toLowerCase().includes(query) ||
        reflectionText.includes(query) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(query))
      )
    })
  }, [entriesDesc, moodFilter, searchQuery, selectedDateKey, tagFilter])

  const activeEntry = useMemo(() => {
    if (filteredEntries.length === 0) return null
    return (
      filteredEntries.find((entry) => entry.id === selectedEntryId) ??
      filteredEntries[0]
    )
  }, [filteredEntries, selectedEntryId])

  const hasActiveFilters =
    selectedDateKey !== null ||
    searchQuery.trim().length > 0 ||
    moodFilter !== 'all' ||
    tagFilter !== 'all'

  const clearFilters = () => {
    setSelectedDateKey(null)
    setSearchQuery('')
    setMoodFilter('all')
    setTagFilter('all')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Personal Reflection
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Journal
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Capture daily entries, structured reflections, mood, and searchable
            notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11131C] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.16] hover:bg-[#161926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </button>

          <button
            type="button"
            onClick={() => setEditorMode('create')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Entry
          </button>
        </div>
      </div>

      {/* Main Two-Column Journal Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Rail: Calendar + Search/Filters + Entry List */}
        <div className="space-y-4 lg:col-span-4">
          <JournalCalendar
            todayKey={todayKey}
            selectedDateKey={selectedDateKey}
            entryCountByDate={entryCountByDate}
            onSelectDate={(dateKey) => {
              setSelectedDateKey(dateKey)
              if (editorMode === 'edit') setEditorMode('read')
            }}
          />

          <Card padding="md" className="space-y-3.5">
            <CardHeader
              title="Entries"
              subtitle={`${entriesThisWeekCount} logged this week · ${entriesDesc.length} total`}
              action={
                hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    Reset
                  </button>
                )
              }
            />

            <search className="space-y-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <label htmlFor={`${filterId}-search`} className="sr-only">
                  Search journal entries
                </label>
                <input
                  id={`${filterId}-search`}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, content, reflections..."
                  className="min-h-[40px] w-full rounded-xl border border-white/[0.08] bg-[#0D0F16] py-1.5 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor={`${filterId}-mood`} className="sr-only">
                    Filter by mood
                  </label>
                  <select
                    id={`${filterId}-mood`}
                    value={moodFilter}
                    onChange={(event) =>
                      setMoodFilter(event.target.value as JournalMood | 'all')
                    }
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.08] bg-[#0D0F16] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    <option value="all">All moods</option>
                    {JOURNAL_MOODS.map((mood) => (
                      <option key={mood} value={mood}>
                        {mood}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${filterId}-tag`} className="sr-only">
                    Filter by tag
                  </label>
                  <select
                    id={`${filterId}-tag`}
                    value={tagFilter}
                    onChange={(event) => setTagFilter(event.target.value)}
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.08] bg-[#0D0F16] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    <option value="all">All tags</option>
                    {allTags.map((tag) => (
                      <option key={tag} value={tag}>
                        #{tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </search>

            {filteredEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-6 text-center">
                <p className="text-xs font-medium text-zinc-300">
                  {entriesDesc.length === 0
                    ? 'No journal entries yet'
                    : 'No entries match your filters'}
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  {entriesDesc.length === 0
                    ? 'Write your first entry to start building your archive.'
                    : 'Try clearing the date, mood, tag, or search filter.'}
                </p>
              </div>
            ) : (
              <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-0.5">
                {filteredEntries.map((entry) => {
                  const isActive =
                    editorMode === 'read' && activeEntry?.id === entry.id
                  const snippet =
                    entry.content ||
                    Object.values(entry.reflections).find((v) => v.length > 0) ||
                    ''

                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEntryId(entry.id)
                          setEditorMode('read')
                        }}
                        aria-current={isActive ? 'true' : undefined}
                        className={[
                          'w-full rounded-xl border p-3 text-left transition-colors',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                          isActive
                            ? 'border-indigo-400/40 bg-indigo-500/[0.12]'
                            : 'border-white/[0.06] bg-[#0D0F16] hover:border-white/[0.14] hover:bg-[#141722]',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-zinc-400 tabular-nums">
                            {formatDateKeyShort(entry.date)}
                          </span>
                          {entry.mood && (
                            <span
                              className={[
                                'rounded border px-1.5 py-0.5 text-[10px] font-medium',
                                JOURNAL_MOOD_STYLES[entry.mood],
                              ].join(' ')}
                            >
                              {entry.mood}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-xs font-semibold text-zinc-100">
                          {entry.title}
                        </p>
                        {snippet && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">
                            {snippet}
                          </p>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>

        {/* Right Detail / Editor Pane */}
        <div className="lg:col-span-8">
          {editorMode === 'create' && (
            <JournalEntryForm
              defaultDateKey={selectedDateKey ?? todayKey}
              onSubmit={async (input) => {
                const created = await onAddEntry(input)
                if (created) {
                  setSelectedEntryId(created.id)
                  setSelectedDateKey(null)
                  setEditorMode('read')
                }
              }}
              onCancel={() => setEditorMode('read')}
            />
          )}

          {editorMode === 'edit' && activeEntry && (
            <JournalEntryForm
              key={activeEntry.id}
              defaultDateKey={activeEntry.date}
              initialEntry={activeEntry}
              onSubmit={async (input) => {
                const updated = await onUpdateEntry(activeEntry.id, input)
                if (updated) {
                  setEditorMode('read')
                }
              }}
              onCancel={() => setEditorMode('read')}
            />
          )}

          {editorMode === 'read' && activeEntry && (
            <JournalEntryReader
              key={activeEntry.id}
              entry={activeEntry}
              onEdit={() => setEditorMode('edit')}
              onDelete={async () => {
                const deleted = await onDeleteEntry(activeEntry.id)
                if (deleted) {
                  setSelectedEntryId(null)
                }
                return deleted
              }}
            />
          )}

          {editorMode === 'read' && !activeEntry && (
            <Card className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                <NotebookPen className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-zinc-100">
                {entriesDesc.length === 0
                  ? 'Start your personal journal'
                  : 'No entry selected'}
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-400">
                {entriesDesc.length === 0
                  ? 'Capture daily wins, lessons learned, mood, and guided reflections.'
                  : 'Select an entry from the list, adjust your filters, or write a new entry for this date.'}
              </p>
              <button
                type="button"
                onClick={() => setEditorMode('create')}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Write Entry
                {selectedDateKey
                  ? ` for ${formatDateKeyShort(selectedDateKey)}`
                  : ''}
              </button>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
