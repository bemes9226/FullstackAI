import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MessageComposer } from '../components/chat/MessageComposer'
import { MessageBubble } from '../components/chat/MessageBubble'
import { MessagesSkeleton } from '../components/skeletons/MessagesSkeleton'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { useChatStore } from '../store/chatStore'
import { getErrorMessage } from '../utils/errors'

export function ChatPage() {
  const { chatId } = useParams()
  const navigate = useNavigate()

  const chats = useChatStore((s) => s.chats)
  const activeChatId = useChatStore((s) => s.activeChatId)
  const openChat = useChatStore((s) => s.openChat)
  const newChat = useChatStore((s) => s.newChat)
  const messagesByChatId = useChatStore((s) => s.messagesByChatId)
  const isLoadingMessages = useChatStore((s) => s.isLoadingMessages)
  const isStreaming = useChatStore((s) => s.isStreaming)
  const stopStreaming = useChatStore((s) => s.stopStreaming)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const regenerate = useChatStore((s) => s.regenerate)
  const editMessage = useChatStore((s) => s.editMessage)

  const [error, setError] = React.useState('')
  const [editing, setEditing] = React.useState(null)
  const [editingValue, setEditingValue] = React.useState('')
  const currentChatId = chatId || activeChatId
  const messages = currentChatId ? messagesByChatId[currentChatId] || [] : []

  const { scrollRef } = useAutoScroll([messages.length, messages.at(-1)?.content], { enabled: true })

  React.useEffect(() => {
    let cancelled = false
    async function run() {
      setError('')
      try {
        if (chatId) {
          await openChat(chatId)
          return
        }
        if (!activeChatId) {
          const created = await newChat()
          if (!cancelled) navigate(`/c/${created._id}`, { replace: true })
        }
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e))
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [chatId, openChat, newChat, navigate, activeChatId])

  const chatTitle = chats.find((c) => c._id === currentChatId)?.title

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="hidden border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950 md:block">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{chatTitle || 'Chat'}</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Streaming • Markdown • Code highlighting</div>
          </div>
          {isStreaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
            >
              Stop
            </button>
          ) : null}
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        {error ? (
          <div className="mx-auto w-full max-w-3xl px-3 py-6">
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
              {error}
            </div>
          </div>
        ) : null}

        {isLoadingMessages ? (
          <MessagesSkeleton />
        ) : messages.length === 0 ? (
          <div className="mx-auto w-full max-w-3xl px-3 py-10">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              Ask anything. Responses stream in real time and support markdown + syntax highlighting.
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl space-y-3 px-3 py-6">
            {messages.map((m) => (
              <div key={m._id}>
                {editing?.messageId === m._id ? (
                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                    <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Edit message</div>
                    <textarea
                      className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      rows={4}
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                    />
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(null)
                          setEditingValue('')
                        }}
                        className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!currentChatId) return
                          const next = editingValue.trim()
                          if (!next) return
                          await editMessage({ chatId: currentChatId, messageId: m._id, content: next })
                          setEditing(null)
                          setEditingValue('')
                          await regenerate({ chatId: currentChatId, messageId: m._id })
                        }}
                        className="rounded-xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                      >
                        Save & regenerate
                      </button>
                    </div>
                  </div>
                ) : (
                  <MessageBubble
                    message={m}
                    onRegenerate={(msg) => {
                      if (!currentChatId) return
                      regenerate({ chatId: currentChatId, messageId: msg._id })
                    }}
                    onEdit={(msg) => {
                      setEditing({ messageId: msg._id })
                      setEditingValue(msg.content || '')
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <MessageComposer
        disabled={!currentChatId}
        isStreaming={isStreaming}
        onStop={stopStreaming}
        onSend={(text) => {
          if (!currentChatId) return
          sendMessage({ chatId: currentChatId, content: text })
        }}
      />
    </div>
  )
}

