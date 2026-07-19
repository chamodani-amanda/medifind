import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../../api'
import { translateError } from '../../utils/translateError'
import Dialog from '../../components/Dialog'

export default function AddMedicineDialog({ initialBrandName = '', onClose, onAdded }) {
  const { t } = useTranslation()
  const [brandName, setBrandName] = useState(initialBrandName)
  const [genericName, setGenericName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!brandName.trim()) nextErrors.brandName = t('stockManager.brandNameError')
    if (!genericName.trim()) nextErrors.genericName = t('stockManager.genericNameError')
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setServerError(null)
    setSubmitting(true)
    try {
      const medicine = await apiFetch('/medicines', {
        method: 'POST',
        body: JSON.stringify({
          brand_name: brandName.trim(),
          generic_name: genericName.trim(),
          description: description.trim() || null,
        }),
      })
      onAdded(medicine)
    } catch (err) {
      setServerError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog titleId="add-medicine-title" onClose={onClose}>
      <h2 id="add-medicine-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {t('stockManager.addMedicineTitle')}
      </h2>
      <p className="mt-1 text-base text-gray-600 dark:text-gray-400">{t('stockManager.addMedicineSubtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="new-medicine-brand"
            className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
          >
            {t('stockManager.brandNameLabel')}
          </label>
          <input
            id="new-medicine-brand"
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            aria-invalid={!!errors.brandName}
            aria-describedby={errors.brandName ? 'new-medicine-brand-error' : undefined}
            className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
          {errors.brandName && (
            <p id="new-medicine-brand-error" role="alert" className="mt-1 text-base text-red-700 dark:text-red-400">
              {errors.brandName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="new-medicine-generic"
            className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
          >
            {t('stockManager.genericNameLabel')}
          </label>
          <input
            id="new-medicine-generic"
            type="text"
            value={genericName}
            onChange={(e) => setGenericName(e.target.value)}
            aria-invalid={!!errors.genericName}
            aria-describedby={errors.genericName ? 'new-medicine-generic-error' : undefined}
            className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
          {errors.genericName && (
            <p
              id="new-medicine-generic-error"
              role="alert"
              className="mt-1 text-base text-red-700 dark:text-red-400"
            >
              {errors.genericName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="new-medicine-description"
            className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
          >
            {t('stockManager.descriptionLabel')}
          </label>
          <input
            id="new-medicine-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            {serverError}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 flex-1 rounded-lg bg-brand-700 px-4 py-3 text-lg font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300 disabled:opacity-60"
          >
            {submitting ? t('stockManager.addSubmitting') : t('stockManager.addSubmit')}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="min-h-11 flex-1 rounded-lg border-2 border-gray-400 px-4 py-3 text-lg font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 disabled:opacity-60 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
