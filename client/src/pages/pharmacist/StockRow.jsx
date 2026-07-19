import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../../api'
import { translateError } from '../../utils/translateError'
import { useToast } from '../../context/ToastContext'
import ConfirmDialog from '../../components/ConfirmDialog'

const PRICE_SAVE_DELAY_MS = 600

export default function StockRow({ pharmacyId, medicine }) {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [status, setStatus] = useState(medicine.availability_status)
  const [price, setPrice] = useState(medicine.price ?? '')
  const [stockId, setStockId] = useState(medicine.stock_id ?? null)
  const [saving, setSaving] = useState(false)
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false)
  const [removing, setRemoving] = useState(false)
  const priceDebounceRef = useRef(null)

  useEffect(() => () => clearTimeout(priceDebounceRef.current), [])

  const isInStock = status !== 'out_of_stock'

  async function save(nextStatus, nextPrice) {
    setSaving(true)
    try {
      const updated = await apiFetch('/stock/upsert', {
        method: 'PUT',
        body: JSON.stringify({
          pharmacy_id: pharmacyId,
          medicine_id: medicine.medicine_id,
          availability_status: nextStatus,
          price: nextPrice === '' ? null : Number(nextPrice),
        }),
      })
      setStockId(updated.id)
      showToast(t('stockManager.updatedToast', { medicine: medicine.brand_name }))
    } catch (err) {
      showToast(translateError(err), 'error')
      throw err
    } finally {
      setSaving(false)
    }
  }

  function handleToggle() {
    const previousStatus = status
    const nextStatus = isInStock ? 'out_of_stock' : 'in_stock'
    setStatus(nextStatus)
    save(nextStatus, price).catch(() => setStatus(previousStatus))
  }

  function handlePriceChange(event) {
    const value = event.target.value
    setPrice(value)
    if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current)
    priceDebounceRef.current = setTimeout(() => save(status, value), PRICE_SAVE_DELAY_MS)
  }

  // Distinct from toggling to "out of stock": this deletes the stock row
  // entirely (clearing price too), so a pharmacy that never carries this
  // medicine doesn't linger in their list with stale data.
  async function handleRemove() {
    setRemoving(true)
    try {
      await apiFetch(`/stock/${stockId}`, { method: 'DELETE' })
      setStatus('out_of_stock')
      setPrice('')
      setStockId(null)
      setShowRemoveConfirm(false)
      showToast(t('stockManager.removedToast', { medicine: medicine.brand_name }))
    } catch (err) {
      showToast(translateError(err), 'error')
    } finally {
      setRemoving(false)
    }
  }

  const statusLabel = t(isInStock ? 'stockStatus.in_stock' : 'stockStatus.out_of_stock')

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700">
      <div className="min-w-45">
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{medicine.brand_name}</p>
        <p className="text-base text-gray-600 dark:text-gray-400">{medicine.generic_name}</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex min-h-11 items-center gap-1">
          <span className="sr-only">{t('stockManager.priceLabelSr', { medicine: medicine.brand_name })}</span>
          <span className="text-base text-gray-700 dark:text-gray-300">{t('stockManager.priceCurrency')}</span>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="decimal"
            value={price}
            disabled={!isInStock}
            onChange={handlePriceChange}
            placeholder={t('stockManager.pricePlaceholder')}
            className="h-11 w-24 rounded-lg border-2 border-gray-400 px-3 text-lg text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </label>

        <button
          type="button"
          role="switch"
          aria-checked={isInStock}
          aria-label={`${medicine.brand_name}: ${statusLabel}`}
          onClick={handleToggle}
          disabled={saving}
          className={`inline-flex min-h-11 min-w-35 items-center justify-center rounded-full px-4 py-2 text-base font-semibold focus:outline-none focus:ring-4 focus:ring-brand-200 disabled:opacity-60 ${
            isInStock ? 'bg-green-700 text-white hover:bg-green-800' : 'bg-red-700 text-white hover:bg-red-800'
          }`}
        >
          {statusLabel}
        </button>

        {stockId != null && (
          <button
            type="button"
            onClick={() => setShowRemoveConfirm(true)}
            className="min-h-11 rounded-lg border-2 border-gray-400 px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-500 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {t('stockManager.removeButton')}
          </button>
        )}
      </div>

      {showRemoveConfirm && (
        <ConfirmDialog
          title={t('stockManager.removeConfirmTitle')}
          message={t('stockManager.removeConfirmMessage', { medicine: medicine.brand_name })}
          confirmLabel={t('stockManager.removeConfirm')}
          cancelLabel={t('stockManager.removeKeep')}
          confirming={removing}
          onConfirm={handleRemove}
          onClose={() => setShowRemoveConfirm(false)}
        />
      )}
    </li>
  )
}
