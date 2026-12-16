import { Award, Flame, TrendingDown, TrendingUp } from 'lucide-react'
import type { HabitAnalyticsData, HabitHeatmapCell } from '../../types/analytics'
import { formatDateKeyLong } from '../../utils/date'
import { HABIT_CATEGORY_STYLES } from '../habits/habitCategoryStyles'
import { Card, CardHeader } from '../ui/Card'

interface HabitAnalyticsSectionProps {
  data: HabitAnalyticsData
}

const HEATMAP_COLORS: Record<HabitHeatmapCell['level'], string> = {
  0: 'bg-white/[0.04] border-white/[0.05]',
  1: 'bg-indigo-500/20 border-indigo-400/20',
  2: 'bg-indigo-500/40 border-indigo-400/30',
  3: 'bg-indigo-500/65 border-indigo-300/40',
  4: 'bg-indigo-400 border-indigo-300/70',
}

export function HabitAnalyticsSection({ data }: HabitAnalyticsSectionProps) {
  return (
    <div className="space-y-4">
      {/* Rates & Streaks */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="md">
          <span className="text-xs font-medium text-zinc-400">
            Today&apos;s Completion
          </span>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.todayRate !== null ? `${data.todayRate}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Calculated from today&apos;s checklist
          </p>
        </Card>

        <Card padding="md">
          <span className="text-xs font-medium text-zinc-400">
            Weekly Completion (7d)
          </span>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.weeklyRate !== null ? `${data.weeklyRate}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Selected range:{' '}
            {data.rangeRate !== null ? `${data.rangeRate}%` : '—'}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Current Streak
            </span>
            <Flame className="h-4 w-4 text-amber-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.currentStreakDays}{' '}
            <span className="text-sm font-normal text-zinc-400">
              {data.currentStreakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Active days (≥1 habit done)
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Best Streak
            </span>
            <Award className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.bestStreakDays}{' '}
            <span className="text-sm font-normal text-zinc-400">
              {data.bestStreakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Longest recorded run
          </p>
        </Card>
      </div>

      {/* Consistency Heatmap */}
      <Card>
        <CardHeader
          title="Consistency Heatmap"
          subtitle={`Daily habit completion intensity (${data.heatmapCells.length} days shown)`}
          action={
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((level) => (
                <span
                  key={level}
                  className={`h-3 w-3 rounded-[4px] border ${HEATMAP_COLORS[level]}`}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>
          }
        />

        {data.heatmapCells.length === 0 ? (
          <p className="mt-4 text-xs text-zinc-400">
            No dates in selected range.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {data.heatmapCells.map((cell) => (
              <div
                key={cell.dateKey}
                title={`${formatDateKeyLong(cell.dateKey)}: ${cell.completedCount}/${cell.totalHabits} (${cell.rate}%)`}
                aria-label={`${formatDateKeyLong(cell.dateKey)}: ${cell.completedCount} of ${cell.totalHabits} completed`}
                className={`h-5 w-5 rounded-md border transition-colors ${HEATMAP_COLORS[cell.level]}`}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Highest/Lowest + Per-Habit Consistency */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader
              title="Highest Consistency"
              icon={
                <TrendingUp
                  className="h-4 w-4 text-emerald-300"
                  aria-hidden="true"
                />
              }
            />
            {data.highestHabit ? (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-zinc-100">
                  {data.highestHabit.habit.title}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 tabular-nums">
                    {data.highestHabit.completedDays}/
                    {data.highestHabit.trackedDays} days
                  </span>
                  <span className="font-semibold text-emerald-300 tabular-nums">
                    {data.highestHabit.completionRate}%
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-zinc-400">
                Complete habits across tracked days to rank consistency.
              </p>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Needs Attention"
              icon={
                <TrendingDown
                  className="h-4 w-4 text-amber-300"
                  aria-hidden="true"
                />
              }
            />
            {data.lowestHabit ? (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-zinc-100">
                  {data.lowestHabit.habit.title}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 tabular-nums">
                    {data.lowestHabit.completedDays}/
                    {data.lowestHabit.trackedDays} days
                  </span>
                  <span className="font-semibold text-amber-300 tabular-nums">
                    {data.lowestHabit.completionRate}%
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-zinc-400">
                Need at least 2 tracked habits with recorded days to compare.
              </p>
            )}
          </Card>
        </div>

        <Card className="lg:col-span-8">
          <CardHeader
            title="Individual Habit Consistency"
            subtitle={
              data.trackedDaysInRange > 0
                ? `Measured across ${data.trackedDaysInRange} tracked days in range`
                : 'No habit completions recorded in this range'
            }
          />

          {data.perHabit.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-8 text-center">
              <p className="text-xs text-zinc-400">No habits configured yet.</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {data.perHabit.map((item) => (
                <li key={item.habit.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-medium text-zinc-200">
                        {item.habit.title}
                      </span>
                      <span
                        className={[
                          'shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium',
                          HABIT_CATEGORY_STYLES[item.habit.category],
                        ].join(' ')}
                      >
                        {item.habit.tag}
                      </span>
                    </div>

                    <span className="shrink-0 text-zinc-400 tabular-nums">
                      {item.completionRate !== null
                        ? `${item.completedDays}/${item.trackedDays}d (${item.completionRate}%)`
                        : 'No tracked days'}
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400"
                      style={{ width: `${item.completionRate ?? 0}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
