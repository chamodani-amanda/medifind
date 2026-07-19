import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'

export default function RequirePharmacist({ children }) {
  const { t } = useTranslation()
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900" role="status">
        <svg
          className="h-8 w-8 animate-spin text-brand-700 dark:text-brand-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="sr-only">{t('requirePharmacist.loading')}</span>
      </div>
    )
  }

  if (!user || (user.role !== 'pharmacist' && user.role !== 'admin')) {
    return <Navigate to="/pharmacist/login" state={{ from: location.pathname }} replace />
  }

  return children
}
