import { useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import type { HabitInput, HabitItem } from '../../types/dashboard'
import {
  formatDateKeyLong,
  formatDateKeyShort,
  getRecentDateKeys,
  shiftDateKey,
} from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { HabitForm } from './HabitForm'
import { HABIT_CATEGORY_STYLES } from './habitCategoryStyles'

interface HabitsViewProps {
  habits: HabitItem[]
  todayKey: string
  getCompletedIdsForDate: (dateKey: string) => string[]
  onToggleHabit: (habitId: string, dateKey: string) => Promise<boolean> | void
  onAddHabit: (input: HabitInput) => Promise<boolean> | boolean
  onUpdateHabit: (habitId: string, input: HabitInput) => Promise<boolean> | boolean
  onDeleteHabit: (habitId: string) => Promise<boolean> | boolean
  onBackToDashboard: () => void
}

export function HabitsView({
  habits,
  todayKey,
  getCompletedIdsForDate,
  onToggleHabit,
  onAddHabit,
  onUpdateHabit,
  onDeleteHabit,
  onBackToDashboard,
}: HabitsViewProps) {
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [isAdding, setIsAdding] = useState(false)
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const completedIds = getCompletedIdsForDate(selectedDateKey)
  const completedSet = new Set(completedIds)
  const totalCount = habits.length
  const completedCount = completedIds.length
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const isViewingToday = selectedDateKey === todayKey
  const recentDateKeys = getRecentDateKeys(todayKey, 7)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Habit Tracker
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Habits
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create daily habits, check them off per calendar date, and review
            your recorded history.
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
            onClick={() => {
              setEditingHabitId(null)
              setConfirmDeleteId(null)
              setIsAdding((prev) => !prev)
            }}
            aria-expanded={isAdding}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Habit
          </button>
        </div>
      </div>

      {/* Selected Date & Recent History */}
      <Card>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setSelectedDateKey((prev) => shiftDateKey(prev, -1))
              }
              aria-label="Previous day"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171A26] text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#171A26] px-3.5 py-2">
              <Calendar
                className="h-3.5 w-3.5 text-indigo-300"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-zinc-100 tabular-nums">
                {isViewingToday ? 'Today · ' : ''}
                {formatDateKeyLong(selectedDateKey)}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setSelectedDateKey((prev) => shiftDateKey(prev, 1))
              }
              aria-label="Next day"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171A26] text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(todayKey)}
                className="min-h-[40px] rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 transition-colors hover:bg-indigo-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Jump to Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-zinc-400">Day completion</p>
              <p className="text-sm font-semibold text-zinc-100 tabular-nums">
                {completedCount} / {totalCount} ({percentage}%)
              </p>
            </div>
            <div className="h-2 w-28 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400 motion-safe:transition-[width] motion-safe:duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* 7-day recorded history selector */}
        <div className="mt-4 border-t border-white/[0.06] pt-4">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Last 7 Days History
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {recentDateKeys.map((dateKey) => {
              const dayCompleted = getCompletedIdsForDate(dateKey).length
              const isSelected = selectedDateKey === dateKey
              const isToday = dateKey === todayKey

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(dateKey)}
                  aria-pressed={isSelected}
                  className={[
                    'flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                    isSelected
                      ? 'border-indigo-400/40 bg-indigo-500/15 text-zinc-100'
                      : 'border-white/[0.06] bg-[#141722] text-zinc-400 hover:border-white/[0.14] hover:text-zinc-200',
                  ].join(' ')}
                >
                  <span className="text-[11px] font-medium">
                    {isToday ? 'Today' : formatDateKeyShort(dateKey)}
                  </span>
                  <span className="mt-1 text-xs font-semibold text-zinc-200 tabular-nums">
                    {dayCompleted}/{totalCount}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Add Habit Form */}
      {isAdding && (
        <HabitForm
          heading="Add a new habit"
          submitLabel="Add Habit"
          onSubmit={async (input) => {
            const saved = await onAddHabit(input)
            if (saved) {
              setIsAdding(false)
            }
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {/* Checklist & Management List */}
      <Card>
        <CardHeader
          title={
            isViewingToday
              ? "Today's Checklist"
              : `Checklist for ${formatDateKeyShort(selectedDateKey)}`
          }
          subtitle="Mark habits complete or edit and remove items below"
          action={
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {completedCount}/{totalCount}
            </span>
          }
        />

        {habits.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-6 py-10 text-center">
            <p className="text-sm font-medium text-zinc-200">No habits yet</p>
            <p className="mt-1 text-xs text-zinc-400">
              Add your first habit to start tracking daily completion.
            </p>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Habit
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.05]">
            {habits.map((habit) => {
              const isCompleted = completedSet.has(habit.id)
              const isEditing = editingHabitId === habit.id
              const isConfirmingDelete = confirmDeleteId === habit.id

              if (isEditing) {
                return (
                  <li key={habit.id} className="py-3">
                    <HabitForm
                      initialHabit={habit}
                      heading="Edit habit"
                      submitLabel="Save Changes"
                      onSubmit={async (input) => {
                        const saved = await onUpdateHabit(habit.id, input)
                        if (saved) {
                          setEditingHabitId(null)
                        }
                      }}
                      onCancel={() => setEditingHabitId(null)}
                    />
                  </li>
                )
              }

              return (
                <li
                  key={habit.id}
                  className="flex flex-col justify-between gap-3 py-2 sm:flex-row sm:items-center"
                >
                  <label className="group flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.03]">
                    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() =>
                          onToggleHabit(habit.id, selectedDateKey)
                        }
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={[
                          'flex h-5 w-5 items-center justify-center rounded-md border transition-colors',
                          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-400',
                          isCompleted
                            ? 'border-indigo-400 bg-indigo-500 text-white'
                            : 'border-zinc-600 bg-[#171A26] text-transparent group-hover:border-zinc-400',
                        ].join(' ')}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <span
                        className={[
                          'block truncate text-sm transition-colors',
                          isCompleted
                            ? 'text-zinc-500 line-through decoration-zinc-600'
                            : 'font-medium text-zinc-200',
                        ].join(' ')}
                      >
                        {habit.title}
                      </span>
                      {habit.durationLabel && (
                        <span className="mt-0.5 block text-[11px] text-zinc-500 tabular-nums">
                          {habit.durationLabel}
                        </span>
                      )}
                    </div>
                  </label>

                  <div className="flex items-center justify-between gap-2 pl-9 sm:justify-end sm:pl-0">
                    <span
                      className={[
                        'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                        HABIT_CATEGORY_STYLES[habit.category],
                      ].join(' ')}
                    >
                      {habit.tag}
                    </span>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            const deleted = await onDeleteHabit(habit.id)
                            if (deleted) {
                              setConfirmDeleteId(null)
                            }
                          }}
                          className="min-h-[34px] rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 text-[11px] font-medium text-rose-300 transition-colors hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] rounded-lg border border-white/[0.08] bg-[#171A26] px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAdding(false)
                            setConfirmDeleteId(null)
                            setEditingHabitId(habit.id)
                          }}
                          aria-label={`Edit ${habit.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingHabitId(null)
                            setConfirmDeleteId(habit.id)
                          }}
                          aria-label={`Delete ${habit.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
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
