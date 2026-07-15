import { getOpenStatus } from '../utils/openingHours'
import { formatRelativeTime } from '../utils/relativeTime'
import { getStockStatus } from '../utils/stockStatus'

export default function PharmacyResultCard({ pharmacy }) {
  const openStatus = getOpenStatus(pharmacy.opening_hours)
  const stockInfo = getStockStatus(pharmacy.availability_status)

  return (
    <li className="rounded-xl border-2 border-gray-200 p-5 dark:border-gray-700">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{pharmacy.name}</h3>
          <p className="text-base text-gray-600 dark:text-gray-400">{pharmacy.address}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-base font-medium ${stockInfo.className}`}>
          {stockInfo.text}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-base">
        {typeof pharmacy.distance_km === 'number' && (
          <span className="font-medium text-gray-800 dark:text-gray-200">{pharmacy.distance_km} km away</span>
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
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-lg font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          Call {pharmacy.phone}
        </a>
        {pharmacy.price != null && (
          <span className="text-base text-gray-700 dark:text-gray-300">Rs. {pharmacy.price}</span>
        )}
      </div>

      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{formatRelativeTime(pharmacy.last_updated)}</p>
    </li>
  )
}
