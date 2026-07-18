// Express 4 doesn't catch rejected promises from async route handlers, so an
// unhandled DB error would hang the request instead of hitting the error
// middleware. Wrapping every handler in this forwards the rejection to next().
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}
