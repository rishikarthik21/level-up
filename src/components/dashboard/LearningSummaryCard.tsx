import { BookOpen } from 'lucide-react'
import type { SubjectProgress } from '../../types/learning'
import { SUBJECT_BAR_STYLES } from '../learning/subjectAccentStyles'
import { Card, CardHeader } from '../ui/Card'

interface LearningSummaryCardProps {
  hoursToday: number
  hoursThisWeek: number
  weeklyGoalHours: number
  subjectProgress: SubjectProgress[]
  onManageLearning?: () => void
}

export function LearningSummaryCard({
  hoursToday,
  hoursThisWeek,
  weeklyGoalHours,
  subjectProgress,
  onManageLearning,
}: LearningSummaryCardProps) {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader
        title="Learning Hours"
        subtitle={`Goal: ${weeklyGoalHours}h this week`}
        icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
        action={
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300 tabular-nums">
              +{hoursToday.toFixed(1)}h today
            </span>
            {onManageLearning && (
              <button
                type="button"
                onClick={onManageLearning}
                className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Manage
              </button>
            )}
          </div>
        }
      />

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums">
            {hoursThisWeek.toFixed(1)}h
          </span>
          <span className="text-xs text-zinc-500">logged this week</span>
        </div>

        {subjectProgress.length === 0 ? (
          <p className="mt-4 text-xs text-zinc-400">
            No subjects configured yet. Open Learning to add subjects.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {subjectProgress.slice(0, 4).map((item) => (
              <div key={item.subject.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-medium text-zinc-300">
                    {item.subject.name}
                  </span>
                  <span className="shrink-0 text-zinc-400 tabular-nums">
                    {item.hoursThisWeek.toFixed(1)}h /{' '}
                    {item.subject.weeklyGoalHours}h
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${SUBJECT_BAR_STYLES[item.subject.accentColor]}`}
                    style={{ width: `${item.progressPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
