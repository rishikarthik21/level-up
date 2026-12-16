import { useMemo, useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDateKeyLong, getLocalDateKey, parseLocalDateKey } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'

interface JournalCalendarProps {
  todayKey: string
  selectedDateKey: string | null
  entryCountByDate: Record<string, number>
  onSelectDate: (dateKey: string | null) => void
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

interface CalendarDayCell {
  dateKey: string
  dayNumber: number
  inCurrentMonth: boolean
}

function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const firstDay = new Date(year, monthIndex, 1)
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7
  const gridStart = new Date(year, monthIndex, 1 - startOffset)

  const cells: CalendarDayCell[] = []
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    )
    cells.push({
      dateKey: getLocalDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    })
  }
  return cells
}

export function JournalCalendar({
  todayKey,
  selectedDateKey,
  entryCountByDate,
  onSelectDate,
}: JournalCalendarProps) {
  const [viewMonth, setViewMonth] = useState(() => {
    const anchor = parseLocalDateKey(selectedDateKey ?? todayKey)
    return { year: anchor.getFullYear(), monthIndex: anchor.getMonth() }
  })

  const cells = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.monthIndex),
    [viewMonth.year, viewMonth.monthIndex],
  )

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(new Date(viewMonth.year, viewMonth.monthIndex, 1)),
    [viewMonth.year, viewMonth.monthIndex],
  )

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.monthIndex + delta, 1)
      return { year: next.getFullYear(), monthIndex: next.getMonth() }
    })
  }

  const jumpToToday = () => {
    const today = parseLocalDateKey(todayKey)
    setViewMonth({ year: today.getFullYear(), monthIndex: today.getMonth() })
    onSelectDate(todayKey)
  }

  return (
    <Card padding="md">
      <CardHeader
        title="Calendar"
        subtitle="Days with entries are marked"
        icon={<CalendarIcon className="h-4 w-4" aria-hidden="true" />}
        action={
          <button
            type="button"
            onClick={jumpToToday}
            className="rounded-lg border border-white/[0.08] bg-[#171A26] px-2.5 py-1 text-[11px] font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            Today
          </button>
        }
      />

      {/* Month Switcher */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-[#171A26] text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="text-xs font-semibold tracking-wide text-zinc-200">
          {monthLabel}
        </span>

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-[#171A26] text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((day) => (
          <span
            key={day}
            className="py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const entryCount = entryCountByDate[cell.dateKey] ?? 0
          const isSelected = selectedDateKey === cell.dateKey
          const isToday = todayKey === cell.dateKey

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() =>
                onSelectDate(isSelected ? null : cell.dateKey)
              }
              aria-pressed={isSelected}
              aria-label={`${formatDateKeyLong(cell.dateKey)}${
                entryCount > 0
                  ? `, ${entryCount} ${entryCount === 1 ? 'entry' : 'entries'}`
                  : ''
              }`}
              className={[
                'relative flex h-9 flex-col items-center justify-center rounded-lg border text-xs tabular-nums transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                isSelected
                  ? 'border-indigo-400/60 bg-indigo-500/20 font-semibold text-indigo-100'
                  : isToday
                    ? 'border-indigo-400/30 bg-[#171A26] font-medium text-zinc-100'
                    : cell.inCurrentMonth
                      ? 'border-transparent text-zinc-300 hover:bg-white/[0.05]'
                      : 'border-transparent text-zinc-600 hover:bg-white/[0.03] hover:text-zinc-400',
              ].join(' ')}
            >
              <span>{cell.dayNumber}</span>
              {entryCount > 0 && (
                <span
                  aria-hidden="true"
                  className={[
                    'mt-0.5 h-1 w-1 rounded-full',
                    isSelected ? 'bg-indigo-200' : 'bg-indigo-400',
                  ].join(' ')}
                />
              )}
            </button>
          )
        })}
      </div>

      {selectedDateKey && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px]">
          <span className="truncate text-zinc-400 tabular-nums">
            Filtered: {selectedDateKey}
          </span>
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className="shrink-0 font-medium text-indigo-300 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            Show all
          </button>
        </div>
      )}
    </Card>
  )
}
