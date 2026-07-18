import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useGeolocation } from '../../hooks/useGeolocation'
import { translateError } from '../../utils/translateError'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import TextSizeToggle from '../../components/TextSizeToggle'
import LocationPicker from '../../components/LocationPicker'
import OpeningHoursEditor from '../../components/OpeningHoursEditor'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

function allWeek(open, close) {
  const day = { open, close }
  return { mon: day, tue: day, wed: day, thu: day, fri: day, sat: day, sun: day }
}

export default function PharmacistRegisterPage() {
  const { t } = useTranslation()
  const { user, registerPharmacy } = useAuth()
  const navigate = useNavigate()
  const location = useGeolocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pharmacyName, setPharmacyName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [lat, setLat] = useState(null)
  const [lng, setLng] = useState(null)
  const [hours, setHours] = useState(() => allWeek('08:00', '20:00'))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Auto-fills from the device's location the first time it's granted, but
  // never overwrites a location the user already set by clicking/typing.
  useEffect(() => {
    if (location.status === 'granted' && location.coords && lat == null && lng == null) {
      setLat(location.coords.lat)
      setLng(location.coords.lng)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.status, location.coords])

  if (user && (user.role === 'pharmacist' || user.role === 'admin')) {
    return <Navigate to="/pharmacist/stock" replace />
  }

  function handlePickLocation(nextLat, nextLng) {
    setLat(Math.round(nextLat * 1e6) / 1e6)
    setLng(Math.round(nextLng * 1e6) / 1e6)
  }

  function validate() {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = t('pharmacistRegister.nameError')
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = t('pharmacistRegister.emailError')
    if (password.length < MIN_PASSWORD_LENGTH) nextErrors.password = t('pharmacistRegister.passwordError')
    if (password !== confirmPassword) nextErrors.confirmPassword = t('pharmacistRegister.confirmPasswordError')
    if (!pharmacyName.trim()) nextErrors.pharmacyName = t('pharmacistRegister.pharmacyNameError')
    if (!address.trim()) nextErrors.address = t('pharmacistRegister.addressError')
    if (lat == null || lng == null) nextErrors.location = t('pharmacistRegister.locationError')
    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setServerError(null)
    setSubmitting(true)
    try {
      await registerPharmacy({
        name: name.trim(),
        email: email.trim(),
        password,
        pharmacy: {
          name: pharmacyName.trim(),
          address: address.trim(),
          phone: phone.trim() || null,
          opening_hours: JSON.stringify(hours),
          latitude: lat,
          longitude: lng,
        },
      })
      navigate('/pharmacist/stock', { replace: true })
    } catch (err) {
      setServerError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen justify-center bg-white px-6 py-10 dark:bg-gray-900">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex flex-wrap justify-end gap-2">
          <LanguageSwitcher />
          <TextSizeToggle />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('pharmacistRegister.title')}</h1>
        <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{t('pharmacistRegister.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8" noValidate>
          <fieldset className="space-y-5">
            <legend className="mb-1 text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t('pharmacistRegister.contactLegend')}
            </legend>

            <div>
              <label htmlFor="reg-name" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
                {t('pharmacistRegister.nameLabel')}
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'reg-name-error' : undefined}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.name && (
                <p id="reg-name-error" role="alert" className="mt-1 text-base text-red-700 dark:text-red-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
                {t('pharmacistRegister.emailLabel')}
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'reg-email-error' : undefined}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.email && (
                <p id="reg-email-error" role="alert" className="mt-1 text-base text-red-700 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
              >
                {t('pharmacistRegister.passwordLabel')}
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'reg-password-error' : 'reg-password-hint'}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.password ? (
                <p id="reg-password-error" role="alert" className="mt-1 text-base text-red-700 dark:text-red-400">
                  {errors.password}
                </p>
              ) : (
                <p id="reg-password-hint" className="mt-1 text-base text-gray-600 dark:text-gray-400">
                  {t('pharmacistRegister.passwordHint')}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
              >
                {t('pharmacistRegister.confirmPasswordLabel')}
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? 'reg-confirm-password-error' : undefined}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.confirmPassword && (
                <p
                  id="reg-confirm-password-error"
                  role="alert"
                  className="mt-1 text-base text-red-700 dark:text-red-400"
                >
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-1 text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t('pharmacistRegister.pharmacyLegend')}
            </legend>

            <div>
              <label
                htmlFor="reg-pharmacy-name"
                className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
              >
                {t('pharmacistRegister.pharmacyNameLabel')}
              </label>
              <input
                id="reg-pharmacy-name"
                type="text"
                value={pharmacyName}
                onChange={(e) => setPharmacyName(e.target.value)}
                aria-invalid={!!errors.pharmacyName}
                aria-describedby={errors.pharmacyName ? 'reg-pharmacy-name-error' : undefined}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.pharmacyName && (
                <p
                  id="reg-pharmacy-name-error"
                  role="alert"
                  className="mt-1 text-base text-red-700 dark:text-red-400"
                >
                  {errors.pharmacyName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-address"
                className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100"
              >
                {t('pharmacistRegister.addressLabel')}
              </label>
              <input
                id="reg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? 'reg-address-error' : undefined}
                className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
              {errors.address && (
                <p id="reg-address-error" role="alert" className="mt-1 text-base text-red-700 dark:text-red-400">
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
                {t('pharmacistRegister.phoneLabel')}
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-14 w-full max-w-sm rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="mb-1 text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t('pharmacistRegister.locationLegend')}
            </legend>
            <p className="text-base text-gray-600 dark:text-gray-400">{t('pharmacistRegister.locationHint')}</p>

            <button
              type="button"
              onClick={() => location.requestDeviceLocation()}
              className="min-h-11 rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t('location.useMyLocation')}
            </button>
            {location.status === 'requesting' && (
              <p className="text-base text-gray-600 dark:text-gray-400" aria-live="polite">
                {t('location.requesting')}
              </p>
            )}
            {location.status === 'denied' && (
              <p className="text-base text-red-700 dark:text-red-400">{t('location.deniedHint')}</p>
            )}
            {location.status === 'error' && (
              <p className="text-base text-red-700 dark:text-red-400">{t('location.errorHint')}</p>
            )}

            <LocationPicker lat={lat} lng={lng} onChange={handlePickLocation} />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-lat" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
                  {t('pharmacistRegister.latitudeLabel')}
                </label>
                <input
                  id="reg-lat"
                  type="number"
                  step="any"
                  value={lat ?? ''}
                  onChange={(e) => setLat(e.target.value === '' ? null : Number(e.target.value))}
                  aria-invalid={!!errors.location}
                  className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="reg-lng" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
                  {t('pharmacistRegister.longitudeLabel')}
                </label>
                <input
                  id="reg-lng"
                  type="number"
                  step="any"
                  value={lng ?? ''}
                  onChange={(e) => setLng(e.target.value === '' ? null : Number(e.target.value))}
                  aria-invalid={!!errors.location}
                  aria-describedby={errors.location ? 'reg-location-error' : undefined}
                  className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
            </div>
            {errors.location && (
              <p id="reg-location-error" role="alert" className="text-base text-red-700 dark:text-red-400">
                {errors.location}
              </p>
            )}
          </fieldset>

          <OpeningHoursEditor hours={hours} onChange={setHours} />

          {serverError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
            >
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 w-full rounded-lg bg-blue-700 px-4 py-3 text-xl font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-60"
          >
            {submitting ? t('pharmacistRegister.submitting') : t('pharmacistRegister.submit')}
          </button>
        </form>

        <Link
          to="/pharmacist/login"
          className="mt-6 inline-block text-lg text-blue-700 hover:underline dark:text-blue-400"
        >
          {t('pharmacistRegister.backToLogin')}
        </Link>
      </div>
    </div>
  )
}
