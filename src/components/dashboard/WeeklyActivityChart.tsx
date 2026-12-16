import { Activity } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { WeeklyActivityPoint } from '../../types/dashboard'
import { formatDateKeyShort } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'

interface WeeklyActivityChartProps {
  data: WeeklyActivityPoint[]
}

interface ChartTooltipProps {
  active?: boolean
  payload?: Array<{
    dataKey?: string
    name?: string
    value?: number
    payload?: WeeklyActivityPoint
  }>
}

function ActivityTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-xs font-semibold text-zinc-100">
        {formatDateKeyShort(point.date)}
      </p>
      {point.focusHighlight && (
        <p className="mt-0.5 text-[11px] text-zinc-400">
          {point.focusHighlight}
        </p>
      )}
      <div className="mt-2 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-indigo-400" />
            Learning
          </span>
          <span className="font-medium text-zinc-100">
            {point.learningHours.toFixed(1)}h
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Football
          </span>
          <span className="font-medium text-zinc-100">
            {point.fitnessHours.toFixed(1)}h
          </span>
        </div>
        {point.workoutCount > 0 && (
          <div className="flex items-center justify-between gap-4 text-zinc-400">
            <span>Workouts</span>
            <span className="font-medium text-zinc-200">
              {point.workoutCount}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function WeeklyActivityChart({ data }: WeeklyActivityChartProps) {
  const totalWeeklyHours = data.reduce(
    (sum, day) => sum + day.learningHours + day.fitnessHours,
    0,
  )

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader
        title="Weekly Activity"
        subtitle="Logged learning & football hours across the past 7 days"
        icon={<Activity className="h-4 w-4" aria-hidden="true" />}
        action={
          <div className="flex items-center gap-4 text-xs">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              Learning
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              Football
            </span>
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 font-medium text-zinc-200 tabular-nums">
              {totalWeeklyHours.toFixed(1)}h total
            </span>
          </div>
        }
      />

      <div className="mt-5 h-[250px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
          >
            <defs>
              <linearGradient id="learningGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818CF8" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fitnessGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.24} />
                <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="rgba(255, 255, 255, 0.06)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#71717A', fontSize: 11 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#71717A', fontSize: 11 }}
              tickFormatter={(value: number) => `${value}h`}
              domain={[0, (dataMax: number) => Math.max(2, Math.ceil(dataMax))]}
            />
            <Tooltip
              content={<ActivityTooltip />}
              cursor={{ stroke: 'rgba(129, 140, 248, 0.28)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="learningHours"
              name="Learning"
              stroke="#818CF8"
              strokeWidth={2}
              fill="url(#learningGradient)"
              activeDot={{
                r: 4,
                fill: '#818CF8',
                stroke: '#090A0F',
                strokeWidth: 2,
              }}
            />
            <Area
              type="monotone"
              dataKey="fitnessHours"
              name="Football"
              stroke="#A78BFA"
              strokeWidth={2}
              fill="url(#fitnessGradient)"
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
  )
}
