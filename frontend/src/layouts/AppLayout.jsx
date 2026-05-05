import { Outlet } from 'react-router-dom'
import { Sidebar } from '../components/sidebar/Sidebar'
import { MobileTopbar } from '../components/sidebar/MobileTopbar'

export function AppLayout() {
  return (
    <div className="flex h-full min-h-full w-full overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopbar />
        <Outlet />
      </div>
    </div>
  )
}

