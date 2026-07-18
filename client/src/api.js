const BASE = `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api`
let authToken = null

export function setAuthToken(token) {
  authToken = token
}

export async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (authToken) headers.Authorization = `Bearer ${authToken}`

  let res
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers })
  } catch {
    const networkError = new Error('Network request failed.')
    networkError.code = 'NETWORK_ERROR'
    throw networkError
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body.error || `Request failed (${res.status})`)
    err.code = body.error_code
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}
