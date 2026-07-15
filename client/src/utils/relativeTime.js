// SQLite's datetime('now') returns UTC as "YYYY-MM-DD HH:MM:SS" with no offset marker.
export function formatRelativeTime(sqliteUtcString) {
  if (!sqliteUtcString) return 'Last updated unknown'

  const date = new Date(`${sqliteUtcString.replace(' ', 'T')}Z`)
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000)

  if (diffMin < 1) return 'Updated just now'
  if (diffMin < 60) return `Updated ${diffMin} minute${diffMin === 1 ? '' : 's'} ago`

  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `Updated ${diffHr} hour${diffHr === 1 ? '' : 's'} ago`

  const diffDay = Math.round(diffHr / 24)
  return `Updated ${diffDay} day${diffDay === 1 ? '' : 's'} ago`
}
