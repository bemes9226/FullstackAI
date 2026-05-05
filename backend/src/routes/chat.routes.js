import { Router } from 'express'
import rateLimit from 'express-rate-limit'

import { requireAuth } from '../middleware/requireAuth.js'
import { validate } from '../middleware/validate.js'
import {
  createChatSchema,
  editMessageSchema,
  regenerateSchema,
  streamMessageSchema,
} from '../validations/chat.validation.js'
import {
  createChat,
  deleteChat,
  editMessage,
  getChat,
  listChats,
  listMessages,
  streamMessage,
  streamRegenerate,
} from '../controllers/chat.controller.js'

export const chatRoutes = Router()

const streamLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
})

chatRoutes.use(requireAuth)

chatRoutes.get('/', listChats)
chatRoutes.post('/', validate(createChatSchema), createChat)

chatRoutes.get('/:chatId', getChat)
chatRoutes.delete('/:chatId', deleteChat)

chatRoutes.get('/:chatId/messages', listMessages)
chatRoutes.patch('/:chatId/messages/:messageId', validate(editMessageSchema), editMessage)

chatRoutes.post('/:chatId/messages/stream', streamLimiter, validate(streamMessageSchema), streamMessage)
chatRoutes.post(
  '/:chatId/messages/:messageId/regenerate/stream',
  streamLimiter,
  validate(regenerateSchema),
  streamRegenerate,
)

