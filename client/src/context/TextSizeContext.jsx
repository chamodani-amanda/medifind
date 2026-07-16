import { createContext, useContext, useEffect, useState } from 'react'

const TextSizeContext = createContext(null)
const STORAGE_KEY = 'medifind_text_size'

export function TextSizeProvider({ children }) {
  const [textSize, setTextSize] = useState(() => localStorage.getItem(STORAGE_KEY) || 'normal')

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize)
    localStorage.setItem(STORAGE_KEY, textSize)
  }, [textSize])

  function toggleTextSize() {
    setTextSize((current) => (current === 'normal' ? 'large' : 'normal'))
  }

  return (
    <TextSizeContext.Provider value={{ textSize, toggleTextSize }}>{children}</TextSizeContext.Provider>
  )
}

export function useTextSize() {
  const ctx = useContext(TextSizeContext)
  if (!ctx) throw new Error('useTextSize must be used within TextSizeProvider')
  return ctx
}
