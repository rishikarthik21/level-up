import { Calendar, NotebookPen, Smile } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { JournalAnalyticsData, JournalTrendPoint } from '../../types/analytics'
import { JOURNAL_MOOD_STYLES } from '../journal/journalConstants'
import { Card, CardHeader } from '../ui/Card'

interface JournalAnalyticsSectionProps {
  data: JournalAnalyticsData
  rangeLabel: string
}

function JournalTrendTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload?: JournalTrendPoint }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3 py-2 shadow-xl">
      <p className="text-[11px] text-zinc-400">{point.label}</p>
      <p className="mt-0.5 text-xs font-semibold text-purple-300 tabular-nums">
        {point.entries} {point.entries === 1 ? 'entry' : 'entries'}
      </p>
    </div>
  )
}

export function JournalAnalyticsSection({
  data,
  rangeLabel,
}: JournalAnalyticsSectionProps) {
  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Entries ({rangeLabel})
            </span>
            <NotebookPen
              className="h-4 w-4 text-purple-300"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.totalInRange}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
            Across {data.activeDaysInRange}{' '}
            {data.activeDaysInRange === 1 ? 'day' : 'days'}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Journaling Frequency
            </span>
            <Calendar className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.entriesPerWeekAvg.toFixed(1)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Average entries / week
          </p>
        </Card>

        <Card padding="md">
          <span className="text-xs font-medium text-zinc-400">
            Entries (Last 7d)
          </span>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.entriesLast7Days}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Weekly reflection count
          </p>
        </Card>

        <Card padding="md">
          <span className="text-xs font-medium text-zinc-400">
            Entries (Last 30d)
          </span>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {data.entriesLast30Days}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Monthly reflection count
          </p>
        </Card>
      </div>

      {/* Entries Trend & Mood Distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="flex flex-col justify-between lg:col-span-7">
          <CardHeader
            title="Journal Entries Over Time"
            subtitle={`Entry frequency across ${rangeLabel.toLowerCase()}`}
          />

          {data.totalInRange === 0 ? (
            <div className="mt-4 flex h-[230px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 text-center">
              <p className="text-xs text-zinc-400">
                No journal entries recorded in this date range.
              </p>
            </div>
          ) : (
            <div className="mt-4 h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.trendPoints}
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
                    interval="preserveStartEnd"
                    tick={{ fill: '#71717A', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{ fill: '#71717A', fontSize: 11 }}
                  />
                  <Tooltip
                    content={<JournalTrendTooltip />}
                    cursor={{ fill: 'rgba(192, 132, 252, 0.08)' }}
                  />
                  <Bar
                    dataKey="entries"
                    fill="#C084FC"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Mood Distribution"
            subtitle="Mood tags across entries in range"
            icon={<Smile className="h-4 w-4" aria-hidden="true" />}
          />

          {data.moodDistribution.length === 0 ? (
            <div className="mt-4 flex h-[230px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 text-center">
              <p className="text-xs text-zinc-400">
                Write journal entries with mood tags to see your mood breakdown.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.moodDistribution.map((item) => {
                const badgeClass =
                  item.mood === 'Unlabeled'
                    ? 'border-white/[0.1] bg-[#171A26] text-zinc-400'
                    : JOURNAL_MOOD_STYLES[item.mood]

                return (
                  <li key={item.mood} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {item.mood}
                      </span>
                      <span className="text-zinc-400 tabular-nums">
                        {item.count} {item.count === 1 ? 'entry' : 'entries'} (
                        {item.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-purple-400"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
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
