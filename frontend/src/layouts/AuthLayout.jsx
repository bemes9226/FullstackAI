import { Outlet, Link } from 'react-router-dom'
import { MessageSquareText } from 'lucide-react'
import { ThemeToggle } from '../components/ThemeToggle'

export function AuthLayout() {
  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto flex min-h-full w-full max-w-5xl items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="grid md:grid-cols-2">
            <div className="relative hidden border-r border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100 p-8 dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900 md:block">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                <MessageSquareText className="h-6 w-6" />
                <span className="text-sm font-semibold tracking-tight">FullstackAI Chat</span>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                Production-ready AI chatbot with streaming responses, markdown, code highlighting, chat history, and secure
                cookie-based authentication.
              </p>
              <div className="mt-6 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <Link className="underline-offset-4 hover:underline" to="/">
                  Go to app
                </Link>
                <span>•</span>
                <a className="underline-offset-4 hover:underline" href="https://platform.openai.com/" target="_blank" rel="noreferrer">
                  OpenAI
                </a>
              </div>
              <div className="absolute right-4 top-4">
                <ThemeToggle />
              </div>
            </div>

            <div className="relative p-6 sm:p-8">
              <div className="absolute right-4 top-4 md:hidden">
                <ThemeToggle />
              </div>
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

