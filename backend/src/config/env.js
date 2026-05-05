import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8080),
  MONGODB_URI: z.string().min(1),
  DNS_SERVERS: z.string().optional().default(''),
  MONGODB_SERVER_SELECTION_TIMEOUT_MS: z.coerce.number().optional().default(10_000),
  MONGODB_CONNECT_RETRIES: z.coerce.number().optional().default(30),
  MONGODB_CONNECT_RETRY_BASE_DELAY_MS: z.coerce.number().optional().default(500),

  JWT_ACCESS_SECRET: z.string().min(20),
  JWT_REFRESH_SECRET: z.string().min(20),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('30d'),

  COOKIE_DOMAIN: z.string().optional().default(''),
  COOKIE_SECURE: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .default('false')
    .transform((v) => v === 'true'),

  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default('gpt-4.1-mini'),
  SYSTEM_PROMPT: z.string().default('You are a helpful assistant.'),
})

export const env = envSchema.parse(process.env)

