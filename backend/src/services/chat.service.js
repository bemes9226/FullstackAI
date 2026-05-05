import mongoose from 'mongoose'
import { Chat } from '../models/Chat.js'
import { Message } from '../models/Message.js'
import { ApiError } from '../utils/ApiError.js'

export async function listChatsForUser(userId) {
  return Chat.find({ userId, deletedAt: null }).sort({ updatedAt: -1 }).limit(200).lean()
}

export async function createChatForUser(userId, { title } = {}) {
  const chat = await Chat.create({ userId, title: title || '' })
  return chat.toObject()
}

export async function getChatForUser(userId, chatId) {
  if (!mongoose.isValidObjectId(chatId)) throw new ApiError(400, 'Invalid chatId')
  const chat = await Chat.findOne({ _id: chatId, userId, deletedAt: null }).lean()
  if (!chat) throw new ApiError(404, 'Chat not found')
  return chat
}

export async function deleteChatForUser(userId, chatId) {
  if (!mongoose.isValidObjectId(chatId)) throw new ApiError(400, 'Invalid chatId')
  const chat = await Chat.findOne({ _id: chatId, userId, deletedAt: null })
  if (!chat) throw new ApiError(404, 'Chat not found')
  chat.deletedAt = new Date()
  await chat.save()
  await Message.updateMany({ chatId: chat._id, userId, deletedAt: null }, { $set: { deletedAt: new Date() } })
}

export async function listMessagesForChat(userId, chatId) {
  await getChatForUser(userId, chatId)
  return Message.find({ chatId, userId, deletedAt: null }).sort({ createdAt: 1 }).limit(2000).lean()
}

export async function createMessage({ userId, chatId, role, content, usage, regeneratedFromMessageId } = {}) {
  const msg = await Message.create({
    userId,
    chatId,
    role,
    content,
    usage: usage || null,
    regeneratedFromMessageId: regeneratedFromMessageId || null,
  })
  await Chat.updateOne({ _id: chatId, userId }, { $set: { lastMessageAt: new Date() } })
  return msg.toObject()
}

export async function editUserMessageForChat(userId, chatId, messageId, { content }) {
  await getChatForUser(userId, chatId)
  if (!mongoose.isValidObjectId(messageId)) throw new ApiError(400, 'Invalid messageId')

  const msg = await Message.findOne({ _id: messageId, chatId, userId, deletedAt: null })
  if (!msg) throw new ApiError(404, 'Message not found')
  if (msg.role !== 'user') throw new ApiError(400, 'Only user messages can be edited')

  msg.content = content
  msg.editedAt = new Date()
  await msg.save()

  await Chat.updateOne({ _id: chatId, userId }, { $set: { lastMessageAt: new Date() } })
  return msg.toObject()
}

export function deriveTitleFromUserMessage(text) {
  const t = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t) return ''
  return t.length > 48 ? `${t.slice(0, 48)}…` : t
}

export async function maybeSetChatTitle(userId, chatId, title) {
  if (!title) return null
  const chat = await Chat.findOne({ _id: chatId, userId })
  if (!chat) return null
  if (chat.title) return null
  chat.title = title
  await chat.save()
  return chat.title
}

export async function buildOpenAIMessagesForChat({ userId, chatId, systemPrompt, upToMessageId } = {}) {
  const history = await Message.find({
    chatId,
    userId,
    deletedAt: null,
    ...(upToMessageId ? { _id: { $lte: upToMessageId } } : {}),
  })
    .sort({ createdAt: 1 })
    .limit(40)
    .lean()

  const msgs = []
  if (systemPrompt) msgs.push({ role: 'system', content: systemPrompt })

  for (const m of history) {
    if (m.role === 'user' || m.role === 'assistant') msgs.push({ role: m.role, content: m.content })
  }
  return msgs
}

export async function getMessageForUser({ userId, chatId, messageId }) {
  if (!mongoose.isValidObjectId(messageId)) throw new ApiError(400, 'Invalid messageId')
  const msg = await Message.findOne({ _id: messageId, chatId, userId, deletedAt: null }).lean()
  if (!msg) throw new ApiError(404, 'Message not found')
  return msg
}

export async function findPreviousUserMessageId({ userId, chatId, beforeMessageId }) {
  const prev = await Message.findOne({
    chatId,
    userId,
    deletedAt: null,
    role: 'user',
    _id: { $lt: beforeMessageId },
  })
    .sort({ _id: -1 })
    .lean()
  return prev?._id || null
}

