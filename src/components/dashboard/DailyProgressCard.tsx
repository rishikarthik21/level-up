import { Target } from 'lucide-react'
import { Card, CardHeader } from '../ui/Card'

interface DailyProgressCardProps {
  completedCount: number
  totalCount: number
}

export function DailyProgressCard({
  completedCount,
  totalCount,
}: DailyProgressCardProps) {
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const radius = 34
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  const statusText =
    percentage === 100
      ? 'All daily targets completed'
      : percentage >= 50
        ? 'Solid momentum today'
        : 'Keep building daily rhythm'

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader
        title="Daily Progress"
        subtitle="Today's habit completion"
        icon={<Target className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="mt-5 flex items-center gap-5">
        <div className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
          <svg
            className="h-full w-full -rotate-90"
            viewBox="0 0 84 84"
            role="img"
            aria-label={`Daily progress ${percentage}%`}
          >
            <defs>
              <linearGradient
                id="daily-progress-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
            </defs>
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="7"
            />
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke="url(#daily-progress-gradient)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-out"
            />
          </svg>
          <span className="absolute text-base font-semibold tracking-tight text-zinc-100 tabular-nums">
            {percentage}%
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums">
            {completedCount}
            <span className="text-base font-normal text-zinc-500">
              {' '}
              / {totalCount}
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-400">{statusText}</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400 motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
