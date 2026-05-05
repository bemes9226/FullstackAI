import { Moon, Sun } from 'lucide-react'
import { useUiStore } from '../store/uiStore'

export function ThemeToggle() {
  const mode = useUiStore((s) => s.mode)
  const toggle = useUiStore((s) => s.toggleMode)
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-900 shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
      aria-label="Toggle theme"
    >
      {mode === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      <span className="hidden sm:inline">{mode === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  )
}

