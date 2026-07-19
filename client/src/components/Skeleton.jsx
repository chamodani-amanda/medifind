// Purely decorative — the real loading announcement is the sr-only text and
// role="status" wrapper at each call site, so this stays out of the
// accessibility tree to avoid a screen reader describing empty gray boxes.
export default function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700 ${className}`} />
}
