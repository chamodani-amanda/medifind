const CLASS_NAMES = {
  in_stock: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  low_stock: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  out_of_stock: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
}

// Returns a translation key (stockStatus.<key>) and a Tailwind class — call
// t(stockInfo.key) at render time to get the localized label.
export function getStockStatus(status) {
  const key = CLASS_NAMES[status] ? status : 'out_of_stock'
  return { key: `stockStatus.${key}`, className: CLASS_NAMES[key] }
}
