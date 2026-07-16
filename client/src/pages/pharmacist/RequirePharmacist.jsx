import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'

export default function RequirePharmacist({ children }) {
  const { t } = useTranslation()
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <p className="p-6 text-lg text-gray-600 dark:text-gray-400" role="status">
        {t('requirePharmacist.loading')}
      </p>
    )
  }

  if (!user || (user.role !== 'pharmacist' && user.role !== 'admin')) {
    return <Navigate to="/pharmacist/login" state={{ from: location.pathname }} replace />
  }

  return children
}
