import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './style.css'
import 'highlight.js/styles/github-dark.css'
import { router } from './routes/router'
import { useUiStore } from './store/uiStore'

function Boot() {
  const mode = useUiStore((s) => s.mode)
  React.useEffect(() => {
    const root = document.documentElement
    if (mode === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [mode])

  return <RouterProvider router={router} />
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Boot />
  </React.StrictMode>,
)

