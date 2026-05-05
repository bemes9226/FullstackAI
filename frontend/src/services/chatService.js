import { api } from '../api/client'

export async function listChats() {
  const { data } = await api.get('/chats')
  return data.chats
}

export async function createChat({ title } = {}) {
  const { data } = await api.post('/chats', { title })
  return data.chat
}

export async function deleteChat(chatId) {
  await api.delete(`/chats/${chatId}`)
}

export async function getChat(chatId) {
  const { data } = await api.get(`/chats/${chatId}`)
  return data.chat
}

export async function listMessages(chatId) {
  const { data } = await api.get(`/chats/${chatId}/messages`)
  return data.messages
}

export async function editMessage(chatId, messageId, { content }) {
  const { data } = await api.patch(`/chats/${chatId}/messages/${messageId}`, { content })
  return data.message
}

