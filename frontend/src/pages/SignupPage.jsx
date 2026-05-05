import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { getErrorMessage } from '../utils/errors'

export function SignupPage() {
  const signup = useAuthStore((s) => s.signup)
  const navigate = useNavigate()

  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState('')

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Create account</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Start chatting with a secure, streaming AI assistant.</p>

      <form
        className="mt-6 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          setIsSubmitting(true)
          setError('')
          try {
            await signup({ name, email, password })
            navigate('/', { replace: true })
          } catch (err) {
            setError(getErrorMessage(err))
          } finally {
            setIsSubmitting(false)
          }
        }}
      >
        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            autoComplete="name"
            required
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600"
            placeholder="Your name"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Email</span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            required
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600"
            placeholder="you@company.com"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Password</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600"
            placeholder="Minimum 8 characters"
          />
        </label>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-zinc-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-300">
        Already have an account?{' '}
        <Link className="font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100" to="/login">
          Sign in
        </Link>
      </p>
    </div>
  )
}

