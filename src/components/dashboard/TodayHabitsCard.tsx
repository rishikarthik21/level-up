import { Check, CheckSquare, Plus } from 'lucide-react'
import type { HabitItem } from '../../types/dashboard'
import { HABIT_CATEGORY_STYLES } from '../habits/habitCategoryStyles'
import { Card, CardHeader } from '../ui/Card'

interface TodayHabitsCardProps {
  habits: HabitItem[]
  completedIds: string[]
  onToggleHabit: (id: string) => void
  onManageHabits?: () => void
}

export function TodayHabitsCard({
  habits,
  completedIds,
  onToggleHabit,
  onManageHabits,
}: TodayHabitsCardProps) {
  const completedSet = new Set(completedIds)
  const completedCount = habits.filter((h) => completedSet.has(h.id)).length

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Today's Habits"
        subtitle="Check off items to update daily progress"
        icon={<CheckSquare className="h-4 w-4" aria-hidden="true" />}
        action={
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {completedCount}/{habits.length}
            </span>
            {onManageHabits && (
              <button
                type="button"
                onClick={onManageHabits}
                className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Manage
              </button>
            )}
          </div>
        }
      />

      {habits.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-8 text-center">
          <p className="text-sm font-medium text-zinc-200">
            No habits configured yet
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Add custom habits to track your daily progress.
          </p>
          {onManageHabits && (
            <button
              type="button"
              onClick={onManageHabits}
              className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Create Habit
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-white/[0.05]">
          {habits.map((habit) => {
            const isCompleted = completedSet.has(habit.id)

            return (
              <li key={habit.id}>
                <label
                  className={[
                    'group flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors',
                    'hover:bg-white/[0.03]',
                  ].join(' ')}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() => onToggleHabit(habit.id)}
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

                    <div className="min-w-0">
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
                  </div>

                  <span
                    className={[
                      'shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium',
                      HABIT_CATEGORY_STYLES[habit.category],
                    ].join(' ')}
                  >
                    {habit.tag}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
