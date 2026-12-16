import { Award, BookOpen, Clock, Target } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { LearningAnalyticsData, StudyTrendPoint } from '../../types/analytics'
import { formatDurationMinutes } from '../../utils/date'
import {
  SUBJECT_BADGE_STYLES,
  SUBJECT_BAR_STYLES,
} from '../learning/subjectAccentStyles'
import { Card, CardHeader } from '../ui/Card'

interface LearningAnalyticsOverviewSectionProps {
  data: LearningAnalyticsData
  rangeLabel: string
}

function StudyTrendTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload?: StudyTrendPoint }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3 py-2 shadow-xl">
      <p className="text-[11px] text-zinc-400">{point.label}</p>
      <p className="mt-0.5 text-xs font-semibold text-indigo-300 tabular-nums">
        {formatDurationMinutes(point.minutes)} ({point.hours.toFixed(1)}h)
      </p>
    </div>
  )
}

export function LearningAnalyticsOverviewSection({
  data,
  rangeLabel,
}: LearningAnalyticsOverviewSectionProps) {
  const topSubject = data.mostStudiedSubjects[0] ?? null

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Study Hours ({rangeLabel})
            </span>
            <Clock className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.rangeHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {formatDurationMinutes(data.rangeMinutes)} logged
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Weekly Goal (7d)
            </span>
            <Target className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.weeklyGoalPercent}%
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {data.weeklyHours.toFixed(1)}h / {data.weeklyGoalHours}h target
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Monthly Study (30d)
            </span>
            <BookOpen className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.monthlyHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Last 30 days total</p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Top Subject
            </span>
            <Award className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          </div>
          <p className="mt-2 truncate text-lg font-semibold text-zinc-100">
            {topSubject ? topSubject.subject.name : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {topSubject
              ? `${topSubject.hoursInRange.toFixed(1)}h (${topSubject.sharePercent}% of range)`
              : 'No study sessions in range'}
          </p>
        </Card>
      </div>

      {/* Study Trend Chart */}
      <Card>
        <CardHeader
          title="Study Activity Trend"
          subtitle={`Study hours across ${rangeLabel.toLowerCase()}`}
          action={
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {data.rangeHours.toFixed(1)}h total
            </span>
          }
        />

        {data.rangeMinutes === 0 ? (
          <div className="mt-4 flex h-[230px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 text-center">
            <p className="text-xs text-zinc-400">
              No study sessions recorded in this date range.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.trendPoints}
                margin={{ top: 10, right: 10, left: -22, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="analyticsStudyGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255, 255, 255, 0.06)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  tick={{ fill: '#71717A', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717A', fontSize: 11 }}
                  tickFormatter={(v: number) => `${v}h`}
                />
                <Tooltip content={<StudyTrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fill="url(#analyticsStudyGrad)"
                  activeDot={{ r: 4, fill: '#A78BFA', stroke: '#090A0F', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Subject Distribution & Most Studied */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Subject Time Distribution"
            subtitle={`Share of study time in ${rangeLabel.toLowerCase()}`}
          />

          {data.subjectDistribution.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              No subjects configured.
            </p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {data.subjectDistribution.map((item) => (
                <li key={item.subject.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      {item.subject.name}
                    </span>
                    <span className="text-zinc-400 tabular-nums">
                      {item.hoursInRange.toFixed(1)}h ({item.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${SUBJECT_BAR_STYLES[item.subject.accentColor]}`}
                      style={{ width: `${item.sharePercent}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Most Studied & Weekly Goal Progress"
            subtitle="Ranked by logged hours in range"
          />

          {data.mostStudiedSubjects.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              Log study sessions to rank your most studied subjects.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.mostStudiedSubjects.map((item, idx) => (
                <li
                  key={item.subject.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0D0F16] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span
                      className={`truncate rounded-md border px-2 py-0.5 text-xs font-medium ${SUBJECT_BADGE_STYLES[item.subject.accentColor]}`}
                    >
                      {item.subject.name}
                    </span>
                  </div>

                  <div className="text-right text-xs tabular-nums">
                    <p className="font-semibold text-zinc-100">
                      {formatDurationMinutes(item.minutesInRange)}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      7d goal: {item.weeklyGoalPercent}%
                    </p>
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
