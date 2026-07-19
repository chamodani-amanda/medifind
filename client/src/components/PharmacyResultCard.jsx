import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getOpenStatus } from '../utils/openingHours'
import { formatRelativeTime } from '../utils/relativeTime'
import { getStockStatus } from '../utils/stockStatus'
import { useToast } from '../context/ToastContext'
import ReservationDialog from './ReservationDialog'

export default function PharmacyResultCard({ pharmacy, medicine }) {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [showDialog, setShowDialog] = useState(false)
  const openStatus = getOpenStatus(pharmacy.opening_hours)
  const stockInfo = getStockStatus(pharmacy.availability_status)
  const canReserve = pharmacy.availability_status !== 'out_of_stock'

  function handleReserved() {
    setShowDialog(false)
    showToast(t('results.reservedToast', { pharmacy: pharmacy.name }))
  }

  return (
    <li className="rounded-2xl border border-gray-200 p-5 shadow-sm transition-shadow hover:border-brand-200 hover:shadow-md dark:border-gray-700 dark:hover:border-brand-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{pharmacy.name}</h3>
          <p className="text-base text-gray-600 dark:text-gray-400">{pharmacy.address}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-base font-semibold ${stockInfo.className}`}>
          {t(stockInfo.key)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-base">
        {typeof pharmacy.distance_km === 'number' && (
          <span className="font-medium text-gray-800 dark:text-gray-200">
            {t('results.kmAway', { km: pharmacy.distance_km })}
          </span>
        )}
        <span
          className={`font-medium ${
            openStatus.isOpenNow ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
          }`}
        >
          {openStatus.label}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <a
          href={`tel:${pharmacy.phone}`}
          aria-label={t('results.call', { phone: pharmacy.phone })}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-lg font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300"
        >
          {t('results.call', { phone: pharmacy.phone })}
        </a>
        {pharmacy.price != null && (
          <span className="text-base text-gray-700 dark:text-gray-300">
            {t('results.price', { price: pharmacy.price })}
          </span>
        )}
      </div>

      {canReserve && medicine && (
        <button
          type="button"
          onClick={() => setShowDialog(true)}
          aria-label={`${t('results.reserve')}: ${medicine.brand_name} — ${pharmacy.name}`}
          className="mt-4 min-h-11 w-full rounded-lg border-2 border-brand-700 px-4 py-2 text-lg font-medium text-brand-700 hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-brand-400 dark:text-brand-400 dark:hover:bg-brand-950"
        >
          {t('results.reserve')}
        </button>
      )}

      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{formatRelativeTime(pharmacy.last_updated)}</p>

      {showDialog && (
        <ReservationDialog
          medicine={medicine}
          pharmacy={pharmacy}
          onClose={() => setShowDialog(false)}
          onReserved={handleReserved}
        />
      )}
    </li>
  )
}
