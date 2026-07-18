import { useTranslation } from 'react-i18next'

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const DEFAULT_OPEN = '08:00'
const DEFAULT_CLOSE = '20:00'

// Shared by PharmacyDetailsPage (editing an existing pharmacy) and
// PharmacistRegisterPage (setting hours for a brand new one) — both just
// hold the same `{"mon":{"open":...,"close":...},...}` shape in state and
// pass it down as `hours`/`onChange`.
export default function OpeningHoursEditor({ hours, onChange }) {
  const { t } = useTranslation()

  function toggleDay(key) {
    onChange({
      ...hours,
      [key]: hours[key] ? null : { open: DEFAULT_OPEN, close: DEFAULT_CLOSE },
    })
  }

  function updateDayTime(key, field, value) {
    onChange({ ...hours, [key]: { ...hours[key], [field]: value } })
  }

  return (
    <fieldset>
      <legend className="mb-3 text-lg font-medium text-gray-900 dark:text-gray-100">
        {t('openingHoursEditor.legend')}
      </legend>
      <div className="space-y-3">
        {DAY_KEYS.map((key) => {
          const schedule = hours[key]
          const dayLabel = t(`days.${key}`)
          return (
            <div
              key={key}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
            >
              <label className="flex min-h-11 w-36 items-center gap-2 text-lg text-gray-900 dark:text-gray-100">
                <input
                  type="checkbox"
                  checked={!!schedule}
                  onChange={() => toggleDay(key)}
                  className="h-6 w-6"
                />
                {dayLabel}
              </label>

              {schedule ? (
                <div className="flex items-center gap-2">
                  <label htmlFor={`${key}-open`} className="sr-only">
                    {t('openingHoursEditor.to')} ({dayLabel})
                  </label>
                  <input
                    id={`${key}-open`}
                    type="time"
                    value={schedule.open}
                    onChange={(e) => updateDayTime(key, 'open', e.target.value)}
                    className="h-11 rounded-lg border-2 border-gray-400 px-2 text-lg text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  />
                  <span className="text-gray-600 dark:text-gray-400">{t('openingHoursEditor.to')}</span>
                  <label htmlFor={`${key}-close`} className="sr-only">
                    {t('openingHoursEditor.to')} ({dayLabel})
                  </label>
                  <input
                    id={`${key}-close`}
                    type="time"
                    value={schedule.close}
                    onChange={(e) => updateDayTime(key, 'close', e.target.value)}
                    className="h-11 rounded-lg border-2 border-gray-400 px-2 text-lg text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  />
                </div>
              ) : (
                <span className="text-lg text-gray-600 dark:text-gray-400">{t('openingHoursEditor.closed')}</span>
              )}
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}
