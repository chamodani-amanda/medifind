import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import Logo from '../../components/Logo'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import TextSizeToggle from '../../components/TextSizeToggle'
import Footer from '../../components/Footer'

function StockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m3.27 6.96 8.73 5.05 8.73-5.05M12 22.08V12" />
    </svg>
  )
}

function StoreIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 9 4.5 4h15L21 9M3 9v10a1 1 0 0 0 1 1h4v-6h8v6h4a1 1 0 0 0 1-1V9M3 9h18"
      />
    </svg>
  )
}

function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  )
}

export default function PharmacistLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const tabs = [
    { to: '/pharmacist/stock', label: t('pharmacistLayout.tabs.stock'), Icon: StockIcon },
    { to: '/pharmacist/details', label: t('pharmacistLayout.tabs.details'), Icon: StoreIcon },
    { to: '/pharmacist/reservations', label: t('pharmacistLayout.tabs.reservations'), Icon: CalendarIcon },
  ]

  function handleLogout() {
    logout()
    navigate('/pharmacist/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div>
            <Logo />
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="text-base font-medium text-gray-700 dark:text-gray-300">
                {t('pharmacistLayout.title')}
              </span>
              {user && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {t('pharmacistLayout.loggedInAs', { name: user.name })}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <TextSizeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-11 rounded-lg border-2 border-gray-400 px-4 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              {t('pharmacistLayout.logout')}
            </button>
          </div>
        </div>

        <nav
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6"
          aria-label={t('pharmacistLayout.navLabel')}
        >
          {tabs.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-base font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 ${
                  isActive
                    ? 'border-brand-700 bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-300'
                    : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
