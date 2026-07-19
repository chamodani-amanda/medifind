import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../api'
import { translateError } from '../utils/translateError'
import { trackReservation } from '../utils/myReservations'
import Dialog from './Dialog'

const PHONE_PATTERN = /^[0-9+\-\s]{7,}$/

export default function ReservationDialog({ medicine, pharmacy, onClose, onReserved }) {
  const { t } = useTranslation()
  const [step, setStep] = useState('form')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function handleContinue(event) {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError(t('reservationDialog.nameError'))
      return
    }
    if (!PHONE_PATTERN.test(phone.trim())) {
      setError(t('reservationDialog.phoneError'))
      return
    }
    setError(null)
    setStep('confirm')
  }

  async function handleConfirm() {
    setSubmitting(true)
    setError(null)
    try {
      const reservation = await apiFetch('/reservations', {
        method: 'POST',
        body: JSON.stringify({
          pharmacy_id: pharmacy.id,
          medicine_id: medicine.id,
          customer_name: name.trim(),
          customer_phone: phone.trim(),
        }),
      })
      trackReservation(reservation.id, phone.trim())
      onReserved(reservation)
    } catch (err) {
      setError(translateError(err))
      setStep('form')
    } finally {
      setSubmitting(false)
    }
  }

  if (step === 'confirm') {
    return (
      <Dialog titleId="reservation-confirm-title" onClose={onClose}>
        <h2 id="reservation-confirm-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {t('reservationDialog.confirmTitle')}
        </h2>
        <p className="mt-3 text-lg text-gray-700 dark:text-gray-300">
          {t('reservationDialog.confirmQuestion', { medicine: medicine.brand_name, pharmacy: pharmacy.name })}
        </p>
        <dl className="mt-4 space-y-1 text-base text-gray-700 dark:text-gray-300">
          <div className="flex gap-2">
            <dt className="font-medium">{t('reservationDialog.nameSummaryLabel')}</dt>
            <dd>{name}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-medium">{t('reservationDialog.phoneSummaryLabel')}</dt>
            <dd>{phone}</dd>
          </div>
        </dl>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-base text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="min-h-11 flex-1 rounded-lg bg-brand-700 px-4 py-3 text-lg font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300 disabled:opacity-60"
          >
            {submitting ? t('reservationDialog.submitting') : t('reservationDialog.confirmButton')}
          </button>
          <button
            type="button"
            onClick={() => setStep('form')}
            disabled={submitting}
            className="min-h-11 flex-1 rounded-lg border-2 border-gray-400 px-4 py-3 text-lg font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 disabled:opacity-60 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            {t('reservationDialog.goBack')}
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog titleId="reservation-form-title" onClose={onClose}>
      <h2 id="reservation-form-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {t('reservationDialog.formTitle', { medicine: medicine.brand_name })}
      </h2>
      <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">
        {t('reservationDialog.atPharmacy', { pharmacy: pharmacy.name })}
      </p>

      <form onSubmit={handleContinue} className="mt-5 space-y-4">
        <div>
          <label htmlFor="reserve-name" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
            {t('reservationDialog.nameLabel')}
          </label>
          <input
            id="reserve-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? 'reservation-form-error' : undefined}
            className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="reserve-phone" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
            {t('reservationDialog.phoneLabel')}
          </label>
          <input
            id="reserve-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t('reservationDialog.phonePlaceholder')}
            aria-invalid={!!error}
            aria-describedby={error ? 'reservation-form-error' : undefined}
            className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        {error && (
          <p
            id="reservation-form-error"
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            className="min-h-11 flex-1 rounded-lg bg-brand-700 px-4 py-3 text-lg font-medium text-white hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300"
          >
            {t('reservationDialog.continue')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border-2 border-gray-400 px-4 py-3 text-lg font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            {t('reservationDialog.cancel')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
