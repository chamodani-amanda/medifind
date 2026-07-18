import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { translateError } from '../../utils/translateError'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import TextSizeToggle from '../../components/TextSizeToggle'

export default function PharmacistLoginPage() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (user && (user.role === 'pharmacist' || user.role === 'admin')) {
    const redirectTo = location.state?.from || '/pharmacist/stock'
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const loggedInUser = await login(email, password)
      if (loggedInUser.role !== 'pharmacist' && loggedInUser.role !== 'admin') {
        setError(t('pharmacistLogin.notPharmacistError'))
        return
      }
      navigate('/pharmacist/stock', { replace: true })
    } catch (err) {
      setError(translateError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-wrap justify-end gap-2">
          <LanguageSwitcher />
          <TextSizeToggle />
        </div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('pharmacistLogin.title')}</h1>
        <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{t('pharmacistLogin.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <label htmlFor="email" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
              {t('pharmacistLogin.emailLabel')}
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? 'login-error' : undefined}
              className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
              {t('pharmacistLogin.passwordLabel')}
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? 'login-error' : undefined}
              className="h-14 w-full rounded-lg border-2 border-gray-400 px-4 text-xl text-gray-900 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          {error && (
            <p
              id="login-error"
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-lg text-red-700 dark:bg-red-950 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 w-full rounded-lg bg-blue-700 px-4 py-3 text-xl font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-60"
          >
            {submitting ? t('pharmacistLogin.submitting') : t('pharmacistLogin.submit')}
          </button>
        </form>

        <Link
          to="/pharmacist/register"
          className="mt-6 block text-lg text-blue-700 hover:underline dark:text-blue-400"
        >
          {t('pharmacistLogin.registerLink')}
        </Link>
        <Link to="/" className="mt-3 block text-lg text-blue-700 hover:underline dark:text-blue-400">
          {t('nav.backToSearch')}
        </Link>
      </div>
    </div>
  )
}
