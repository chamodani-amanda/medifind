import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import { useGeolocation } from '../hooks/useGeolocation'
import SearchBar from './SearchBar'
import LocationControl from './LocationControl'
import PharmacyResultCard from './PharmacyResultCard'
import ViewToggle from './ViewToggle'
import MapView from './MapView'

export default function MedicineSearchPage() {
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
        if (!ignore) setResultsError(err.message)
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
      <header className="border-b border-gray-200 px-6 py-6 dark:border-gray-700">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">MediFind</h1>
        <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">
          Find medicine availability at pharmacies near you
        </p>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        <SearchBar onSelectMedicine={setSelectedMedicine} />

        <div className="mt-6">
          <LocationControl
            status={location.status}
            label={location.label}
            onUseDeviceLocation={location.requestDeviceLocation}
            onSelectPreset={(preset) =>
              location.setManualLocation({ lat: preset.lat, lng: preset.lng }, preset.label)
            }
          />
        </div>

        {selectedMedicine && (
          <section className="mt-8" aria-live="polite">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                Pharmacies with {selectedMedicine.brand_name}
              </h2>
              {!loadingResults && !resultsError && pharmacies.length > 0 && (
                <ViewToggle value={viewMode} onChange={setViewMode} />
              )}
            </div>

            {loadingResults && (
              <p className="text-lg text-gray-600 dark:text-gray-400">Searching nearby pharmacies…</p>
            )}

            {resultsError && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300">
                Couldn't load pharmacies: {resultsError}
              </p>
            )}

            {!loadingResults && !resultsError && pharmacies.length === 0 && (
              <p className="text-lg text-gray-600 dark:text-gray-400">
                No pharmacies currently have this medicine in our records.
              </p>
            )}

            {!loadingResults && !resultsError && pharmacies.length > 0 && viewMode === 'list' && (
              <ul className="space-y-4">
                {pharmacies.map((pharmacy) => (
                  <PharmacyResultCard key={pharmacy.id} pharmacy={pharmacy} />
                ))}
              </ul>
            )}

            {!loadingResults && !resultsError && pharmacies.length > 0 && viewMode === 'map' && (
              <MapView
                medicineName={selectedMedicine.brand_name}
                pharmacies={pharmacies}
                userCoords={location.coords}
              />
            )}
          </section>
        )}
      </main>
    </div>
  )
}
