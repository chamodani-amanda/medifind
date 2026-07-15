import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import '../utils/leafletIcons'
import { getOpenStatus } from '../utils/openingHours'
import { getStockStatus } from '../utils/stockStatus'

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

export default function MapView({ medicineName, pharmacies, userCoords }) {
  const points = useMemo(() => {
    const pts = pharmacies.map((p) => [p.latitude, p.longitude])
    if (userCoords) pts.push([userCoords.lat, userCoords.lng])
    return pts
  }, [pharmacies, userCoords])

  return (
    <div className="h-[500px] w-full overflow-hidden rounded-xl border-2 border-gray-200 dark:border-gray-700">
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
            pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 2 }}
          >
            <Popup>Your location</Popup>
          </CircleMarker>
        )}

        {pharmacies.map((pharmacy) => {
          const openStatus = getOpenStatus(pharmacy.opening_hours)
          const stockInfo = getStockStatus(pharmacy.availability_status)

          return (
            <Marker key={pharmacy.id} position={[pharmacy.latitude, pharmacy.longitude]}>
              <Popup minWidth={220}>
                <div className="text-base">
                  <p className="text-lg font-semibold text-gray-900">{pharmacy.name}</p>

                  {medicineName && (
                    <p className="mt-1">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-sm font-medium ${stockInfo.className}`}
                      >
                        {medicineName}: {stockInfo.text}
                      </span>
                    </p>
                  )}

                  <p className={`mt-1 font-medium ${openStatus.isOpenNow ? 'text-green-700' : 'text-red-700'}`}>
                    {openStatus.label}
                  </p>

                  <a
                    href={`tel:${pharmacy.phone}`}
                    className="mt-1 block font-medium text-blue-700 hover:underline"
                  >
                    Call {pharmacy.phone}
                  </a>

                  <a
                    href={getDirectionsUrl(pharmacy, userCoords)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[44px] items-center rounded-lg bg-blue-700 px-3 py-2 font-medium text-white hover:bg-blue-800"
                  >
                    Get Directions
                  </a>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
