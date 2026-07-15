import { useState } from 'react'
import { LOCATION_PRESETS } from '../data/locationPresets'

const STATUS_TEXT = {
  idle: 'Location not set',
  requesting: 'Requesting your location…',
  granted: (label) => `Using ${label}`,
  manual: (label) => `Using ${label}`,
  denied: 'Location access denied',
  error: 'Location unavailable on this device',
}

export default function LocationControl({ status, label, onUseDeviceLocation, onSelectPreset }) {
  const [showPresets, setShowPresets] = useState(false)

  const textOrFn = STATUS_TEXT[status] ?? STATUS_TEXT.idle
  const statusText = typeof textOrFn === 'function' ? textOrFn(label) : textOrFn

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
            className="min-h-[44px] rounded-lg bg-blue-700 px-4 py-2 text-base font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            Use my current location
          </button>
          <button
            type="button"
            onClick={() => setShowPresets((v) => !v)}
            aria-expanded={showPresets}
            className="min-h-[44px] rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            Choose a city instead
          </button>
        </div>
      </div>

      {status === 'denied' && (
        <p className="mt-3 text-base text-red-700 dark:text-red-400">
          We couldn't access your location. Please choose your city below so we can show nearby pharmacies.
        </p>
      )}
      {status === 'error' && (
        <p className="mt-3 text-base text-red-700 dark:text-red-400">
          This device doesn't support location. Please choose your city below.
        </p>
      )}

      {showPresets && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose a city">
          {LOCATION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onSelectPreset(preset)
                setShowPresets(false)
              }}
              className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 py-2 text-base text-gray-800 hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
