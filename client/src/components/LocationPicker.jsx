import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { useTranslation } from 'react-i18next'
import 'leaflet/dist/leaflet.css'
import '../utils/leafletIcons'

const SRI_LANKA_CENTER = [7.8731, 80.7718]

function ClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

// Keeps the map panned to lat/lng whenever it changes, regardless of whether
// the change came from a map click, a marker drag, or the parent form's
// coordinate inputs — a single setView here is simpler than tracking the
// source of the update.
function RecenterOnChange({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], map.getZoom())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng])
  return null
}

// A click-or-drag-to-place map, meant to sit alongside plain lat/lng number
// inputs (see PharmacistRegisterPage) rather than replace them — Leaflet
// isn't keyboard-operable for picking an arbitrary point, so the coordinate
// inputs are the accessible path, not just a fallback.
export default function LocationPicker({ lat, lng, onChange }) {
  const { t } = useTranslation()
  const hasPosition = lat != null && lng != null

  return (
    <div
      role="application"
      aria-label={t('locationPicker.mapLabel')}
      className="h-72 w-full overflow-hidden rounded-xl border-2 border-gray-400 shadow-sm dark:border-gray-600"
    >
      <MapContainer
        center={hasPosition ? [lat, lng] : SRI_LANKA_CENTER}
        zoom={hasPosition ? 14 : 7}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onChange} />
        <RecenterOnChange lat={lat} lng={lng} />
        {hasPosition && (
          <Marker
            position={[lat, lng]}
            draggable
            eventHandlers={{
              dragend: (event) => {
                const { lat: nextLat, lng: nextLng } = event.target.getLatLng()
                onChange(nextLat, nextLng)
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  )
}
