const STORAGE_KEY = 'medifind_reservations'

export function getTrackedReservations() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function trackReservation(id, phone) {
  const current = getTrackedReservations().filter((r) => r.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, { id, phone }]))
}
