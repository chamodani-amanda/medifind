import i18n from '../i18n'

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const WEEKDAY_TO_KEY = { Sun: 'sun', Mon: 'mon', Tue: 'tue', Wed: 'wed', Thu: 'thu', Fri: 'fri', Sat: 'sat' }

function nowInColombo(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return { day: WEEKDAY_TO_KEY[map.weekday], minutes: Number(map.hour) * 60 + Number(map.minute) }
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = ((h + 11) % 12) + 1
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

// Computes open/closed status "right now" (Asia/Colombo time) from the
// pharmacy's structured opening_hours JSON, e.g. {"mon":{"open":"08:00","close":"21:00"},...}
// Uses the i18next singleton directly since this is a plain util, not a hook.
export function getOpenStatus(openingHoursJson, now = new Date()) {
  let hours
  try {
    hours = JSON.parse(openingHoursJson)
  } catch {
    return { isOpenNow: null, label: i18n.t('openStatus.unavailable') }
  }

  const { day, minutes } = nowInColombo(now)
  const today = hours[day]

  if (today) {
    const openMin = toMinutes(today.open)
    const closeMin = toMinutes(today.close)
    if (minutes >= openMin && minutes < closeMin) {
      return { isOpenNow: true, label: i18n.t('openStatus.openNow', { time: formatTime(today.close) }) }
    }
  }

  const todayIndex = DAY_KEYS.indexOf(day)
  for (let offset = 0; offset < 7; offset++) {
    const key = DAY_KEYS[(todayIndex + offset) % 7]
    const schedule = hours[key]
    if (!schedule) continue

    if (offset === 0) {
      if (minutes < toMinutes(schedule.open)) {
        return {
          isOpenNow: false,
          label: i18n.t('openStatus.closedOpensToday', { time: formatTime(schedule.open) }),
        }
      }
      continue
    }

    if (offset === 1) {
      return {
        isOpenNow: false,
        label: i18n.t('openStatus.closedOpensTomorrow', { time: formatTime(schedule.open) }),
      }
    }

    return {
      isOpenNow: false,
      label: i18n.t('openStatus.closedOpensDay', {
        time: formatTime(schedule.open),
        day: i18n.t(`days.${key}`),
      }),
    }
  }

  return { isOpenNow: false, label: i18n.t('openStatus.closed') }
}
