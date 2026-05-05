import { RotateCcw, Pencil } from 'lucide-react'
import { MarkdownMessage } from './MarkdownMessage'
import { TypingIndicator } from './TypingIndicator'

export function MessageBubble({ message, onRegenerate, onEdit }) {
  const isUser = message.role === 'user'
  const isStreaming = message.status === 'streaming'

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`group w-full max-w-3xl rounded-2xl border px-4 py-3 shadow-sm ${
          isUser
            ? 'border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'
            : 'border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100'
        }`}
      >
        {message.content ? <MarkdownMessage content={message.content} /> : null}

        {isStreaming ? (
          <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <TypingIndicator />
            <span>AI is typing</span>
          </div>
        ) : null}

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100 dark:text-zinc-400">
          <div className="truncate">
            {message.usage?.totalTokens ? <span>{message.usage.totalTokens} tokens</span> : <span>&nbsp;</span>}
          </div>
          <div className="flex items-center gap-1">
            {isUser ? (
              <button
                type="button"
                onClick={() => onEdit?.(message)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onRegenerate?.(message)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Regenerate
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

