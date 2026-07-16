import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import TextSizeToggle from '../../components/TextSizeToggle'

export default function PharmacistLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const tabs = [
    { to: '/pharmacist/stock', label: t('pharmacistLayout.tabs.stock') },
    { to: '/pharmacist/details', label: t('pharmacistLayout.tabs.details') },
    { to: '/pharmacist/reservations', label: t('pharmacistLayout.tabs.reservations') },
  ]

  function handleLogout() {
    logout()
    navigate('/pharmacist/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <header className="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('pharmacistLayout.title')}</h1>
            {user && (
              <p className="text-base text-gray-600 dark:text-gray-400">
                {t('pharmacistLayout.loggedInAs', { name: user.name })}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <TextSizeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-11 rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t('pharmacistLayout.logout')}
            </button>
          </div>
        </div>

        <nav className="mt-4 flex flex-wrap gap-2" aria-label={t('pharmacistLayout.navLabel')}>
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `min-h-11 rounded-lg px-4 py-2 text-base font-medium ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'border-2 border-gray-300 text-gray-800 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
