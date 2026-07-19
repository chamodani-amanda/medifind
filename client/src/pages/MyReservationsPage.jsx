import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../api'
import { translateError } from '../utils/translateError'
import { getTrackedReservations } from '../utils/myReservations'
import { getReservationStatus } from '../utils/reservationStatus'
import { formatRelativeTime } from '../utils/relativeTime'
import { useToast } from '../context/ToastContext'
import ConfirmDialog from '../components/ConfirmDialog'
import Skeleton from '../components/Skeleton'

function ReservationCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-700">
      <div className="flex items-start justify-between gap-3">
        <div className="w-2/3 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-3 w-32" />
    </div>
  )
}

export default function MyReservationsPage() {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let ignore = false
    const tracked = getTrackedReservations()

    if (tracked.length === 0) {
      setLoading(false)
      return
    }

    Promise.allSettled(
      tracked.map((entry) => apiFetch(`/reservations/${entry.id}?phone=${encodeURIComponent(entry.phone)}`)),
    ).then((results) => {
      if (ignore) return

      const found = results
        .map((r, i) => (r.status === 'fulfilled' ? { ...r.value, _phone: tracked[i].phone } : null))
        .filter(Boolean)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

      // If every lookup failed due to a network problem (not just a stale/missing
      // reservation), surface it — otherwise a real outage would look like "no reservations".
      const allFailedFromNetwork =
        found.length === 0 &&
        results.every((r) => r.status === 'rejected' && r.reason?.code === 'NETWORK_ERROR')
      if (allFailedFromNetwork) {
        setLoadError(translateError(results[0].reason))
      }

      setReservations(found)
      setLoading(false)
    })

    return () => {
      ignore = true
    }
  }, [])

  async function handleCancel() {
    setCancelling(true)
    try {
      const updated = await apiFetch(`/reservations/${cancelTarget.id}/cancel`, {
        method: 'PUT',
        body: JSON.stringify({ phone: cancelTarget._phone }),
      })
      setReservations((current) =>
        current.map((r) => (r.id === updated.id ? { ...updated, _phone: cancelTarget._phone } : r)),
      )
      showToast(t('myReservations.cancelledToast'))
      setCancelTarget(null)
    } catch (err) {
      showToast(translateError(err), 'error')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('myReservations.title')}</h1>

      <div className="mt-6" aria-live="polite">
        {loading && (
          <div>
            <span className="sr-only">{t('myReservations.loading')}</span>
            <div aria-hidden="true" className="space-y-4">
              <ReservationCardSkeleton />
              <ReservationCardSkeleton />
            </div>
          </div>
        )}

        {!loading && loadError && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            {loadError}
          </p>
        )}

        {!loading && !loadError && reservations.length === 0 && (
          <p className="text-lg text-gray-600 dark:text-gray-400">{t('myReservations.empty')}</p>
        )}

        {!loading && !loadError && reservations.length > 0 && (
          <ul className="space-y-4">
            {reservations.map((reservation) => {
              const statusInfo = getReservationStatus(reservation.status)
              return (
                <li
                  key={reservation.id}
                  className="rounded-2xl border border-gray-200 p-5 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        {reservation.brand_name}{' '}
                        <span className="font-normal text-gray-600 dark:text-gray-400">
                          ({reservation.generic_name})
                        </span>
                      </h2>
                      <p className="text-base text-gray-600 dark:text-gray-400">{reservation.pharmacy_name}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-base font-semibold ${statusInfo.className}`}>
                      {t(statusInfo.key)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                    {t('myReservations.requested', { time: formatRelativeTime(reservation.created_at) })}
                  </p>

                  {reservation.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(reservation)}
                      className="mt-4 min-h-11 rounded-lg border-2 border-red-700 px-4 py-2 text-lg font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-200 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950"
                    >
                      {t('myReservations.cancelButton')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {cancelTarget && (
        <ConfirmDialog
          title={t('myReservations.cancelDialogTitle')}
          message={t('myReservations.cancelDialogMessage', {
            medicine: cancelTarget.brand_name,
            pharmacy: cancelTarget.pharmacy_name,
          })}
          confirmLabel={t('myReservations.cancelConfirm')}
          cancelLabel={t('myReservations.cancelKeep')}
          confirming={cancelling}
          onConfirm={handleCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  )
}
