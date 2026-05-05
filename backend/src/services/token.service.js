import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const ACCESS_COOKIE = 'access_token'
export const REFRESH_COOKIE = 'refresh_token'

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function signAccessToken({ userId }) {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL })
}

export function signRefreshToken({ userId, jti }) {
  return jwt.sign({ sub: userId, jti }, env.JWT_REFRESH_SECRET, { expiresIn: env.REFRESH_TOKEN_TTL })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET)
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET)
}

export function makeCookieOptions({ maxAgeMs } = {}) {
  const isProd = env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE || isProd,
    sameSite: 'lax',
    domain: env.COOKIE_DOMAIN || undefined,
    path: '/',
    ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
  }
}

