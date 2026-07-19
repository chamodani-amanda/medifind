import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../api'
import { translateError } from '../utils/translateError'
import { useGeolocation } from '../hooks/useGeolocation'
import SearchBar from './SearchBar'
import LocationControl from './LocationControl'
import PharmacyResultCard from './PharmacyResultCard'
import ViewToggle from './ViewToggle'
import MapView from './MapView'
import Skeleton from './Skeleton'

function SearchFeatureIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3" />
    </svg>
  )
}

function NearbyFeatureIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z"
      />
      <circle cx="12" cy="10" r="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ReserveFeatureIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 3" />
    </svg>
  )
}

const FEATURES = [
  { key: 'search', Icon: SearchFeatureIcon },
  { key: 'nearby', Icon: NearbyFeatureIcon },
  { key: 'reserve', Icon: ReserveFeatureIcon },
]

function ResultCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-700">
      <div className="flex items-start justify-between gap-3">
        <div className="w-2/3 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="mt-4 flex gap-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="mt-4 h-11 w-full rounded-lg" />
    </div>
  )
}

export default function MedicineSearchPage() {
  const { t } = useTranslation()
  const location = useGeolocation()
  const [selectedMedicine, setSelectedMedicine] = useState(null)
  const [pharmacies, setPharmacies] = useState([])
  const [loadingResults, setLoadingResults] = useState(false)
  const [resultsError, setResultsError] = useState(null)
  const [viewMode, setViewMode] = useState('list')

  useEffect(() => {
    location.requestDeviceLocation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!selectedMedicine) return
    let ignore = false

    setLoadingResults(true)
    setResultsError(null)

    const params = new URLSearchParams()
    if (location.coords) {
      params.set('lat', location.coords.lat)
      params.set('lng', location.coords.lng)
    }

    apiFetch(`/medicines/${selectedMedicine.id}/pharmacies?${params.toString()}`)
      .then((data) => {
        if (!ignore) setPharmacies(data)
      })
      .catch((err) => {
        if (!ignore) setResultsError(translateError(err))
      })
      .finally(() => {
        if (!ignore) setLoadingResults(false)
      })

    return () => {
      ignore = true
    }
  }, [selectedMedicine, location.coords])

  return (
    <div>
      <section className="relative bg-white px-6 py-10 dark:bg-gray-900 sm:py-14">
        <div aria-hidden="true" className="hero-backdrop pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white/70 dark:bg-gray-900/70" />

        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">{t('home.tagline')}</h1>

          <div className="mx-auto mt-8 max-w-2xl text-left">
            <SearchBar onSelectMedicine={setSelectedMedicine} />
          </div>
        </div>

        <div className="relative mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
          {FEATURES.map(({ key, Icon }) => (
            <div
              key={key}
              className="rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t(`home.features.${key}.title`)}
              </h2>
              <p className="mt-1 text-base text-gray-600 dark:text-gray-400">
                {t(`home.features.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-8">
        <LocationControl
          status={location.status}
          label={location.label}
          onUseDeviceLocation={location.requestDeviceLocation}
          onSelectPreset={(preset) =>
            location.setManualLocation({ lat: preset.lat, lng: preset.lng }, t(`location.cities.${preset.key}`))
          }
        />

        {selectedMedicine && (
          <section className="mt-8" aria-live="polite">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {t('results.heading', { medicine: selectedMedicine.brand_name })}
              </h2>
              {!loadingResults && !resultsError && pharmacies.length > 0 && (
                <ViewToggle value={viewMode} onChange={setViewMode} />
              )}
            </div>

            {loadingResults && (
              <div>
                <span className="sr-only">{t('results.searching')}</span>
                <div aria-hidden="true" className="space-y-4">
                  <ResultCardSkeleton />
                  <ResultCardSkeleton />
                </div>
              </div>
            )}

            {resultsError && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300">
                {t('results.loadFailed', { error: resultsError })}
              </p>
            )}

            {!loadingResults && !resultsError && pharmacies.length === 0 && (
              <p className="text-lg text-gray-600 dark:text-gray-400">{t('results.empty')}</p>
            )}

            {!loadingResults && !resultsError && pharmacies.length > 0 && viewMode === 'list' && (
              <ul className="space-y-4">
                {pharmacies.map((pharmacy) => (
                  <PharmacyResultCard key={pharmacy.id} pharmacy={pharmacy} medicine={selectedMedicine} />
                ))}
              </ul>
            )}

            {!loadingResults && !resultsError && pharmacies.length > 0 && viewMode === 'map' && (
              <MapView medicine={selectedMedicine} pharmacies={pharmacies} userCoords={location.coords} />
            )}
          </section>
        )}
      </div>
    </div>
  )
}
