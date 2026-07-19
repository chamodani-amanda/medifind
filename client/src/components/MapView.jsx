import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, CircleMarker, Popup, useMap } from 'react-leaflet'
import { useTranslation } from 'react-i18next'
import 'leaflet/dist/leaflet.css'
import '../utils/leafletIcons'
import { getOpenStatus } from '../utils/openingHours'
import { getStockStatus } from '../utils/stockStatus'
import { useToast } from '../context/ToastContext'
import ReservationDialog from './ReservationDialog'

const SRI_LANKA_CENTER = [7.8731, 80.7718]

function getDirectionsUrl(pharmacy, userCoords) {
  const params = new URLSearchParams({
    api: '1',
    destination: `${pharmacy.latitude},${pharmacy.longitude}`,
  })
  if (userCoords) params.set('origin', `${userCoords.lat},${userCoords.lng}`)
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

function FitBounds({ points }) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], 14)
    } else {
      map.fitBounds(points, { padding: [48, 48] })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, JSON.stringify(points)])

  return null
}

export default function MapView({ medicine, pharmacies, userCoords }) {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [reservingPharmacy, setReservingPharmacy] = useState(null)

  const points = useMemo(() => {
    const pts = pharmacies.map((p) => [p.latitude, p.longitude])
    if (userCoords) pts.push([userCoords.lat, userCoords.lng])
    return pts
  }, [pharmacies, userCoords])

  function handleReserved(pharmacy) {
    setReservingPharmacy(null)
    showToast(t('results.reservedToast', { pharmacy: pharmacy.name }))
  }

  return (
    <div
      className="h-125 w-full overflow-hidden rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700"
      role="application"
      aria-label={t('viewToggle.map')}
    >
      <MapContainer
        center={userCoords ? [userCoords.lat, userCoords.lng] : SRI_LANKA_CENTER}
        zoom={userCoords ? 13 : 7}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds points={points} />

        {userCoords && (
          <CircleMarker
            center={[userCoords.lat, userCoords.lng]}
            radius={9}
            pathOptions={{ color: '#0f766e', fillColor: '#14b8a6', fillOpacity: 0.9, weight: 2 }}
          >
            <Popup>{t('location.yourLocation')}</Popup>
          </CircleMarker>
        )}

        {pharmacies.map((pharmacy) => {
          const openStatus = getOpenStatus(pharmacy.opening_hours)
          const stockInfo = getStockStatus(pharmacy.availability_status)
          const canReserve = pharmacy.availability_status !== 'out_of_stock'

          return (
            <Marker key={pharmacy.id} position={[pharmacy.latitude, pharmacy.longitude]}>
              <Popup minWidth={220}>
                <div className="text-base">
                  <p className="text-lg font-semibold text-gray-900">{pharmacy.name}</p>

                  {medicine && (
                    <p className="mt-1">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-sm font-medium ${stockInfo.className}`}
                      >
                        {medicine.brand_name}: {t(stockInfo.key)}
                      </span>
                    </p>
                  )}

                  <p className={`mt-1 font-medium ${openStatus.isOpenNow ? 'text-green-700' : 'text-red-700'}`}>
                    {openStatus.label}
                  </p>

                  <a
                    href={`tel:${pharmacy.phone}`}
                    className="mt-1 block font-medium text-brand-700 hover:underline"
                  >
                    {t('results.call', { phone: pharmacy.phone })}
                  </a>

                  <a
                    href={getDirectionsUrl(pharmacy, userCoords)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-brand-700 px-3 py-2 font-medium text-white hover:bg-brand-800"
                  >
                    {t('results.getDirections')}
                  </a>

                  {canReserve && medicine && (
                    <button
                      type="button"
                      onClick={() => setReservingPharmacy(pharmacy)}
                      aria-label={`${t('results.reserve')}: ${medicine.brand_name} — ${pharmacy.name}`}
                      className="mt-2 block w-full min-h-11 rounded-lg border-2 border-brand-700 px-3 py-2 font-medium text-brand-700 hover:bg-brand-50"
                    >
                      {t('results.reserve')}
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {reservingPharmacy && (
        <ReservationDialog
          medicine={medicine}
          pharmacy={reservingPharmacy}
          onClose={() => setReservingPharmacy(null)}
          onReserved={() => handleReserved(reservingPharmacy)}
        />
      )}
    </div>
  )
}
