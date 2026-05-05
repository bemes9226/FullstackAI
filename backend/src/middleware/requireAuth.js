import { ApiError } from '../utils/ApiError.js'
import { ACCESS_COOKIE, verifyAccessToken } from '../services/token.service.js'

export function requireAuth(req, _res, next) {
  const token = req.cookies?.[ACCESS_COOKIE]
  if (!token) return next(new ApiError(401, 'Unauthorized'))
  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub }
    next()
  } catch {
    next(new ApiError(401, 'Unauthorized'))
  }
}

