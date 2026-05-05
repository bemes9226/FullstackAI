import { z } from 'zod'

export const createChatSchema = z.object({
  body: z.object({
    title: z.string().max(120).optional(),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
})

export const streamMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(20_000),
    systemPrompt: z.string().max(4000).optional(),
    model: z.string().max(80).optional(),
  }),
  params: z.object({
    chatId: z.string().min(1),
  }),
  query: z.object({}).optional(),
})

export const editMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(20_000),
  }),
  params: z.object({
    chatId: z.string().min(1),
    messageId: z.string().min(1),
  }),
  query: z.object({}).optional(),
})

export const regenerateSchema = z.object({
  body: z.object({
    systemPrompt: z.string().max(4000).optional(),
    model: z.string().max(80).optional(),
  }),
  params: z.object({
    chatId: z.string().min(1),
    messageId: z.string().min(1),
  }),
  query: z.object({}).optional(),
})

