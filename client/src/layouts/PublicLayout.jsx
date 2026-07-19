import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Wraps "/" and "/reservations" — the customer-facing pages. Mirrors the
// header-chrome-plus-Outlet pattern PharmacistLayout already used for the
// dashboard routes.
export default function PublicLayout() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
