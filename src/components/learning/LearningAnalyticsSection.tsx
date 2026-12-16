import { BarChart3, Clock } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  LearningSubject,
  StudyChartPoint,
  StudySession,
  SubjectProgress,
} from '../../types/learning'
import { formatDateKeyShort, formatDurationMinutes } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { SUBJECT_BADGE_STYLES, SUBJECT_BAR_STYLES } from './subjectAccentStyles'

interface LearningAnalyticsSectionProps {
  hoursThisWeek: number
  hoursThisMonth: number
  weeklyGoalHours: number
  subjectProgress: SubjectProgress[]
  weeklyChartData: StudyChartPoint[]
  monthlyChartData: StudyChartPoint[]
  recentSessions: StudySession[]
  subjectMap: Record<string, LearningSubject>
  onViewAllSessions: () => void
}

interface StudyTooltipProps {
  active?: boolean
  payload?: Array<{
    payload?: StudyChartPoint
  }>
}

function StudyChartTooltip({ active, payload }: StudyTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-xs font-semibold text-zinc-100">
        {formatDateKeyShort(point.date)}
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-400">{point.topicsSummary}</p>
      <p className="mt-1.5 text-xs font-semibold text-indigo-300 tabular-nums">
        {formatDurationMinutes(point.minutes)} ({point.hours.toFixed(1)}h)
      </p>
    </div>
  )
}

export function LearningAnalyticsSection({
  hoursThisWeek,
  hoursThisMonth,
  weeklyGoalHours,
  subjectProgress,
  weeklyChartData,
  monthlyChartData,
  recentSessions,
  subjectMap,
  onViewAllSessions,
}: LearningAnalyticsSectionProps) {
  const overallProgressPercent =
    weeklyGoalHours > 0
      ? Math.min(100, Math.round((hoursThisWeek / weeklyGoalHours) * 100))
      : 0

  return (
    <div className="space-y-4">
      {/* Weekly & Monthly Study Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <CardHeader
            title="Weekly Study Hours (7d)"
            subtitle="Daily study hours across the past 7 days"
            icon={<BarChart3 className="h-4 w-4" aria-hidden="true" />}
            action={
              <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-200 tabular-nums">
                {hoursThisWeek.toFixed(1)}h
              </span>
            }
          />

          <div className="mt-5 h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyChartData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="rgba(255, 255, 255, 0.06)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717A', fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717A', fontSize: 11 }}
                  tickFormatter={(val: number) => `${val}h`}
                  allowDecimals
                />
                <Tooltip
                  content={<StudyChartTooltip />}
                  cursor={{ fill: 'rgba(129, 140, 248, 0.08)' }}
                />
                <Bar
                  dataKey="hours"
                  fill="#818CF8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader
            title="Monthly Study Hours (30d)"
            subtitle="30-day study consistency trend"
            icon={<BarChart3 className="h-4 w-4" aria-hidden="true" />}
            action={
              <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-200 tabular-nums">
                {hoursThisMonth.toFixed(1)}h
              </span>
            }
          />

          <div className="mt-5 h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyChartData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="monthlyStudyGradient"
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
                  interval={6}
                  tick={{ fill: '#71717A', fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717A', fontSize: 11 }}
                  tickFormatter={(val: number) => `${val}h`}
                  allowDecimals
                />
                <Tooltip
                  content={<StudyChartTooltip />}
                  cursor={{
                    stroke: 'rgba(167, 139, 250, 0.28)',
                    strokeWidth: 1,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fill="url(#monthlyStudyGradient)"
                  activeDot={{
                    r: 4,
                    fill: '#A78BFA',
                    stroke: '#090A0F',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Subject-wise Goal Progress & Recent Learning Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader
            title="Subject Breakdown"
            subtitle={`Overall weekly goal: ${hoursThisWeek.toFixed(1)}h / ${weeklyGoalHours}h (${overallProgressPercent}%)`}
          />

          {subjectProgress.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              No subjects configured yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {subjectProgress.map(
                ({
                  subject,
                  hoursThisWeek: subjectHours,
                  totalHours,
                  progressPercent,
                }) => (
                  <div key={subject.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200">
                        {subject.name}
                      </span>
                      <span className="text-zinc-400 tabular-nums">
                        {subjectHours.toFixed(1)}h / {subject.weeklyGoalHours}h
                        <span className="ml-1.5 text-zinc-500">
                          ({totalHours.toFixed(1)}h all-time)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${SUBJECT_BAR_STYLES[subject.accentColor]}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title="Recent Learning Activity"
            subtitle="Latest recorded study sessions"
            action={
              recentSessions.length > 0 && (
                <button
                  type="button"
                  onClick={onViewAllSessions}
                  className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  View all
                </button>
              )
            }
          />

          {recentSessions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-10 text-center">
              <p className="text-sm font-medium text-zinc-200">
                No study sessions logged yet
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Log a study session to populate your weekly and monthly learning
                analytics.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.05]">
              {recentSessions.slice(0, 5).map((session) => {
                const subject = subjectMap[session.subjectId]
                const badgeStyle = subject
                  ? SUBJECT_BADGE_STYLES[subject.accentColor]
                  : 'border-white/[0.1] bg-[#171A26] text-zinc-300'

                return (
                  <li key={session.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          {subject?.name ?? 'Subject'}
                        </span>
                        <span className="truncate text-sm font-medium text-zinc-200">
                          {session.topic}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-zinc-400 tabular-nums">
                        <span className="inline-flex items-center gap-1 text-zinc-300">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatDurationMinutes(session.durationMinutes)}
                        </span>
                        <span className="text-zinc-500">
                          {formatDateKeyShort(session.date)}
                        </span>
                      </div>
                    </div>
                    {session.notes && (
                      <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
                        {session.notes}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
