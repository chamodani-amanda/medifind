import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apiFetch } from '../api'
import { translateError } from '../utils/translateError'

const INPUT_ID = 'medicine-search-input'
const LISTBOX_ID = 'medicine-search-listbox'

export default function SearchBar({ onSelectMedicine }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const trimmed = query.trim()
    if (!trimmed) {
      setSuggestions([])
      setIsOpen(false)
      setLoading(false)
      setSearchError(null)
      return
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      setSearchError(null)
      try {
        const results = await apiFetch(`/medicines?q=${encodeURIComponent(trimmed)}`)
        setSuggestions(results)
        setIsOpen(true)
        setActiveIndex(-1)
      } catch (err) {
        setSuggestions([])
        setSearchError(translateError(err))
        setIsOpen(true)
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => clearTimeout(debounceRef.current)
  }, [query])

  function selectMedicine(medicine) {
    setQuery(`${medicine.brand_name} (${medicine.generic_name})`)
    setSuggestions([])
    setIsOpen(false)
    setActiveIndex(-1)
    onSelectMedicine(medicine)
  }

  function handleKeyDown(event) {
    if (!isOpen || suggestions.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      selectMedicine(suggestions[activeIndex >= 0 ? activeIndex : 0])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div className="relative">
      <label htmlFor={INPUT_ID} className="mb-2 block text-lg font-medium text-gray-900 dark:text-gray-100">
        {t('search.label')}
      </label>
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" strokeLinecap="round" strokeLinejoin="round" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3" />
        </svg>
        <input
          id={INPUT_ID}
          type="text"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={LISTBOX_ID}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${LISTBOX_ID}-option-${activeIndex}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 100)}
          placeholder={t('search.placeholder')}
          className="h-14 w-full rounded-xl border-2 border-gray-300 pl-12 pr-4 text-xl text-gray-900 placeholder-gray-500 shadow-sm transition-shadow focus:border-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />
      </div>

      {loading && (
        <p className="mt-1 text-base text-gray-600 dark:text-gray-400" aria-live="polite">
          {t('search.searching')}
        </p>
      )}

      {isOpen && suggestions.length > 0 && (
        <ul
          id={LISTBOX_ID}
          role="listbox"
          aria-label={t('search.label')}
          className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-gray-800"
        >
          {suggestions.map((medicine, index) => (
            <li
              id={`${LISTBOX_ID}-option-${index}`}
              key={medicine.id}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={() => selectMedicine(medicine)}
              className={`flex min-h-11 cursor-pointer items-center px-4 py-3 text-lg ${
                index === activeIndex ? 'bg-brand-100 dark:bg-brand-900' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <span className="font-semibold text-gray-900 dark:text-gray-100">{medicine.brand_name}</span>
              <span className="ml-2 text-gray-600 dark:text-gray-400">— {medicine.generic_name}</span>
            </li>
          ))}
        </ul>
      )}

      {isOpen && !loading && searchError && (
        <div
          role="alert"
          className="absolute z-10 mt-2 w-full rounded-xl border border-red-300 bg-red-50 p-4 text-lg text-red-700 shadow-lg dark:border-red-800 dark:bg-red-950 dark:text-red-300"
        >
          {searchError}
        </div>
      )}

      {isOpen && !loading && !searchError && suggestions.length === 0 && query.trim() && (
        <div
          role="status"
          className="absolute z-10 mt-2 w-full rounded-xl border border-gray-300 bg-white p-4 text-lg text-gray-700 shadow-lg dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          {t('search.noResults', { query })}
        </div>
      )}
    </div>
  )
}
