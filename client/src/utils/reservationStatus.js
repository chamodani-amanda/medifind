const CLASS_NAMES = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  accepted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  cancelled: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
}

// Returns a translation key (reservationStatus.<key>) and a Tailwind class —
// call t(statusInfo.key) at render time to get the localized label.
export function getReservationStatus(status) {
  const key = CLASS_NAMES[status] ? status : 'pending'
  return { key: `reservationStatus.${key}`, className: CLASS_NAMES[key] }
}
