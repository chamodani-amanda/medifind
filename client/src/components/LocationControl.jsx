import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LOCATION_PRESETS } from '../data/locationPresets'

export default function LocationControl({ status, label, onUseDeviceLocation, onSelectPreset }) {
  const { t } = useTranslation()
  const [showPresets, setShowPresets] = useState(false)

  const statusText = {
    idle: t('location.notSet'),
    requesting: t('location.requesting'),
    granted: t('location.using', { label }),
    manual: t('location.using', { label }),
    denied: t('location.denied'),
    error: t('location.error'),
  }[status] ?? t('location.notSet')

  return (
    <div className="rounded-lg border border-gray-300 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg text-gray-800 dark:text-gray-200" aria-live="polite">
          <span aria-hidden="true">📍 </span>
          {statusText}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onUseDeviceLocation}
            className="min-h-11 rounded-lg bg-brand-700 px-4 py-2 text-base font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300"
          >
            {t('location.useMyLocation')}
          </button>
          <button
            type="button"
            onClick={() => setShowPresets((v) => !v)}
            aria-expanded={showPresets}
            className="min-h-11 rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            {t('location.chooseCity')}
          </button>
        </div>
      </div>

      {status === 'denied' && (
        <p className="mt-3 text-base text-red-700 dark:text-red-400">{t('location.deniedHint')}</p>
      )}
      {status === 'error' && (
        <p className="mt-3 text-base text-red-700 dark:text-red-400">{t('location.errorHint')}</p>
      )}

      {showPresets && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('location.chooseCityAriaLabel')}>
          {LOCATION_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => {
                onSelectPreset(preset)
                setShowPresets(false)
              }}
              className="min-h-11 rounded-lg border border-gray-300 bg-white px-4 py-2 text-base text-gray-800 hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            >
              {t(`location.cities.${preset.key}`)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
