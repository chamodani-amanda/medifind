import i18n from '../i18n'

// The server stores/returns timestamps as "YYYY-MM-DD HH:MM:SS" UTC text (no
// offset marker) so this parsing works the same regardless of DB backend.
export function formatRelativeTime(sqliteUtcString) {
  if (!sqliteUtcString) return i18n.t('relativeTime.unknown')

  const date = new Date(`${sqliteUtcString.replace(' ', 'T')}Z`)
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000)

  if (diffMin < 1) return i18n.t('relativeTime.justNow')
  if (diffMin < 60) return i18n.t('relativeTime.minutesAgo', { count: diffMin })

  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return i18n.t('relativeTime.hoursAgo', { count: diffHr })

  const diffDay = Math.round(diffHr / 24)
  return i18n.t('relativeTime.daysAgo', { count: diffDay })
}
