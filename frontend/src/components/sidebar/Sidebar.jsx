import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, X, LogOut, MessageSquareText } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUiStore } from '../../store/uiStore'
import { useChatStore } from '../../store/chatStore'
import { useAuthStore } from '../../store/authStore'
import { ThemeToggle } from '../ThemeToggle'
import { SidebarSkeleton } from '../skeletons/SidebarSkeleton'

function SidebarInner() {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const chats = useChatStore((s) => s.chats)
  const isLoadingChats = useChatStore((s) => s.isLoadingChats)
  const loadChats = useChatStore((s) => s.loadChats)
  const newChat = useChatStore((s) => s.newChat)
  const deleteChat = useChatStore((s) => s.deleteChat)
  const logout = useAuthStore((s) => s.logout)

  React.useEffect(() => {
    loadChats()
  }, [loadChats])

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          <MessageSquareText className="h-4 w-4" />
          <span>FullstackAI</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={async () => {
            const chat = await newChat()
            navigate(`/c/${chat._id}`)
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          New chat
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-2 pb-2">
        {isLoadingChats ? (
          <SidebarSkeleton />
        ) : chats.length === 0 ? (
          <div className="px-2 py-6 text-sm text-zinc-500 dark:text-zinc-400">No chats yet. Start a new one.</div>
        ) : (
          <div className="space-y-1">
            {chats.map((c) => {
              const active = c._id === chatId
              return (
                <div
                  key={c._id}
                  className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm ${
                    active
                      ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900'
                  }`}
                >
                  <Link className="min-w-0 flex-1 truncate" to={`/c/${c._id}`}>
                    {c.title || 'New chat'}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteChat(c._id)
                      if (active) navigate('/')
                    }}
                    className="invisible inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-300 hover:text-zinc-900 group-hover:visible dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                    aria-label="Delete chat"
                    title="Delete chat"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={async () => {
            await logout()
            navigate('/login')
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  )
}

export function Sidebar() {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)
  const closeSidebar = useUiStore((s) => s.closeSidebar)

  return (
    <>
      <div className="hidden h-full w-[320px] border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 md:block">
        <SidebarInner />
      </div>

      <AnimatePresence>
        {sidebarOpen ? (
          <>
            <motion.button
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
              aria-label="Close sidebar overlay"
              type="button"
            />
            <motion.aside
              className="fixed left-0 top-0 z-50 h-full w-[320px] border-r border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 md:hidden"
              initial={{ x: -340 }}
              animate={{ x: 0 }}
              exit={{ x: -340 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <div className="flex items-center justify-end px-3 py-3">
                <button
                  type="button"
                  onClick={closeSidebar}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="h-[calc(100%-56px)]">
                <SidebarInner />
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  )
}

