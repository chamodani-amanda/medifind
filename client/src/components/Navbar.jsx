import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Logo from './Logo'
import LanguageSwitcher from './LanguageSwitcher'
import TextSizeToggle from './TextSizeToggle'

const linkClass =
  'inline-flex min-h-11 items-center rounded-lg border-2 border-gray-300 px-4 py-2 text-base font-medium text-gray-800 hover:border-brand-300 hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800'

export default function Navbar() {
  const { t } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Logo />

        <nav className="hidden items-center gap-2 md:flex" aria-label={t('nav.mainLabel')}>
          <LanguageSwitcher />
          <TextSizeToggle />
          <Link to="/reservations" className={linkClass}>
            {t('nav.myReservations')}
          </Link>
          <Link to="/pharmacist/login" className={linkClass}>
            {t('nav.pharmacistLogin')}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen((v) => !v)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border-2 border-gray-300 text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 md:hidden dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
        >
          {isMenuOpen ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label={t('nav.mainLabel')}
          className="border-t border-gray-200 px-6 py-4 md:hidden dark:border-gray-700"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <LanguageSwitcher />
              <TextSizeToggle />
            </div>
            <Link to="/reservations" onClick={() => setIsMenuOpen(false)} className={linkClass}>
              {t('nav.myReservations')}
            </Link>
            <Link to="/pharmacist/login" onClick={() => setIsMenuOpen(false)} className={linkClass}>
              {t('nav.pharmacistLogin')}
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
