import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../../api'
import { translateError } from '../../utils/translateError'
import { useToast } from '../../context/ToastContext'
import { formatRelativeTime } from '../../utils/relativeTime'
import { getReservationStatus } from '../../utils/reservationStatus'
import Skeleton from '../../components/Skeleton'

function ReservationRowSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-start justify-between gap-3">
        <div className="w-2/3 space-y-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-11 w-full rounded-lg" />
    </div>
  )
}

export default function ReservationsPage() {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actioningId, setActioningId] = useState(null)

  useEffect(() => {
    let ignore = false
    apiFetch('/reservations')
      .then((data) => {
        if (!ignore) setReservations(data)
      })
      .catch((err) => {
        if (!ignore) setError(translateError(err))
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  async function handleAction(reservation, status) {
    setActioningId(reservation.id)
    try {
      const updated = await apiFetch(`/reservations/${reservation.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      setReservations((current) => current.map((r) => (r.id === updated.id ? updated : r)))
      showToast(status === 'accepted' ? t('reservationsPharmacist.acceptedToast') : t('reservationsPharmacist.rejectedToast'))
    } catch (err) {
      showToast(translateError(err), 'error')
    } finally {
      setActioningId(null)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
        {t('reservationsPharmacist.title')}
      </h2>
      <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{t('reservationsPharmacist.subtitle')}</p>

      {loading && (
        <div className="mt-6" aria-live="polite">
          <span className="sr-only">{t('reservationsPharmacist.loading')}</span>
          <div aria-hidden="true" className="space-y-3">
            <ReservationRowSkeleton />
            <ReservationRowSkeleton />
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {t('reservationsPharmacist.loadFailed', { error })}
        </p>
      )}

      {!loading && !error && reservations.length === 0 && (
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-400">{t('reservationsPharmacist.empty')}</p>
      )}

      {!loading && !error && reservations.length > 0 && (
        <ul className="mt-6 space-y-3">
          {reservations.map((reservation) => {
            const statusInfo = getReservationStatus(reservation.status)
            return (
              <li
                key={reservation.id}
                className="rounded-2xl border border-gray-200 p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {reservation.brand_name}{' '}
                      <span className="font-normal text-gray-600 dark:text-gray-400">
                        ({reservation.generic_name})
                      </span>
                    </p>
                    <p className="text-base text-gray-700 dark:text-gray-300">
                      {reservation.customer_name} · {reservation.customer_phone}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatRelativeTime(reservation.created_at)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-base font-semibold ${statusInfo.className}`}>
                    {t(statusInfo.key)}
                  </span>
                </div>

                {reservation.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleAction(reservation, 'accepted')}
                      disabled={actioningId === reservation.id}
                      aria-label={`${t('reservationsPharmacist.accept')}: ${reservation.brand_name} — ${reservation.customer_name}`}
                      className="min-h-11 flex-1 rounded-lg bg-green-700 px-4 py-2 text-lg font-medium text-white hover:bg-green-800 focus:outline-none focus:ring-4 focus:ring-green-300 disabled:opacity-60"
                    >
                      {t('reservationsPharmacist.accept')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(reservation, 'rejected')}
                      disabled={actioningId === reservation.id}
                      aria-label={`${t('reservationsPharmacist.reject')}: ${reservation.brand_name} — ${reservation.customer_name}`}
                      className="min-h-11 flex-1 rounded-lg border-2 border-red-700 px-4 py-2 text-lg font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-200 disabled:opacity-60 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950"
                    >
                      {t('reservationsPharmacist.reject')}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
