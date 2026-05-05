import { z } from 'zod'

export const signupSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email().max(200),
    password: z.string().min(8).max(200),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().max(200),
    password: z.string().min(8).max(200),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
})

