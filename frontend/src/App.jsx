import { Outlet } from 'react-router-dom'

export default function App() {
  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Outlet />
    </div>
  )
}

