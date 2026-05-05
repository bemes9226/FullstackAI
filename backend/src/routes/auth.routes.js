import { Router } from 'express'
import rateLimit from 'express-rate-limit'

import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { loginSchema, signupSchema } from '../validations/auth.validation.js'
import { login, logout, me, refresh, signup } from '../controllers/auth.controller.js'

export const authRoutes = Router()

const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
})

authRoutes.post('/signup', authLimiter, validate(signupSchema), signup)
authRoutes.post('/login', authLimiter, validate(loginSchema), login)
authRoutes.post('/refresh', authLimiter, refresh)
authRoutes.post('/logout', logout)
authRoutes.get('/me', requireAuth, me)

