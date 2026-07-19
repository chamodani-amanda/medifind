import { useTranslation } from 'react-i18next'

export default function ViewToggle({ value, onChange }) {
  const { t } = useTranslation()
  const options = [
    { value: 'list', label: t('viewToggle.list') },
    { value: 'map', label: t('viewToggle.map') },
  ]

  return (
    <div role="group" aria-label={t('viewToggle.ariaLabel')} className="inline-flex gap-2">
      {options.map((option) => {
        const isActive = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`min-h-11 rounded-lg border-2 px-4 py-2 text-base font-medium focus:outline-none focus:ring-4 focus:ring-brand-200 ${
              isActive
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-gray-400 bg-white text-gray-800 hover:bg-gray-100 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
