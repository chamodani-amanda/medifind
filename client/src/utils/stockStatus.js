export const STOCK_STATUS_LABELS = {
  in_stock: { text: 'In stock', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  low_stock: { text: 'Low stock', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
  out_of_stock: { text: 'Out of stock', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
}

export function getStockStatus(status) {
  return STOCK_STATUS_LABELS[status] ?? STOCK_STATUS_LABELS.out_of_stock
}
