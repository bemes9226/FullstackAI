import { create } from 'zustand'
import { nanoid } from 'nanoid'
import * as chatService from '../services/chatService'
import { postSSE } from '../api/fetchSSE'

function makeLocalId() {
  return `local_${nanoid(10)}`
}

export const useChatStore = create((set, get) => ({
  chats: [],
  activeChatId: null,
  messagesByChatId: {},
  isLoadingChats: false,
  isLoadingMessages: false,
  isStreaming: false,
  streamAbortController: null,

  loadChats: async () => {
    set({ isLoadingChats: true })
    try {
      const chats = await chatService.listChats()
      set({ chats })
      return chats
    } finally {
      set({ isLoadingChats: false })
    }
  },

  newChat: async () => {
    const chat = await chatService.createChat({})
    set((s) => ({ chats: [chat, ...s.chats], activeChatId: chat._id }))
    return chat
  },

  openChat: async (chatId) => {
    set({ activeChatId: chatId, isLoadingMessages: true })
    try {
      const [chat, messages] = await Promise.all([chatService.getChat(chatId), chatService.listMessages(chatId)])
      set((s) => ({
        chats: [chat, ...s.chats.filter((c) => c._id !== chat._id)],
        messagesByChatId: { ...s.messagesByChatId, [chatId]: messages },
      }))
      return { chat, messages }
    } finally {
      set({ isLoadingMessages: false })
    }
  },

  deleteChat: async (chatId) => {
    await chatService.deleteChat(chatId)
    set((s) => {
      const next = s.chats.filter((c) => c._id !== chatId)
      const { [chatId]: _, ...rest } = s.messagesByChatId
      const activeChatId = s.activeChatId === chatId ? null : s.activeChatId
      return { chats: next, messagesByChatId: rest, activeChatId }
    })
  },

  stopStreaming: () => {
    const ctrl = get().streamAbortController
    if (ctrl) ctrl.abort()
    set({ isStreaming: false, streamAbortController: null })
  },

  sendMessage: async ({ chatId, content, systemPrompt, model }) => {
    if (!content?.trim()) return
    if (get().isStreaming) get().stopStreaming()

    const userMsg = {
      _id: makeLocalId(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
      status: 'sent',
    }

    const assistantMsg = {
      _id: makeLocalId(),
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      status: 'streaming',
      usage: null,
    }

    set((s) => {
      const prev = s.messagesByChatId[chatId] || []
      return {
        messagesByChatId: { ...s.messagesByChatId, [chatId]: [...prev, userMsg, assistantMsg] },
        isStreaming: true,
      }
    })

    const abort = new AbortController()
    set({ streamAbortController: abort })

    try {
      await postSSE(
        `/chats/${chatId}/messages/stream`,
        { content, systemPrompt, model },
        {
          signal: abort.signal,
          onEvent: ({ event, data }) => {
            if (event === 'delta') {
              const delta = data?.delta || ''
              if (!delta) return
              set((s) => {
                const list = s.messagesByChatId[chatId] || []
                const next = list.map((m) => (m._id === assistantMsg._id ? { ...m, content: m.content + delta } : m))
                return { messagesByChatId: { ...s.messagesByChatId, [chatId]: next } }
              })
              return
            }
            if (event === 'final') {
              set((s) => {
                const list = s.messagesByChatId[chatId] || []
                const next = list.map((m) =>
                  m._id === assistantMsg._id
                    ? { ...m, _id: data?.messageId || m._id, status: 'sent', usage: data?.usage || null }
                    : m,
                )
                return { messagesByChatId: { ...s.messagesByChatId, [chatId]: next } }
              })
              return
            }
            if (event === 'meta' && data?.chatTitle) {
              set((s) => ({
                chats: s.chats.map((c) => (c._id === chatId ? { ...c, title: data.chatTitle } : c)),
              }))
            }
          },
        },
      )
    } finally {
      set({ isStreaming: false, streamAbortController: null })
    }
  },

  regenerate: async ({ chatId, messageId, systemPrompt, model }) => {
    if (get().isStreaming) get().stopStreaming()

    const assistantMsg = {
      _id: makeLocalId(),
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      status: 'streaming',
      usage: null,
      regeneratedFrom: messageId,
    }

    set((s) => {
      const prev = s.messagesByChatId[chatId] || []
      return { messagesByChatId: { ...s.messagesByChatId, [chatId]: [...prev, assistantMsg] }, isStreaming: true }
    })

    const abort = new AbortController()
    set({ streamAbortController: abort })

    try {
      await postSSE(
        `/chats/${chatId}/messages/${messageId}/regenerate/stream`,
        { systemPrompt, model },
        {
          signal: abort.signal,
          onEvent: ({ event, data }) => {
            if (event === 'delta') {
              const delta = data?.delta || ''
              if (!delta) return
              set((s) => {
                const list = s.messagesByChatId[chatId] || []
                const next = list.map((m) => (m._id === assistantMsg._id ? { ...m, content: m.content + delta } : m))
                return { messagesByChatId: { ...s.messagesByChatId, [chatId]: next } }
              })
            }
            if (event === 'final') {
              set((s) => {
                const list = s.messagesByChatId[chatId] || []
                const next = list.map((m) =>
                  m._id === assistantMsg._id
                    ? { ...m, _id: data?.messageId || m._id, status: 'sent', usage: data?.usage || null }
                    : m,
                )
                return { messagesByChatId: { ...s.messagesByChatId, [chatId]: next } }
              })
            }
          },
        },
      )
    } finally {
      set({ isStreaming: false, streamAbortController: null })
    }
  },

  editMessage: async ({ chatId, messageId, content }) => {
    const updated = await chatService.editMessage(chatId, messageId, { content })
    set((s) => {
      const list = s.messagesByChatId[chatId] || []
      const next = list.map((m) => (m._id === messageId ? { ...m, content: updated.content, editedAt: updated.editedAt } : m))
      return { messagesByChatId: { ...s.messagesByChatId, [chatId]: next } }
    })
    return updated
  },
}))

