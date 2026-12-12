const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

/** Returns today's local date in YYYY-MM-DD format. */
export function getTodayISODate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Generates a compact unique ID for scenes and cast members. */
export function createId(prefix = 'item'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

/** Converts 24-hour "HH:mm" into readable 12-hour production time (e.g. "6:30 AM"). */
export function formatTimeDisplay(time24: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time24.trim())
  if (!match) return time24.trim() || '—'

  const hours24 = Number(match[1])
  const minutes = match[2]
  const period = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${minutes} ${period}`
}

/** Formats "YYYY-MM-DD" without UTC timezone drift into e.g. "Saturday, December 12, 2026". */
export function formatDateDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) return isoDate.trim() || 'Date TBD'

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return isoDate.trim() || 'Date TBD'
  }

  const weekday = WEEKDAY_NAMES[date.getDay()]
  const monthName = MONTH_NAMES[date.getMonth()]
  return `${weekday}, ${monthName} ${day}, ${year}`
}

/** Formats an ISO timestamp for the subtle header save indicator. */
export function formatSavedTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}
