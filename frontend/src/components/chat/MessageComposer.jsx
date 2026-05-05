import React from 'react'
import { ArrowUp, Square } from 'lucide-react'

export function MessageComposer({ disabled, isStreaming, onStop, onSend }) {
  const [value, setValue] = React.useState('')

  const canSend = value.trim().length > 0 && !disabled && !isStreaming

  const submit = () => {
    if (!value.trim()) return
    onSend?.(value.trim())
    setValue('')
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-4 pt-3">
      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-end gap-2 p-2">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Message the assistant…"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl bg-transparent px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-zinc-100"
            disabled={disabled}
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              aria-label="Stop generating"
              title="Stop"
            >
              <Square className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={!canSend}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              aria-label="Send message"
              title="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>Enter to send • Shift+Enter for newline</span>
          <span className="hidden sm:inline">Streaming responses enabled</span>
        </div>
      </div>
    </div>
  )
}

