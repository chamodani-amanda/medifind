import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../../api'
import { translateError } from '../../utils/translateError'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import StockRow from './StockRow'
import AddMedicineDialog from './AddMedicineDialog'

export default function StockManagerPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [showAddDialog, setShowAddDialog] = useState(false)

  useEffect(() => {
    let ignore = false
    apiFetch(`/pharmacies/${user.pharmacy_id}/stock`)
      .then((data) => {
        if (!ignore) setMedicines(data)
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
  }, [user.pharmacy_id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return medicines
    return medicines.filter(
      (m) => m.brand_name.toLowerCase().includes(q) || m.generic_name.toLowerCase().includes(q),
    )
  }, [medicines, query])

  // New medicines start with no stock at this pharmacy — same shape the
  // /pharmacies/:id/stock LEFT JOIN would give it — so it drops straight
  // into the existing list, ready for the usual toggle-to-stock-it flow.
  function handleMedicineAdded(newMedicine) {
    setMedicines((current) =>
      [
        ...current,
        {
          medicine_id: newMedicine.id,
          brand_name: newMedicine.brand_name,
          generic_name: newMedicine.generic_name,
          stock_id: null,
          availability_status: 'out_of_stock',
          price: null,
          last_updated: null,
        },
      ].sort((a, b) => a.brand_name.localeCompare(b.brand_name)),
    )
    setShowAddDialog(false)
    showToast(t('stockManager.addedToast', { medicine: newMedicine.brand_name }))
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{t('stockManager.title')}</h2>
      <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{t('stockManager.subtitle')}</p>

      <label htmlFor="stock-search" className="sr-only">
        {t('stockManager.searchLabel')}
      </label>
      <input
        id="stock-search"
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('stockManager.searchPlaceholder')}
        className="mt-4 h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 placeholder-gray-500 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
      />

      {loading && (
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-400" role="status">
          {t('stockManager.loading')}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {t('stockManager.loadFailed', { error })}
        </p>
      )}

      {!loading && !error && medicines.length > 0 && (
        <ul className="mt-6 space-y-3">
          {filtered.map((medicine) => (
            <StockRow key={medicine.medicine_id} pharmacyId={user.pharmacy_id} medicine={medicine} />
          ))}
        </ul>
      )}

      {!loading && !error && medicines.length > 0 && filtered.length === 0 && (
        <div className="mt-6 space-y-3">
          <p className="text-lg text-gray-600 dark:text-gray-400">{t('stockManager.noMatches', { query })}</p>
          <button
            type="button"
            onClick={() => setShowAddDialog(true)}
            className="min-h-11 rounded-lg border-2 border-blue-700 px-4 py-2 text-lg font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-950"
          >
            {t('stockManager.addMedicineButton')}
          </button>
        </div>
      )}

      {showAddDialog && (
        <AddMedicineDialog
          initialBrandName={query}
          onClose={() => setShowAddDialog(false)}
          onAdded={handleMedicineAdded}
        />
      )}
    </div>
  )
}
