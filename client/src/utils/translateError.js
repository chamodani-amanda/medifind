import i18n from '../i18n'

// Server errors carry an error_code for the known/expected failure paths (see
// server error_code usage); anything without a recognized code falls back to
// the server's English message so nothing silently disappears.
export function translateError(err) {
  if (!err) return i18n.t('errors.generic')
  if (err.code === 'NETWORK_ERROR') return i18n.t('errors.network')
  if (err.code && i18n.exists(`errors.codes.${err.code}`)) {
    return i18n.t(`errors.codes.${err.code}`)
  }
  return err.message || i18n.t('errors.generic')
}
