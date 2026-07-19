import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../../api'
import { translateError } from '../../utils/translateError'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import OpeningHoursEditor from '../../components/OpeningHoursEditor'
import Skeleton from '../../components/Skeleton'

export default function PharmacyDetailsPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [pharmacy, setPharmacy] = useState(null)
  const [phone, setPhone] = useState('')
  const [services, setServices] = useState('')
  const [hours, setHours] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let ignore = false
    apiFetch(`/pharmacies/${user.pharmacy_id}`)
      .then((data) => {
        if (ignore) return
        setPharmacy(data)
        setPhone(data.phone ?? '')
        setServices(data.services ?? '')
        try {
          setHours(JSON.parse(data.opening_hours) ?? {})
        } catch {
          setHours({})
        }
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

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    try {
      await apiFetch(`/pharmacies/${user.pharmacy_id}`, {
        method: 'PUT',
        body: JSON.stringify({ phone, services, opening_hours: JSON.stringify(hours) }),
      })
      showToast(t('pharmacyDetails.savedToast'))
    } catch (err) {
      showToast(translateError(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div aria-live="polite">
        <span className="sr-only">{t('pharmacyDetails.loading')}</span>
        <div aria-hidden="true" className="max-w-2xl space-y-4 rounded-2xl border border-gray-200 p-6 shadow-sm dark:border-gray-700">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-14 w-full max-w-sm" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
      >
        {t('pharmacyDetails.loadFailed', { error })}
      </p>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{t('pharmacyDetails.title')}</h2>
      <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{pharmacy.name}</p>

      <div className="mt-6 max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label htmlFor="phone" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
              {t('pharmacyDetails.phoneLabel')}
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-14 w-full max-w-sm rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label htmlFor="services" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
              {t('pharmacyDetails.servicesLabel')}
            </label>
            <input
              id="services"
              type="text"
              value={services}
              onChange={(e) => setServices(e.target.value)}
              placeholder={t('pharmacyDetails.servicesPlaceholder')}
              className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div className="border-t border-gray-200 pt-6 dark:border-gray-700">
            <OpeningHoursEditor hours={hours} onChange={setHours} />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-11 rounded-lg bg-brand-700 px-6 py-3 text-xl font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300 disabled:opacity-60"
          >
            {saving ? t('pharmacyDetails.saving') : t('pharmacyDetails.save')}
          </button>
        </form>
      </div>
    </div>
  )
}
