const OPTIONS = [
  { value: 'list', label: 'List view' },
  { value: 'map', label: 'Map view' },
]

export default function ViewToggle({ value, onChange }) {
  return (
    <div role="group" aria-label="Choose how to view results" className="inline-flex gap-2">
      {OPTIONS.map((option) => {
        const isActive = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`min-h-[44px] rounded-lg border-2 px-4 py-2 text-base font-medium focus:outline-none focus:ring-4 focus:ring-blue-200 ${
              isActive
                ? 'border-blue-700 bg-blue-700 text-white'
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
