import { useTranslation } from 'react-i18next'
import Dialog from './Dialog'

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
  confirming = false,
}) {
  const { t } = useTranslation()
  const finalConfirmLabel = confirmLabel ?? t('common.confirm')
  const finalCancelLabel = cancelLabel ?? t('common.cancel')

  return (
    <Dialog titleId="confirm-dialog-title" onClose={onClose}>
      <h2 id="confirm-dialog-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {title}
      </h2>
      <p className="mt-2 text-lg text-gray-700 dark:text-gray-300">{message}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onConfirm}
          disabled={confirming}
          className="min-h-11 flex-1 rounded-lg bg-red-700 px-4 py-3 text-lg font-medium text-white hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-300 disabled:opacity-60"
        >
          {confirming ? t('common.loading') : finalConfirmLabel}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 flex-1 rounded-lg border-2 border-gray-400 px-4 py-3 text-lg font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-700"
        >
          {finalCancelLabel}
        </button>
      </div>
    </Dialog>
  )
}
