import { ApiError } from '../utils/ApiError.js'

export function errorHandler(err, _req, res, _next) {
  const status = err instanceof ApiError ? err.status : 500
  const message = err?.message || 'Internal Server Error'

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err)
  }

  res.status(status).json({
    message,
    ...(err instanceof ApiError && err.details ? { details: err.details } : {}),
  })
}

