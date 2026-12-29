import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { MailOpen, MessagesSquare, Clock3, LogOut, User, Camera, PenLine, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { AnimatePresence, motion } from 'framer-motion'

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
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    try { await logout() } catch {}
    navigate('/')
  }

  return (
    <div className="min-h-screen paper-texture">
      <header className="bg-papercard/90 backdrop-blur shadow-soft sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-serif text-lg text-rose">A Little Something ♡</h1>
          <button
            type="button"
            onClick={() => setOpen(value => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="rounded-lg p-2 text-brown hover:bg-beige/50"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-brown/40"
            />
            <motion.nav
              aria-label="User menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col overflow-y-auto bg-papercard px-4 pb-4 pt-20 shadow-deeper"
            >
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `mb-1 flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                    isActive ? 'bg-rose text-cream' : 'text-brown hover:bg-beige/50'
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border-t border-beige px-4 py-3 text-left text-sm text-brown hover:bg-beige/50"
            >
              <LogOut size={16} />
              Log out
            </button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <p className="font-hand text-2xl text-brown/70 mb-6 text-center">
          hello {user?.display_name}, this little corner is yours ♡
        </p>
        <Outlet />
      </main>
    </div>
  )
}
