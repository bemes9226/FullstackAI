import { Menu, Plus, MessageSquareText } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useUiStore } from '../../store/uiStore'
import { useChatStore } from '../../store/chatStore'

export function MobileTopbar() {
  const openSidebar = useUiStore((s) => s.openSidebar)
  const newChat = useChatStore((s) => s.newChat)
  const navigate = useNavigate()
  const { chatId } = useParams()

  return (
    <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
      <button
        type="button"
        onClick={openSidebar}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <MessageSquareText className="h-4 w-4" />
        <span className="truncate">{chatId ? 'Chat' : 'New chat'}</span>
      </div>

      <button
        type="button"
        onClick={async () => {
          const chat = await newChat()
          navigate(`/c/${chat._id}`)
        }}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
        aria-label="New chat"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  )
}

