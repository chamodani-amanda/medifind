import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../api'
import { translateError } from '../utils/translateError'
import { useGeolocation } from '../hooks/useGeolocation'
import SearchBar from './SearchBar'
import LocationControl from './LocationControl'
import PharmacyResultCard from './PharmacyResultCard'
import ViewToggle from './ViewToggle'
import MapView from './MapView'
import TextSizeToggle from './TextSizeToggle'
import LanguageSwitcher from './LanguageSwitcher'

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
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <header className="border-b border-gray-200 px-6 py-6 dark:border-gray-700">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('app.name')}</h1>
            <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{t('home.tagline')}</p>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <TextSizeToggle />
            <Link
              to="/reservations"
              className="inline-flex min-h-11 items-center rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t('nav.myReservations')}
            </Link>
            <Link
              to="/pharmacist/login"
              className="inline-flex min-h-11 items-center rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t('nav.pharmacistLogin')}
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-6 py-8">
        <SearchBar onSelectMedicine={setSelectedMedicine} />

        <div className="mt-6">
          <LocationControl
            status={location.status}
            label={location.label}
            onUseDeviceLocation={location.requestDeviceLocation}
            onSelectPreset={(preset) =>
              location.setManualLocation({ lat: preset.lat, lng: preset.lng }, t(`location.cities.${preset.key}`))
            }
          />
        </div>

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
              <p className="text-lg text-gray-600 dark:text-gray-400">{t('results.searching')}</p>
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
      </main>
    </div>
  )
}
