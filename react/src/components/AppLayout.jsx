import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import '../App.css'

function AppLayout({ title, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isOverview = location.pathname === '/'
  const isList = location.pathname.startsWith('/list')
  const isPlan = location.pathname.startsWith('/plan')
  const isTags = location.pathname.startsWith('/tags')
  const isAnalytics = location.pathname.startsWith('/analytics')
  const isSettings = location.pathname.startsWith('/settings')

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-sidebar-header">
          <div className="app-sidebar-title">To-Do List</div>
          <div className="app-sidebar-subtitle">Web · Desktop layout</div>
        </div>
        <nav className="app-sidebar-nav">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={
              isOverview
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>📋</span>
            <span>Overview</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/list')}
            className={
              isList
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>📝</span>
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/plan')}
            className={
              isPlan
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>🗓️</span>
            <span>Plan</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/tags')}
            className={
              isTags
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>🏷️</span>
            <span>Tags</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/analytics')}
            className={
              isAnalytics
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>📊</span>
            <span>Analytics</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className={
              isSettings
                ? 'app-sidebar-item app-sidebar-item-active'
                : 'app-sidebar-item'
            }
          >
            <span>⚙️</span>
            <span>Settings</span>
          </button>
        </nav>
        <div className="app-sidebar-footer">
          <span>{user?.username || ''}</span>
          <button className="button-link" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="app-main">
        <header className="app-main-header">
          <div className="app-main-title">{title}</div>
          <div className="app-main-user">
            {user?.email ? `${user.username} · ${user.email}` : user?.username}
          </div>
        </header>
        <section className="app-main-content">{children}</section>
      </main>
    </div>
  )
}

export default AppLayout


