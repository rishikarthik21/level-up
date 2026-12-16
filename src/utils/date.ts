/**
 * Returns a local calendar date key in YYYY-MM-DD format without UTC drift.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses a YYYY-MM-DD key into a local Date at midnight to avoid timezone shifts.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)

  if (!year || !month || !day) {
    return new Date()
  }

  return new Date(year, month - 1, day)
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const date = parseLocalDateKey(dateKey)
  date.setDate(date.getDate() + deltaDays)
  return getLocalDateKey(date)
}

export function formatDateKeyLong(dateKey: string): string {
  const date = parseLocalDateKey(dateKey)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatDateKeyShort(dateKey: string): string {
  const date = parseLocalDateKey(dateKey)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function getRecentDateKeys(anchorDateKey: string, count: number): string[] {
  const keys: string[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    keys.push(shiftDateKey(anchorDateKey, -offset))
  }
  return keys
}

export function formatWeekdayShort(dateKey: string): string {
  const date = parseLocalDateKey(dateKey)
  return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date)
}

export function formatMonthDayShort(dateKey: string): string {
  const date = parseLocalDateKey(dateKey)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatDurationMinutes(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(safeMinutes / 60)
  const minutes = safeMinutes % 60

  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}
