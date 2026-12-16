import { useMemo } from 'react'
import { Dumbbell, Scale, Trophy } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  FitnessAnalyticsData,
  WeeklyFitnessTrendPoint,
} from '../../types/analytics'
import { formatDateKeyLong, formatDateKeyShort } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'

interface FitnessAnalyticsSectionProps {
  data: FitnessAnalyticsData
}

interface WeightChartPoint {
  date: string
  label: string
  weightKg: number
}

function WeightTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload?: WeightChartPoint }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3 py-2 shadow-xl">
      <p className="text-[11px] text-zinc-400">{formatDateKeyLong(point.date)}</p>
      <p className="mt-0.5 text-sm font-semibold text-zinc-100 tabular-nums">
        {point.weightKg.toFixed(1)} kg
      </p>
    </div>
  )
}

function WeeklyFitnessTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload?: WeeklyFitnessTrendPoint }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3.5 py-2.5 shadow-xl">
      <p className="text-xs font-semibold text-zinc-100">
        Week of {point.label}
      </p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <p className="text-indigo-300">Workouts: {point.workouts}</p>
        <p className="text-sky-300">
          Football: {point.footballSessions} ({point.footballHours.toFixed(1)}h)
        </p>
      </div>
    </div>
  )
}

export function FitnessAnalyticsSection({ data }: FitnessAnalyticsSectionProps) {
  const weightChartData = useMemo<WeightChartPoint[]>(
    () =>
      data.weightEntriesInRange.map((entry) => ({
        date: entry.date,
        label: formatDateKeyShort(entry.date),
        weightKg: entry.weightKg,
      })),
    [data.weightEntriesInRange],
  )

  const yDomain = useMemo<[number, number]>(() => {
    const values = data.weightEntriesInRange.map((e) => e.weightKg)
    if (data.targetWeightKg !== null) values.push(data.targetWeightKg)
    if (values.length === 0) return [50, 70]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const pad = Math.max(1.5, (max - min) * 0.25)
    return [Math.floor((min - pad) * 10) / 10, Math.ceil((max + pad) * 10) / 10]
  }, [data.targetWeightKg, data.weightEntriesInRange])

  const latestWeight =
    data.weightEntriesInRange[data.weightEntriesInRange.length - 1] ?? null

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Weight Change in Range
            </span>
            <Scale className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.weightDeltaInRange !== null
              ? `${data.weightDeltaInRange > 0 ? '+' : ''}${data.weightDeltaInRange.toFixed(1)} kg`
              : latestWeight
                ? `${latestWeight.weightKg.toFixed(1)} kg`
                : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {data.weightEntriesInRange.length}{' '}
            {data.weightEntriesInRange.length === 1 ? 'entry' : 'entries'} in
            range
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Workouts Logged
            </span>
            <Dumbbell className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.workoutCountInRange}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Across {data.weeklyTrends.length}{' '}
            {data.weeklyTrends.length === 1 ? 'week' : 'weeks'}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Football Activity
            </span>
            <Trophy className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.footballCountInRange}{' '}
            <span className="text-sm font-normal text-zinc-400">
              {data.footballCountInRange === 1 ? 'session' : 'sessions'}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            {data.footballMinutesInRange} minutes total
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <CardHeader
            title="Weight Progression"
            subtitle="Measurements within selected range"
          />

          {weightChartData.length === 0 ? (
            <div className="mt-4 flex h-[230px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 text-center">
              <p className="text-xs text-zinc-400">
                No weight entries recorded in this date range.
              </p>
            </div>
          ) : (
            <div className="mt-4 h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weightChartData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="analyticsWeightGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#818CF8" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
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
                    tick={{ fill: '#71717A', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#71717A', fontSize: 11 }}
                    tickFormatter={(v: number) => `${v}kg`}
                    domain={yDomain}
                  />
                  <Tooltip content={<WeightTooltip />} />
                  {data.targetWeightKg !== null && (
                    <ReferenceLine
                      y={data.targetWeightKg}
                      stroke="#A78BFA"
                      strokeDasharray="4 4"
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="weightKg"
                    stroke="#818CF8"
                    strokeWidth={2}
                    fill="url(#analyticsWeightGrad)"
                    dot={{ r: 3.5, fill: '#818CF8', stroke: '#090A0F', strokeWidth: 1.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader
            title="Weekly Fitness Trends"
            subtitle="Workouts & football sessions per week"
            action={
              <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-indigo-400" />
                  Workouts
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Football
                </span>
              </div>
            }
          />

          {data.workoutCountInRange === 0 && data.footballCountInRange === 0 ? (
            <div className="mt-4 flex h-[230px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 text-center">
              <p className="text-xs text-zinc-400">
                Log workouts or football sessions to visualize weekly trends.
              </p>
            </div>
          ) : (
            <div className="mt-4 h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.weeklyTrends}
                  margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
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
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{ fill: '#71717A', fontSize: 11 }}
                  />
                  <Tooltip
                    content={<WeeklyFitnessTooltip />}
                    cursor={{ fill: 'rgba(129, 140, 248, 0.08)' }}
                  />
                  <Bar
                    dataKey="workouts"
                    fill="#818CF8"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="footballSessions"
                    fill="#38BDF8"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Distributions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Workout Type Distribution"
            subtitle="Breakdown by logged workout focus"
          />

          {data.workoutTypeDistribution.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              No workout sessions recorded in this range.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.workoutTypeDistribution.map((slice) => (
                <li key={slice.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      {slice.label}
                    </span>
                    <span className="text-zinc-400 tabular-nums">
                      {slice.count}{' '}
                      {slice.count === 1 ? 'session' : 'sessions'} (
                      {slice.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-indigo-400"
                      style={{ width: `${slice.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Football Session Types"
            subtitle="Breakdown by match, training, or drills"
          />

          {data.footballTypeDistribution.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              No football sessions recorded in this range.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.footballTypeDistribution.map((slice) => (
                <li key={slice.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      {slice.label}
                    </span>
                    <span className="text-zinc-400 tabular-nums">
                      {slice.count}{' '}
                      {slice.count === 1 ? 'session' : 'sessions'} (
                      {slice.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${slice.percentage}%` }}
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
