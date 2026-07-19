import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// Simple hand-drawn mark: a location pin (where a pharmacy is) with a
// medical-cross cutout (what you'll find there) — no icon library, matches
// the existing zero-icon-dependency convention in this codebase.
export default function Logo({ className = '' }) {
  const { t } = useTranslation()

  return (
    <Link
      to="/"
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg focus:outline-none focus:ring-4 focus:ring-brand-200 ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-9 w-9 shrink-0 text-brand-700 dark:text-brand-400">
        <path
          fill="currentColor"
          d="M12 2C8.14 2 5 5.14 5 9c0 5.25 6.34 12.34 6.6 12.64a.5.5 0 0 0 .8 0C12.66 21.34 19 14.25 19 9c0-3.86-3.14-7-7-7z"
        />
        <rect x="10.75" y="5.5" width="2.5" height="7" rx="0.6" className="fill-white dark:fill-gray-900" />
        <rect x="8.5" y="7.75" width="7" height="2.5" rx="0.6" className="fill-white dark:fill-gray-900" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">{t('app.name')}</span>
    </Link>
  )
}
