import { asyncHandler } from '../utils/asyncHandler.js'
import { setSSEHeaders, sseEvent } from '../utils/sse.js'
import { ApiError } from '../utils/ApiError.js'
import { env } from '../config/env.js'
import { openai } from '../services/openai.service.js'
import * as chatService from '../services/chat.service.js'

export const listChats = asyncHandler(async (req, res) => {
  const chats = await chatService.listChatsForUser(req.user.id)
  res.json({ chats })
})

export const createChat = asyncHandler(async (req, res) => {
  const chat = await chatService.createChatForUser(req.user.id, req.validated.body)
  res.status(201).json({ chat })
})

export const getChat = asyncHandler(async (req, res) => {
  const chat = await chatService.getChatForUser(req.user.id, req.params.chatId)
  res.json({ chat })
})

export const deleteChat = asyncHandler(async (req, res) => {
  await chatService.deleteChatForUser(req.user.id, req.params.chatId)
  res.json({ ok: true })
})

export const listMessages = asyncHandler(async (req, res) => {
  const messages = await chatService.listMessagesForChat(req.user.id, req.params.chatId)
  res.json({ messages })
})

export const editMessage = asyncHandler(async (req, res) => {
  const message = await chatService.editUserMessageForChat(
    req.user.id,
    req.params.chatId,
    req.params.messageId,
    req.validated.body,
  )
  res.json({ message })
})

async function streamCompletionToSSE({ res, model, messages }) {
  // const stream = await openai.chat.completions.create({
  //   model,
  //   messages,
  //   stream: true,
  //   stream_options: { include_usage: true },
  // })
  const stream = await openai.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages,
    stream: true,
  });
  let full = ''
  let usage = null

  for await (const part of stream) {
    const delta = part.choices?.[0]?.delta?.content || ''
    if (delta) {
      full += delta
      sseEvent(res, 'delta', { delta })
    }
    if (part.usage) {
      usage = {
        promptTokens: part.usage.prompt_tokens || 0,
        completionTokens: part.usage.completion_tokens || 0,
        totalTokens: part.usage.total_tokens || 0,
        model,
      }
    }
  }

  return { full, usage }
}

export const streamMessage = asyncHandler(async (req, res) => {
  const { content, systemPrompt, model } = req.validated.body
  const chatId = req.params.chatId

  const chat = await chatService.getChatForUser(req.user.id, chatId)

  const userMsg = await chatService.createMessage({ userId: req.user.id, chatId, role: 'user', content })

  const title = chatService.deriveTitleFromUserMessage(content)
  const updatedTitle = await chatService.maybeSetChatTitle(req.user.id, chatId, title)

  setSSEHeaders(res)
  if (updatedTitle) sseEvent(res, 'meta', { chatTitle: updatedTitle })

  const prompt = systemPrompt || env.SYSTEM_PROMPT
  const history = await chatService.buildOpenAIMessagesForChat({ userId: req.user.id, chatId, systemPrompt: prompt })

  if (history.length === 0 || history.at(-1)?.role !== 'user') {
    throw new ApiError(500, 'Conversation history error')
  }

  const usedModel = model || env.OPENAI_MODEL

  try {
    const { full, usage } = await streamCompletionToSSE({ res, model: usedModel, messages: history })

    const assistantMsg = await chatService.createMessage({
      userId: req.user.id,
      chatId,
      role: 'assistant',
      content: full,
      usage,
    })

    sseEvent(res, 'final', { messageId: assistantMsg._id, usage: assistantMsg.usage })
    res.end()
  } catch (err) {
    sseEvent(res, 'error', { message: err?.message || 'Streaming failed' })
    res.end()
  }
})

export const streamRegenerate = asyncHandler(async (req, res) => {
  const { systemPrompt, model } = req.validated.body
  const chatId = req.params.chatId
  const messageId = req.params.messageId

  await chatService.getChatForUser(req.user.id, chatId)

  setSSEHeaders(res)

  const target = await chatService.getMessageForUser({ userId: req.user.id, chatId, messageId })
  const upToId =
    target.role === 'assistant'
      ? (await chatService.findPreviousUserMessageId({ userId: req.user.id, chatId, beforeMessageId: target._id })) || target._id
      : target._id

  const prompt = systemPrompt || env.SYSTEM_PROMPT
  const history = await chatService.buildOpenAIMessagesForChat({
    userId: req.user.id,
    chatId,
    systemPrompt: prompt,
    upToMessageId: upToId,
  })

  if (history.length === 0) throw new ApiError(400, 'Invalid message for regeneration')

  const usedModel = model || env.OPENAI_MODEL

  try {
    const { full, usage } = await streamCompletionToSSE({ res, model: usedModel, messages: history })

    const assistantMsg = await chatService.createMessage({
      userId: req.user.id,
      chatId,
      role: 'assistant',
      content: full,
      usage,
      regeneratedFromMessageId: messageId,
    })

    sseEvent(res, 'final', { messageId: assistantMsg._id, usage: assistantMsg.usage })
    res.end()
  } catch (err) {
    sseEvent(res, 'error', { message: err?.message || 'Streaming failed' })
    res.end()
  }
})

