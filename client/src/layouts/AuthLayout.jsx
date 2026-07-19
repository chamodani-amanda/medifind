import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Logo from '../components/Logo'
import LanguageSwitcher from '../components/LanguageSwitcher'
import TextSizeToggle from '../components/TextSizeToggle'
import Footer from '../components/Footer'

// Wraps the pharmacist login/register pages — a minimal top bar (no nav
// links, unlike the public Navbar) so a task-focused auth flow isn't
// competing with "My Reservations"/"Pharmacist Login" links to itself.
// Deliberately doesn't vertically center <main>: the registration form is
// long enough that flex-centering it would start the page mid-form on load.
export default function AuthLayout() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>
      <header className="border-b border-gray-200 bg-white px-6 py-3 dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <TextSizeToggle />
          </div>
        </div>
      </header>
      <main id="main-content" className="relative flex flex-1 items-start justify-center px-6 py-10">
        <div aria-hidden="true" className="auth-backdrop pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gray-50/70 dark:bg-gray-900/70" />
        <div className="relative">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
