import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import App from '../App'
import { ProtectedRoute } from './ProtectedRoute'
import { AuthLayout } from '../layouts/AuthLayout'
import { AppLayout } from '../layouts/AppLayout'
import { LoginPage } from '../pages/LoginPage'
import { SignupPage } from '../pages/SignupPage'
import { ChatPage } from '../pages/ChatPage'
import { useAuthStore } from '../store/authStore'

function BootstrapGate({ children }) {
  const bootstrap = useAuthStore((s) => s.bootstrap)

  React.useEffect(() => {
    bootstrap()
  }, [bootstrap])

  return children
}

export const router = createBrowserRouter([
  {
    element: (
      <BootstrapGate>
        <App />
      </BootstrapGate>
    ),
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/signup', element: <SignupPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [{ path: '/', element: <ChatPage /> }, { path: '/c/:chatId', element: <ChatPage /> }],
          },
        ],
      },
    ],
  },
])

