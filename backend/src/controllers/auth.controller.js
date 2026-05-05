import bcrypt from 'bcrypt'
import crypto from 'crypto'

import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  hashToken,
  makeCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../services/token.service.js'
import { env } from '../config/env.js'
import { ttlToMs } from '../utils/time.js'

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, makeCookieOptions())
  res.clearCookie(REFRESH_COOKIE, makeCookieOptions())
}

function setAuthCookies(res, { accessToken, refreshToken }) {
  const accessMaxAgeMs = ttlToMs(env.ACCESS_TOKEN_TTL) ?? 15 * 60_000
  const refreshMaxAgeMs = ttlToMs(env.REFRESH_TOKEN_TTL) ?? 30 * 24 * 60 * 60_000

  res.cookie(ACCESS_COOKIE, accessToken, makeCookieOptions({ maxAgeMs: accessMaxAgeMs }))
  res.cookie(REFRESH_COOKIE, refreshToken, makeCookieOptions({ maxAgeMs: refreshMaxAgeMs }))
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated.body

  const exists = await User.findOne({ email })
  if (exists) throw new ApiError(409, 'Email already in use')

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name, email, passwordHash })

  const jti = crypto.randomUUID()
  const refreshToken = signRefreshToken({ userId: user._id.toString(), jti })
  user.refreshTokens.push({
    jti,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + (ttlToMs(env.REFRESH_TOKEN_TTL) ?? 30 * 24 * 60 * 60_000)),
    userAgent: req.get('user-agent') || '',
    ip: req.ip || '',
  })
  await user.save()

  const accessToken = signAccessToken({ userId: user._id.toString() })
  setAuthCookies(res, { accessToken, refreshToken })

  res.status(201).json({ user: user.toSafeJSON() })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body

  const user = await User.findOne({ email })
  if (!user) throw new ApiError(401, 'Invalid credentials')

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) throw new ApiError(401, 'Invalid credentials')

  const jti = crypto.randomUUID()
  const refreshToken = signRefreshToken({ userId: user._id.toString(), jti })
  user.refreshTokens.push({
    jti,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + (ttlToMs(env.REFRESH_TOKEN_TTL) ?? 30 * 24 * 60 * 60_000)),
    userAgent: req.get('user-agent') || '',
    ip: req.ip || '',
  })
  user.refreshTokens = user.refreshTokens.slice(-20)
  await user.save()

  const accessToken = signAccessToken({ userId: user._id.toString() })
  setAuthCookies(res, { accessToken, refreshToken })

  res.json({ user: user.toSafeJSON() })
})

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE]
  if (!token) throw new ApiError(401, 'Unauthorized')

  let payload
  try {
    payload = verifyRefreshToken(token)
  } catch {
    throw new ApiError(401, 'Unauthorized')
  }

  const user = await User.findById(payload.sub)
  if (!user) throw new ApiError(401, 'Unauthorized')

  const tokenHash = hashToken(token)
  const stored = user.refreshTokens.find((t) => t.jti === payload.jti && t.tokenHash === tokenHash)
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) throw new ApiError(401, 'Unauthorized')

  stored.revokedAt = new Date()
  const nextJti = crypto.randomUUID()
  stored.replacedByJti = nextJti

  const nextRefreshToken = signRefreshToken({ userId: user._id.toString(), jti: nextJti })
  user.refreshTokens.push({
    jti: nextJti,
    tokenHash: hashToken(nextRefreshToken),
    expiresAt: new Date(Date.now() + (ttlToMs(env.REFRESH_TOKEN_TTL) ?? 30 * 24 * 60 * 60_000)),
    userAgent: req.get('user-agent') || '',
    ip: req.ip || '',
  })
  user.refreshTokens = user.refreshTokens.slice(-20)
  await user.save()

  const accessToken = signAccessToken({ userId: user._id.toString() })
  setAuthCookies(res, { accessToken, refreshToken: nextRefreshToken })

  res.json({ ok: true })
})

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE]
  if (token) {
    try {
      const payload = verifyRefreshToken(token)
      const user = await User.findById(payload.sub)
      if (user) {
        const tokenHash = hashToken(token)
        const stored = user.refreshTokens.find((t) => t.jti === payload.jti && t.tokenHash === tokenHash)
        if (stored && !stored.revokedAt) stored.revokedAt = new Date()
        await user.save()
      }
    } catch {
      // ignore
    }
  }
  clearAuthCookies(res)
  res.json({ ok: true })
})

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  if (!user) throw new ApiError(401, 'Unauthorized')
  res.json({ user: user.toSafeJSON() })
})

