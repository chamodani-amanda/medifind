import { useTranslation } from 'react-i18next'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
]

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation()

  return (
    <div role="group" aria-label={t('language.label')} className="inline-flex gap-2">
      {LANGUAGES.map((lang) => {
        const isActive = i18n.language === lang.code
        return (
          <button
            key={lang.code}
            type="button"
            aria-pressed={isActive}
            onClick={() => i18n.changeLanguage(lang.code)}
            className={`min-h-11 rounded-lg border-2 px-3 py-2 text-base font-medium focus:outline-none focus:ring-4 focus:ring-brand-200 ${
              isActive
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-gray-400 bg-white text-gray-800 hover:bg-gray-100 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {lang.label}
          </button>
        )
      })}
    </div>
  )
}
