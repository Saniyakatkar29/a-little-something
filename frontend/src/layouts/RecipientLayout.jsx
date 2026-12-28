import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { MailOpen, MessagesSquare, Clock3, LogOut, User, Camera, PenLine } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/dashboard/letter', label: 'My Letter', icon: MailOpen },
  { to: '/dashboard/letter-to-saniya', label: 'Write to Saniya', icon: PenLine },
  { to: '/dashboard/memories', label: 'Memory Lane', icon: Camera },
  { to: '/dashboard/messages', label: 'Our Conversations', icon: MessagesSquare },
  { to: '/dashboard/capsule', label: 'My Time Capsules ♡', icon: Clock3 },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
]

export default function RecipientLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await logout() } catch {}
    navigate('/')
  }

  return (
    <div className="min-h-screen paper-texture">
      <header className="bg-papercard/90 backdrop-blur shadow-soft sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-serif text-lg text-rose">A Little Something ♡</h1>
          <nav className="flex gap-1 sm:gap-2">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={label}
                aria-label={label}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-1.5 rounded-full text-xs sm:text-sm transition-colors ${
                    isActive ? 'bg-rose text-cream' : 'text-brown hover:bg-beige/50'
                  }`
                }
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs sm:text-sm text-brown hover:bg-beige/50"
            >
              <LogOut size={16} />
            </button>
          </nav>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <p className="font-hand text-2xl text-brown/70 mb-6 text-center">
          hello {user?.display_name}, this little corner is yours ♡
        </p>
        <Outlet />
      </main>
    </div>
  )
}
