import { useTranslation } from 'react-i18next'
import { useTextSize } from '../context/TextSizeContext'

export default function TextSizeToggle() {
  const { t } = useTranslation()
  const { textSize, toggleTextSize } = useTextSize()
  const isLarge = textSize === 'large'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLarge}
      onClick={toggleTextSize}
      className={`min-h-11 rounded-lg border-2 px-4 py-2 text-base font-medium focus:outline-none focus:ring-4 focus:ring-brand-200 ${
        isLarge
          ? 'border-brand-700 bg-brand-700 text-white'
          : 'border-gray-400 bg-white text-gray-800 hover:bg-gray-100 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      <span aria-hidden="true" className="mr-1 font-bold">
        A+
      </span>
      {t('textSize.label')}
    </button>
  )
}
