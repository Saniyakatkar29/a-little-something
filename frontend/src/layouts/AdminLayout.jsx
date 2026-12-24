import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Mail, MessagesSquare, BarChart3, Settings, LogOut, Camera } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/friends', label: 'Manage Friends', icon: Users },
  { to: '/admin/letters', label: 'Letters', icon: Mail },
  { to: '/admin/memories', label: 'Memory Lane', icon: Camera },
  { to: '/admin/conversations', label: 'Conversations', icon: MessagesSquare },
  { to: '/admin/stats', label: 'Reactions & Reading', icon: BarChart3 },
  { to: '/admin/saniya-letters', label: 'Letters to Me ♡', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await logout() } catch {}
    navigate('/')
  }

  return (
    <div className="min-h-screen paper-texture flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-papercard lg:min-h-screen shadow-soft p-4 lg:p-6 flex lg:flex-col gap-2 overflow-x-auto lg:sticky lg:top-0">
        <h1 className="font-serif text-xl text-rose hidden lg:block mb-4">A Little Something ♡</h1>
        <p className="font-hand text-lg text-brown/70 hidden lg:block mb-6 -mt-3">Saniya&apos;s desk</p>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                isActive ? 'bg-rose text-cream' : 'text-brown hover:bg-beige/50'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-brown hover:bg-beige/50 mt-auto"
        >
          <LogOut size={18} /> Log out
        </button>
      </aside>
      <main className="flex-1 p-4 sm:p-8 max-w-6xl mx-auto w-full">
        <p className="font-hand text-xl text-brown/60 mb-6">welcome back, {user?.display_name}</p>
        <Outlet />
      </main>
    </div>
  )
}
